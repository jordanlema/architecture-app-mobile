import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import {
  itemTotal,
  round2,
  round4,
  sumItems,
} from '../budget/utils/budget-totals';
import { BudgetCategory } from '../budget/budget-category.entity';
import { BudgetItem } from '../budget/budget-item.entity';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../users/user-role.enum';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import { ProgressReview } from './progress-review.entity';
import { ProgressReportVersion } from './progress-report-version.entity';
import { ProgressReport } from './progress-report.entity';
import { ProgressStatus } from './progress-status.enum';
import type { ProgressQueryDto } from './dto/progress-query.dto';
import { toProgressEntry } from './utils/progress.mapper';
import { latestVersion } from './utils/current-version';

@Injectable()
export class ProgressReadService {
  constructor(
    @InjectRepository(ProgressReport)
    private readonly reports: Repository<ProgressReport>,
    @InjectRepository(ProgressReportVersion)
    private readonly versions: Repository<ProgressReportVersion>,
    @InjectRepository(ProgressReview)
    private readonly reviews: Repository<ProgressReview>,
    @InjectRepository(BudgetCategory)
    private readonly categories: Repository<BudgetCategory>,
    @InjectRepository(BudgetItem)
    private readonly items: Repository<BudgetItem>,
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async list(
    projectId: string,
    user: AuthenticatedUser,
    filters: ProgressQueryDto,
  ) {
    validateDateRange(filters.from, filters.to);
    const query = this.reports
      .createQueryBuilder('report')
      .innerJoinAndSelect('report.budgetItem', 'budgetItem')
      .innerJoinAndSelect('report.author', 'author')
      .innerJoinAndSelect(
        'report.versions',
        'version',
        latestVersionCondition(this.versions),
      )
      .leftJoinAndSelect('version.photos', 'photo')
      .where('report.project = :projectId', { projectId })
      .andWhere('version.status != :voided', { voided: ProgressStatus.VOIDED });
    applyProgressFilters(query, filters, user);
    const total = await query.clone().distinct(true).getCount();
    const reports = await query
      .orderBy('version.recordedAt', 'DESC')
      .skip((filters.page - 1) * filters.limit)
      .take(filters.limit)
      .getMany();
    const entries = reports.flatMap((report) => {
      const current = report.versions[0];
      return current ? [toProgressEntry(projectId, report, current)] : [];
    });
    return {
      data: entries,
      metadata: {
        page: filters.page,
        totalPages: Math.ceil(total / filters.limit),
      },
    };
  }

  async getOne(projectId: string, reportId: string) {
    const report = await this.reports.findOne({
      where: { id: reportId, project: { id: projectId } },
      relations: { author: true, budgetItem: true, versions: { photos: true } },
      order: { versions: { versionNumber: 'ASC' } },
    });
    if (!report) throw new NotFoundException(MESSAGES.progress.entryNotFound);
    const version = latestVersion(report.versions);
    if (!version) throw new NotFoundException(MESSAGES.progress.entryNotFound);
    return toProgressEntry(projectId, report, version);
  }

  async history(projectId: string, reportId: string) {
    const entry = await this.getOne(projectId, reportId);
    const reviews = await this.reviews.find({
      where: { report: { id: reportId } },
      relations: { reviewer: true, version: { createdBy: true } },
      order: { createdAt: 'ASC' },
    });
    const report = await this.reports.findOneOrFail({
      where: { id: reportId },
      relations: { versions: { photos: true, createdBy: true } },
      order: { versions: { versionNumber: 'ASC' } },
    });
    return {
      ...entry,
      versions: report.versions.map((version) =>
        versionToHistory(projectId, reportId, version),
      ),
      reviews: reviews.map((review) => ({
        action: review.action,
        version: review.version.versionNumber,
        observation: review.observation,
        createdBy: {
          id: review.version.createdBy.id,
          fullName: review.version.createdBy.fullName,
        },
        reviewer: {
          id: review.reviewer.id,
          fullName: review.reviewer.fullName,
        },
        createdAt: review.createdAt.toISOString(),
      })),
    };
  }

  async summary(projectId: string) {
    const project = await this.projects.findOneBy({ id: projectId });
    if (!project) throw new NotFoundException(MESSAGES.projects.unavailable);
    const categories = await this.loadBudgetCategories(projectId);
    const currentReports = await this.loadCurrentReports(projectId);
    const approved = aggregateByItem(currentReports, ProgressStatus.APPROVED);
    const claims = aggregateByItem(currentReports, [
      ProgressStatus.PENDING,
      ProgressStatus.APPROVED,
    ]);
    return {
      project: {
        name: project.name,
        location: project.location,
        startDate: project.startDate,
      },
      categories: categories.map((category) =>
        toSummaryCategory(category, approved, claims),
      ),
    };
  }

  async recordableItems(projectId: string) {
    const [items, currentReports] = await Promise.all([
      this.items.find({
        where: { category: { budget: { project: { id: projectId } } } },
        relations: { category: true },
        order: { displayOrder: 'ASC' },
      }),
      this.loadCurrentReports(projectId),
    ]);
    const claims = aggregateByItem(currentReports, [
      ProgressStatus.PENDING,
      ProgressStatus.APPROVED,
    ]);
    return items.map((item) => ({
      id: item.id,
      code: item.code,
      description: item.description,
      unit: item.unit,
      remainingQuantity: round4(
        Math.max(0, item.quantity - (claims.get(item.id) ?? 0)),
      ),
    }));
  }

  async filterOptions(projectId: string, user: AuthenticatedUser) {
    const [categories, currentReports] = await Promise.all([
      this.loadBudgetCategories(projectId),
      user.roles.includes(UserRole.ARCHITECT)
        ? this.loadCurrentReports(projectId)
        : Promise.resolve([]),
    ]);
    const options = {
      categories: categories.map(({ id, name }) => ({ id, name })),
      budgetItems: categories.flatMap((category) =>
        category.items.map((item) => ({
          id: item.id,
          categoryId: category.id,
          description: item.description,
        })),
      ),
    };
    if (!user.roles.includes(UserRole.ARCHITECT)) return options;
    const authors = uniqueAuthors(currentReports);
    return { ...options, authors };
  }

  async financialSummary(projectId: string) {
    const [categories, currentReports] = await Promise.all([
      this.loadBudgetCategories(projectId),
      this.loadCurrentReports(projectId),
    ]);
    const approved = aggregateByItem(currentReports, ProgressStatus.APPROVED);
    const rows = categories.map((category) => {
      const budgetedAmount = sumItems(category.items);
      const executedAmount = round2(
        category.items.reduce(
          (sum, item) =>
            sum + itemTotal(approved.get(item.id) ?? 0, item.unitPrice),
          0,
        ),
      );
      return {
        id: category.id,
        name: category.name,
        budgetedAmount,
        executedAmount,
        executedPercent: toPercent(executedAmount, budgetedAmount),
      };
    });
    const budgetedAmount = round2(
      rows.reduce((sum, row) => sum + row.budgetedAmount, 0),
    );
    const executedAmount = round2(
      rows.reduce((sum, row) => sum + row.executedAmount, 0),
    );
    return {
      budgetedAmount,
      executedAmount,
      executedPercent: toPercent(executedAmount, budgetedAmount),
      categories: rows,
    };
  }

  async residentActivity(
    residentId: string,
    user: AuthenticatedUser,
    page: number,
    limit: number,
  ) {
    const resident = await this.users.findOne({
      where: { id: residentId, roles: UserRole.RESIDENT },
      relations: { createdBy: true },
    });
    const canView =
      resident &&
      ((user.roles.includes(UserRole.RESIDENT) && resident.id === user.id) ||
        (user.roles.includes(UserRole.ARCHITECT) &&
          resident.createdBy?.id === user.id));
    if (!canView) throw new NotFoundException(MESSAGES.residents.notFound);
    const [reviews, total] = await this.reviews.findAndCount({
      where: { reviewer: { id: residentId } },
      relations: { report: { project: true, budgetItem: true }, version: true },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    const data = reviews.flatMap((review) => {
      const version = review.version;
      if (!version) return [];
      return [
        {
          id: review.report.id,
          project: {
            id: review.report.project.id,
            name: review.report.project.name,
          },
          budgetItem: {
            id: review.report.budgetItem.id,
            description: review.report.budgetItem.description,
            unit: review.report.budgetItem.unit,
          },
          quantity: version.quantity,
          recordedAt: version.recordedAt.toISOString(),
          notes: version.notes,
          action: review.action,
          reviewedAt: review.createdAt.toISOString(),
        },
      ];
    });
    return { data, metadata: { page, totalPages: Math.ceil(total / limit) } };
  }

  private loadBudgetCategories(projectId: string): Promise<BudgetCategory[]> {
    return this.categories.find({
      where: { budget: { project: { id: projectId } } },
      relations: { items: true },
      order: { displayOrder: 'ASC' },
    });
  }

  private async loadCurrentReports(
    projectId: string,
  ): Promise<ProgressReport[]> {
    return this.reports
      .createQueryBuilder('report')
      .innerJoinAndSelect('report.budgetItem', 'budgetItem')
      .innerJoinAndSelect('report.author', 'author')
      .innerJoinAndSelect(
        'report.versions',
        'version',
        latestVersionCondition(this.versions),
      )
      .where('report.project = :projectId', { projectId })
      .getMany();
  }
}

function latestVersionCondition(
  versions: Repository<ProgressReportVersion>,
): string {
  const subquery = versions
    .createQueryBuilder('latestVersion')
    .select('MAX(latestVersion.versionNumber)')
    .where('latestVersion.report = report.id')
    .getQuery();
  return `version.versionNumber = (${subquery})`;
}

function applyProgressFilters(
  query: SelectQueryBuilder<ProgressReport>,
  filters: ProgressQueryDto,
  user: AuthenticatedUser,
): void {
  if (filters.budgetItemId)
    query.andWhere('budgetItem.id = :budgetItemId', {
      budgetItemId: filters.budgetItemId,
    });
  if (filters.categoryId) {
    query
      .innerJoin('budgetItem.category', 'budgetCategory')
      .andWhere('budgetCategory.id = :categoryId', {
        categoryId: filters.categoryId,
      });
  }
  if (filters.recordedById && user.roles.includes(UserRole.ARCHITECT)) {
    query.andWhere('author.id = :authorId', { authorId: filters.recordedById });
  }
  if (filters.from)
    query.andWhere(
      "DATE(version.recordedAt AT TIME ZONE 'America/Guayaquil') >= :from",
      { from: filters.from },
    );
  if (filters.to)
    query.andWhere(
      "DATE(version.recordedAt AT TIME ZONE 'America/Guayaquil') <= :to",
      { to: filters.to },
    );
}

function validateDateRange(from?: string, to?: string): void {
  if (from && to && from > to) {
    throw new BadRequestException(MESSAGES.progress.dateRangeInvalid);
  }
}

function aggregateByItem(
  reports: ProgressReport[],
  statuses: ProgressStatus | ProgressStatus[],
): Map<string, number> {
  const acceptedStatuses = Array.isArray(statuses) ? statuses : [statuses];
  const totals = new Map<string, number>();
  reports.forEach((report) => {
    const version = latestVersion(report.versions);
    if (!version || !acceptedStatuses.includes(version.status)) return;
    totals.set(
      report.budgetItem.id,
      round4((totals.get(report.budgetItem.id) ?? 0) + version.quantity),
    );
  });
  return totals;
}

function toSummaryCategory(
  category: BudgetCategory,
  approved: Map<string, number>,
  claims: Map<string, number>,
) {
  const items = category.items.map((item) => {
    const executedQuantity = round4(approved.get(item.id) ?? 0);
    const claimedQuantity = claims.get(item.id) ?? 0;
    return {
      budgetItemId: item.id,
      code: item.code,
      description: item.description,
      unit: item.unit,
      plannedQuantity: item.quantity,
      executedQuantity,
      remainingQuantity: round4(Math.max(0, item.quantity - claimedQuantity)),
      progressPercent: toPercent(executedQuantity, item.quantity),
    };
  });
  const categoryProgress = items.length
    ? round2(
        items.reduce((total, item) => total + item.progressPercent, 0) /
          items.length,
      )
    : 0;
  return {
    id: category.id,
    name: category.name,
    progressPercent: categoryProgress,
    items,
  };
}

function toPercent(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, round2((value / total) * 100));
}

function uniqueAuthors(reports: ProgressReport[]) {
  const authors = new Map<string, { id: string; fullName: string }>();
  reports.forEach(({ author }) =>
    authors.set(author.id, { id: author.id, fullName: author.fullName }),
  );
  return [...authors.values()];
}

function versionToHistory(
  projectId: string,
  reportId: string,
  version: ProgressReportVersion,
) {
  return {
    version: version.versionNumber,
    quantity: version.quantity,
    recordedAt: version.recordedAt.toISOString(),
    notes: version.notes,
    status: version.status,
    observation: version.observation,
    changeReason: version.changeReason,
    createdBy: {
      id: version.createdBy.id,
      fullName: version.createdBy.fullName,
    },
    photos: version.photos.map((photo) => ({
      id: photo.id,
      url: `/projects/${projectId}/progress/${reportId}/photos/${photo.id}`,
    })),
    createdAt: version.createdAt.toISOString(),
  };
}
