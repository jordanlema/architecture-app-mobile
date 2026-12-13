import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import type { EntityManager } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import { BudgetItem } from '../budget/budget-item.entity';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import {
  MAX_PROGRESS_PHOTOS,
  MAX_PROGRESS_PHOTO_BYTES,
} from './constants/progress.constants';
import type { CreateProgressDto } from './dto/create-progress.dto';
import type { CreateRectificationDto } from './dto/create-rectification.dto';
import type { ReviewProgressDto } from './dto/review-progress.dto';
import type { UpdateProgressDto } from './dto/update-progress.dto';
import { ProgressPhoto } from './progress-photo.entity';
import { ProgressReportVersion } from './progress-report-version.entity';
import { ProgressReport } from './progress-report.entity';
import { ProgressReview } from './progress-review.entity';
import { ProgressReviewAction } from './progress-review-action.enum';
import { ProgressStatus } from './progress-status.enum';
import { createProgressHash } from './utils/progress-hash';
import { latestVersion } from './utils/current-version';
import { round4 } from '../budget/utils/budget-totals';

@Injectable()
export class ProgressWriteService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ProgressReport)
    private readonly reports: Repository<ProgressReport>,
    @InjectRepository(ProgressPhoto)
    private readonly photos: Repository<ProgressPhoto>,
  ) {}

  async create(
    project: Project,
    authorId: string,
    idempotencyKey: string | undefined,
    dto: CreateProgressDto,
    files: Express.Multer.File[],
  ): Promise<void> {
    validateIdempotencyKey(idempotencyKey, dto.id);
    validatePhotos(files);
    const payloadHash = createProgressHash(dto, files);
    const existing = await this.findById(dto.id);
    if (existing)
      return ensureSameRequest(existing, project.id, authorId, payloadHash);
    try {
      await this.dataSource.transaction((manager) =>
        createInitialReport(
          manager,
          project,
          authorId,
          dto,
          files,
          payloadHash,
        ),
      );
    } catch (error: unknown) {
      if (!isUniqueViolation(error)) throw error;
      const concurrent = await this.findById(dto.id);
      if (!concurrent) throw error;
      ensureSameRequest(concurrent, project.id, authorId, payloadHash);
    }
  }

  async update(
    project: Project,
    reportId: string,
    authorId: string,
    dto: UpdateProgressDto,
    files: Express.Multer.File[],
  ): Promise<void> {
    validatePhotos(files);
    await this.dataSource.transaction((manager) =>
      createCorrection(manager, project.id, reportId, authorId, dto, files),
    );
  }

  async review(
    project: Project,
    reportId: string,
    reviewerId: string,
    dto: ReviewProgressDto,
  ): Promise<void> {
    await this.dataSource.transaction((manager) =>
      reviewProgress(manager, project.id, reportId, reviewerId, dto),
    );
  }

  async rectify(
    project: Project,
    reportId: string,
    authorId: string,
    dto: CreateRectificationDto,
    files: Express.Multer.File[],
  ): Promise<void> {
    validatePhotos(files);
    await this.dataSource.transaction((manager) =>
      createRectification(manager, project.id, reportId, authorId, dto, files),
    );
  }

  async voidReport(
    project: Project,
    reportId: string,
    authorId: string,
  ): Promise<void> {
    await this.dataSource.transaction((manager) =>
      voidProgressReport(manager, project.id, reportId, authorId),
    );
  }

  async getPhoto(projectId: string, reportId: string, photoId: string) {
    const photo = await this.photos
      .createQueryBuilder('photo')
      .addSelect('photo.data')
      .innerJoin('photo.version', 'version')
      .innerJoin('version.report', 'report')
      .where('report.project = :projectId', { projectId })
      .andWhere('report.id = :reportId', { reportId })
      .andWhere('photo.id = :photoId', { photoId })
      .getOne();
    if (!photo) throw new NotFoundException(MESSAGES.progress.photoNotFound);
    return { data: photo.data, mimeType: photo.mimeType };
  }

  private async findById(id: string): Promise<ProgressReport | null> {
    return this.reports.findOne({
      where: { id },
      relations: { project: true, author: true },
    });
  }
}

function validateIdempotencyKey(
  key: string | undefined,
  reportId: string,
): void {
  if (!key)
    throw new BadRequestException(MESSAGES.progress.idempotencyRequired);
  if (key !== reportId)
    throw new BadRequestException(MESSAGES.progress.idempotencyMismatch);
}

function validatePhotos(files: Express.Multer.File[]): void {
  if (files.length > MAX_PROGRESS_PHOTOS) {
    throw new BadRequestException(MESSAGES.progress.photosMaximum);
  }
  const invalid = files.some(
    (file) =>
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype) ||
      file.size > MAX_PROGRESS_PHOTO_BYTES,
  );
  if (invalid) throw new BadRequestException(MESSAGES.progress.photoInvalid);
}

function ensureSameRequest(
  existing: ProgressReport,
  projectId: string,
  authorId: string,
  payloadHash: string,
): void {
  const isSameRequest =
    existing.project.id === projectId &&
    existing.author.id === authorId &&
    existing.payloadHash === payloadHash;
  if (!isSameRequest) {
    throw new ConflictException(MESSAGES.progress.duplicateConflict);
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!(error instanceof QueryFailedError)) return false;
  const driverError = error.driverError as { code?: string } | undefined;
  return driverError?.code === '23505';
}

async function createInitialReport(
  manager: EntityManager,
  project: Project,
  authorId: string,
  dto: CreateProgressDto,
  files: Express.Multer.File[],
  payloadHash: string,
): Promise<void> {
  validateRecordedAt(project.startDate, dto.recordedAt);
  const item = await lockBudgetItem(manager, project.id, dto.budgetItemId);
  const reserved = await getReservedQuantity(manager, project.id, item.id);
  assertQuantityAvailable(item.quantity, reserved, dto.quantity);
  const author = await manager
    .getRepository(User)
    .findOneByOrFail({ id: authorId });
  const report = await manager
    .getRepository(ProgressReport)
    .save(
      manager
        .getRepository(ProgressReport)
        .create({ id: dto.id, project, budgetItem: item, author, payloadHash }),
    );
  const version = await manager.getRepository(ProgressReportVersion).save(
    manager.getRepository(ProgressReportVersion).create({
      report,
      versionNumber: 1,
      quantity: round4(dto.quantity),
      recordedAt: new Date(dto.recordedAt),
      notes: normalizeNotes(dto.notes),
      latitude: dto.latitude ?? null,
      longitude: dto.longitude ?? null,
      status: ProgressStatus.PENDING,
      observation: null,
      reviewedBy: null,
      reviewedAt: null,
      createdBy: author,
    }),
  );
  await savePhotos(manager, version, files);
}

async function lockBudgetItem(
  manager: EntityManager,
  projectId: string,
  itemId: string,
): Promise<BudgetItem> {
  const item = await manager
    .getRepository(BudgetItem)
    .createQueryBuilder('item')
    .innerJoinAndSelect('item.category', 'category')
    .innerJoinAndSelect('category.budget', 'budget')
    .where('item.id = :itemId', { itemId })
    .andWhere('budget.project = :projectId', { projectId })
    .setLock('pessimistic_write')
    .getOne();
  if (!item) throw new NotFoundException(MESSAGES.progress.itemNotFound);
  return item;
}

async function getReservedQuantity(
  manager: EntityManager,
  projectId: string,
  itemId: string,
  excludeReportId?: string,
): Promise<number> {
  const reports = await manager.getRepository(ProgressReport).find({
    where: { project: { id: projectId }, budgetItem: { id: itemId } },
    relations: { versions: true },
  });
  return reports.reduce((total, report) => {
    if (report.id === excludeReportId) return total;
    const version = latestVersion(report.versions);
    if (
      !version ||
      ![ProgressStatus.PENDING, ProgressStatus.APPROVED].includes(
        version.status,
      )
    )
      return total;
    return total + version.quantity;
  }, 0);
}

function assertQuantityAvailable(
  planned: number,
  reserved: number,
  requested: number,
): void {
  const remaining = round4(planned - reserved);
  if (requested > remaining)
    throw new BadRequestException(MESSAGES.progress.quantityExceeded);
}

async function savePhotos(
  manager: EntityManager,
  version: ProgressReportVersion,
  files: Express.Multer.File[],
): Promise<void> {
  const repository = manager.getRepository(ProgressPhoto);
  const rows = files.map((file, index) =>
    repository.create({
      version,
      mimeType: file.mimetype,
      data: file.buffer,
      displayOrder: index,
    }),
  );
  if (rows.length) await repository.save(rows);
}

async function createCorrection(
  manager: EntityManager,
  projectId: string,
  reportId: string,
  authorId: string,
  dto: UpdateProgressDto,
  files: Express.Multer.File[],
): Promise<void> {
  const report = await findReportForUpdate(manager, projectId, reportId);
  if (report.author.id !== authorId) {
    throw new ForbiddenException(MESSAGES.progress.authorOnly);
  }
  const previous = latestVersion(report.versions);
  if (!previous || previous.status !== ProgressStatus.RETURNED) {
    throw new ConflictException(MESSAGES.progress.correctionOnlyAfterReturn);
  }
  const version = await saveCorrectionVersion(
    manager,
    report,
    previous,
    dto,
    files,
    null,
  );
  await manager.getRepository(ProgressReview).save(
    manager.getRepository(ProgressReview).create({
      report,
      version,
      reviewer: report.author,
      action: ProgressReviewAction.CORRECTED,
      observation: null,
    }),
  );
}

async function createRectification(
  manager: EntityManager,
  projectId: string,
  reportId: string,
  authorId: string,
  dto: CreateRectificationDto,
  files: Express.Multer.File[],
): Promise<void> {
  const report = await findReportForUpdate(manager, projectId, reportId);
  if (report.author.id !== authorId) {
    throw new ForbiddenException(MESSAGES.progress.authorOnly);
  }
  const previous = latestVersion(report.versions);
  if (!previous || previous.status !== ProgressStatus.APPROVED) {
    throw new ConflictException(
      MESSAGES.progress.rectificationOnlyAfterApproval,
    );
  }
  const version = await saveCorrectionVersion(
    manager,
    report,
    previous,
    dto,
    files,
    dto.reason.trim(),
  );
  await manager.getRepository(ProgressReview).save(
    manager.getRepository(ProgressReview).create({
      report,
      version,
      reviewer: report.author,
      action: ProgressReviewAction.RECTIFICATION_REQUESTED,
      observation: dto.reason.trim(),
    }),
  );
}

async function saveCorrectionVersion(
  manager: EntityManager,
  report: ProgressReport,
  previous: ProgressReportVersion,
  dto: UpdateProgressDto,
  files: Express.Multer.File[],
  changeReason: string | null,
): Promise<ProgressReportVersion> {
  const item = await lockBudgetItem(
    manager,
    report.project.id,
    report.budgetItem.id,
  );
  validateRecordedAt(
    report.project.startDate,
    dto.recordedAt ?? previous.recordedAt.toISOString(),
  );
  const reserved = await getReservedQuantity(
    manager,
    report.project.id,
    item.id,
    report.id,
  );
  const quantity = dto.quantity ?? previous.quantity;
  assertQuantityAvailable(item.quantity, reserved, quantity);
  const retained = await getRetainedPhotos(
    manager,
    previous.id,
    dto.removedPhotoIds ?? [],
  );
  if (retained.length + files.length > MAX_PROGRESS_PHOTOS) {
    throw new BadRequestException(MESSAGES.progress.photosMaximum);
  }
  const version = await manager.getRepository(ProgressReportVersion).save(
    manager.getRepository(ProgressReportVersion).create({
      report,
      versionNumber: previous.versionNumber + 1,
      quantity: round4(quantity),
      recordedAt: dto.recordedAt
        ? new Date(dto.recordedAt)
        : previous.recordedAt,
      notes:
        dto.notes === undefined ? previous.notes : normalizeNotes(dto.notes),
      latitude: previous.latitude,
      longitude: previous.longitude,
      status: ProgressStatus.PENDING,
      observation: null,
      changeReason,
      reviewedBy: null,
      reviewedAt: null,
      createdBy: report.author,
    }),
  );
  await copyPhotos(manager, version, retained, files);
  return version;
}

async function getRetainedPhotos(
  manager: EntityManager,
  versionId: string,
  removedPhotoIds: string[],
): Promise<ProgressPhoto[]> {
  const rows = await manager
    .getRepository(ProgressPhoto)
    .createQueryBuilder('photo')
    .addSelect('photo.data')
    .where('photo.version = :versionId', { versionId })
    .getMany();
  const byId = new Map(rows.map((photo) => [photo.id, photo]));
  if (removedPhotoIds.some((id) => !byId.has(id))) {
    throw new BadRequestException(MESSAGES.progress.photoSelectionInvalid);
  }
  return rows.filter((photo) => !removedPhotoIds.includes(photo.id));
}

async function copyPhotos(
  manager: EntityManager,
  version: ProgressReportVersion,
  retained: ProgressPhoto[],
  files: Express.Multer.File[],
): Promise<void> {
  const repository = manager.getRepository(ProgressPhoto);
  const copied = retained.map((photo, index) =>
    repository.create({
      version,
      mimeType: photo.mimeType,
      data: photo.data,
      displayOrder: index,
    }),
  );
  const additions = files.map((file, index) =>
    repository.create({
      version,
      mimeType: file.mimetype,
      data: file.buffer,
      displayOrder: retained.length + index,
    }),
  );
  if (copied.length + additions.length)
    await repository.save([...copied, ...additions]);
}

async function reviewProgress(
  manager: EntityManager,
  projectId: string,
  reportId: string,
  reviewerId: string,
  dto: ReviewProgressDto,
): Promise<void> {
  if (dto.decision === 'returned' && !dto.observation?.trim()) {
    throw new BadRequestException(MESSAGES.progress.observationRequired);
  }
  const report = await findReportForUpdate(manager, projectId, reportId);
  const version = latestVersion(report.versions);
  if (!version || version.status !== ProgressStatus.PENDING) {
    throw new ConflictException(MESSAGES.progress.reviewOnlyPending);
  }
  const reviewer = await manager
    .getRepository(User)
    .findOneByOrFail({ id: reviewerId });
  version.status =
    dto.decision === 'approved'
      ? ProgressStatus.APPROVED
      : ProgressStatus.RETURNED;
  version.observation = normalizeNotes(dto.observation ?? undefined);
  version.reviewedBy = reviewer;
  version.reviewedAt = new Date();
  await manager.getRepository(ProgressReportVersion).save(version);
  await manager.getRepository(ProgressReview).save(
    manager.getRepository(ProgressReview).create({
      report,
      version,
      reviewer,
      action:
        dto.decision === 'approved'
          ? ProgressReviewAction.APPROVED
          : ProgressReviewAction.RETURNED,
      observation: version.observation,
    }),
  );
}

async function voidProgressReport(
  manager: EntityManager,
  projectId: string,
  reportId: string,
  authorId: string,
): Promise<void> {
  const report = await findReportForUpdate(manager, projectId, reportId);
  if (report.author.id !== authorId) {
    throw new ForbiddenException(MESSAGES.progress.authorOnly);
  }
  const version = latestVersion(report.versions);
  if (
    !version ||
    ![ProgressStatus.PENDING, ProgressStatus.RETURNED].includes(version.status)
  ) {
    throw new ConflictException(MESSAGES.progress.correctionOnlyAfterReturn);
  }
  const author = report.author;
  version.status = ProgressStatus.VOIDED;
  version.reviewedBy = author;
  version.reviewedAt = new Date();
  await manager.getRepository(ProgressReportVersion).save(version);
  await manager.getRepository(ProgressReview).save(
    manager.getRepository(ProgressReview).create({
      report,
      version,
      reviewer: author,
      action: ProgressReviewAction.VOIDED,
      observation: 'Anulado por la persona autora.',
    }),
  );
}

async function findReportForUpdate(
  manager: EntityManager,
  projectId: string,
  reportId: string,
): Promise<ProgressReport> {
  const report = await manager
    .getRepository(ProgressReport)
    .createQueryBuilder('report')
    .innerJoinAndSelect('report.author', 'author')
    .innerJoinAndSelect('report.project', 'project')
    .innerJoinAndSelect('report.budgetItem', 'budgetItem')
    .where('report.id = :reportId', { reportId })
    .andWhere('report.project = :projectId', { projectId })
    .setLock('pessimistic_write')
    .getOne();
  if (!report) throw new NotFoundException(MESSAGES.progress.entryNotFound);
  report.versions = await manager.getRepository(ProgressReportVersion).find({
    where: { report: { id: report.id } },
    relations: { photos: true },
    order: { versionNumber: 'ASC' },
  });
  return report;
}

function validateRecordedAt(projectStartDate: string, value: string): void {
  const recordedAt = new Date(value);
  const startDate = new Date(`${projectStartDate}T00:00:00.000Z`);
  if (
    Number.isNaN(recordedAt.getTime()) ||
    recordedAt > new Date() ||
    recordedAt < startDate
  ) {
    throw new BadRequestException(MESSAGES.progress.dateOutsideProject);
  }
}

function normalizeNotes(notes: string | undefined): string | null {
  return notes?.trim() || null;
}
