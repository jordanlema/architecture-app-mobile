import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import { Budget } from '../budget/budget.entity';
import { BudgetCategory } from '../budget/budget-category.entity';
import { BudgetItem } from '../budget/budget-item.entity';
import { isValidUnit, normalizeUnit } from '../budget/constants/units';
import { round4 } from '../budget/utils/budget-totals';
import type { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import type { CreateIncidentDto } from './dto/create-incident.dto';
import type { ReviewIncidentDto } from './dto/review-incident.dto';
import { IncidentStatus } from './incident-status.enum';
import { ProjectIncident } from './project-incident.entity';

@Injectable()
export class IncidentService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(ProjectIncident)
    private readonly incidents: Repository<ProjectIncident>,
  ) {}

  async create(
    project: Project,
    user: AuthenticatedUser,
    dto: CreateIncidentDto,
  ) {
    validateIncident(project, dto);
    const reporter = await this.dataSource
      .getRepository(User)
      .findOneByOrFail({ id: user.id });
    const incident = await this.incidents.save(
      this.incidents.create({
        project,
        reportedBy: reporter,
        title: dto.title.trim(),
        reason: dto.reason.trim(),
        discoveredAt: dto.discoveredAt.slice(0, 10),
        proposedCategory: dto.proposedCategory.trim(),
        proposedDescription: dto.proposedDescription.trim(),
        unit: normalizeUnit(dto.unit),
        quantity: round4(dto.quantity),
        status: IncidentStatus.REPORTED,
        reviewObservation: null,
        reviewedBy: null,
        reviewedAt: null,
        budgetItem: null,
      }),
    );
    return toIncident(incident);
  }

  async list(projectId: string) {
    const incidents = await this.incidents.find({
      where: { project: { id: projectId } },
      relations: { reportedBy: true, reviewedBy: true, budgetItem: true },
      order: { createdAt: 'DESC' },
    });
    return incidents.map(toIncident);
  }

  async review(
    project: Project,
    incidentId: string,
    userId: string,
    dto: ReviewIncidentDto,
  ) {
    if (dto.decision === 'reject' && !dto.observation?.trim()) {
      throw new BadRequestException(MESSAGES.budget.incidentReviewRequired);
    }
    const incident = await this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(ProjectIncident);
      const current = await repository.findOne({
        where: { id: incidentId, project: { id: project.id } },
        relations: { project: true, reportedBy: true, budgetItem: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!current)
        throw new NotFoundException(MESSAGES.budget.incidentNotFound);
      if (current.status !== IncidentStatus.REPORTED) {
        throw new ConflictException(MESSAGES.budget.incidentAlreadyReviewed);
      }
      const reviewer = await manager
        .getRepository(User)
        .findOneByOrFail({ id: userId });
      current.reviewedBy = reviewer;
      current.reviewedAt = new Date();
      current.reviewObservation = dto.observation?.trim() || null;
      current.status =
        dto.decision === 'approve'
          ? IncidentStatus.BUDGETED
          : IncidentStatus.REJECTED;
      if (dto.decision === 'approve') {
        current.budgetItem = await addApprovedBudgetItem(
          manager,
          project.id,
          current,
          dto.unitPrice,
        );
      }
      return repository.save(current);
    });
    return toIncident(incident);
  }
}

function validateIncident(project: Project, dto: CreateIncidentDto): void {
  const discoveredAt = new Date(dto.discoveredAt);
  if (!isValidUnit(dto.unit))
    throw new BadRequestException(MESSAGES.budget.unitInvalid);
  if (
    Number.isNaN(discoveredAt.getTime()) ||
    discoveredAt > new Date() ||
    discoveredAt < new Date(`${project.startDate}T00:00:00.000Z`)
  ) {
    throw new BadRequestException(MESSAGES.progress.dateOutsideProject);
  }
}

async function addApprovedBudgetItem(
  manager: import('typeorm').EntityManager,
  projectId: string,
  incident: ProjectIncident,
  unitPrice: number | undefined,
): Promise<BudgetItem> {
  if (unitPrice === undefined)
    throw new BadRequestException(MESSAGES.budget.incidentPriceRequired);
  const budget = await manager
    .getRepository(Budget)
    .createQueryBuilder('budget')
    .innerJoin('budget.project', 'project')
    .where('project.id = :projectId', { projectId })
    .setLock('pessimistic_write')
    .getOne();
  if (!budget)
    throw new ConflictException(MESSAGES.budget.incidentBudgetRequired);
  const categoriesRepository = manager.getRepository(BudgetCategory);
  const categories = await categoriesRepository.find({
    where: { budget: { id: budget.id } },
  });
  const category =
    categories.find(
      (candidate) =>
        candidate.name.trim().toLocaleLowerCase() ===
        incident.proposedCategory.toLocaleLowerCase(),
    ) ??
    (await categoriesRepository.save(
      categoriesRepository.create({
        budget,
        name: incident.proposedCategory,
        displayOrder: categories.length,
      }),
    ));
  const itemsRepository = manager.getRepository(BudgetItem);
  const items = await itemsRepository.find({
    where: { category: { id: category.id } },
  });
  return itemsRepository.save(
    itemsRepository.create({
      category,
      code: null,
      description: incident.proposedDescription,
      unit: normalizeUnit(incident.unit),
      quantity: round4(incident.quantity),
      unitPrice: round4(unitPrice),
      displayOrder: items.length,
    }),
  );
}

function toIncident(incident: ProjectIncident) {
  return {
    id: incident.id,
    title: incident.title,
    reason: incident.reason,
    discoveredAt: incident.discoveredAt,
    proposedCategory: incident.proposedCategory,
    proposedDescription: incident.proposedDescription,
    unit: incident.unit,
    quantity: incident.quantity,
    status: incident.status,
    reviewObservation: incident.reviewObservation,
    reportedBy: incident.reportedBy
      ? { id: incident.reportedBy.id, fullName: incident.reportedBy.fullName }
      : null,
    reviewedBy: incident.reviewedBy
      ? { id: incident.reviewedBy.id, fullName: incident.reviewedBy.fullName }
      : null,
    budgetItemId: incident.budgetItem?.id ?? null,
    createdAt: incident.createdAt.toISOString(),
    reviewedAt: incident.reviewedAt?.toISOString() ?? null,
  };
}
