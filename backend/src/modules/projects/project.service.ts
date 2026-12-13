import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { User } from '../users/user.entity';
import { Budget } from '../budget/budget.entity';
import { sumItems } from '../budget/utils/budget-totals';
import { Project } from './project.entity';
import type { CreateProjectDto } from './dto/create-project.dto';
import type { ProjectListItem } from './interfaces/project-list-item.interface';

@Injectable()
export class ProjectService {
  constructor(
    @InjectRepository(Project) private readonly projects: Repository<Project>,
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Budget) private readonly budgets: Repository<Budget>,
  ) {}

  async create(
    owner: AuthenticatedUser,
    dto: CreateProjectDto,
  ): Promise<{ id: string }> {
    const user = await this.users.findOneByOrFail({ id: owner.id });
    const project = this.projects.create({
      ...dto,
      owner: user,
      resident: null,
    });
    const savedProject = await this.projects.save(project);
    return { id: savedProject.id };
  }

  async listOwned(ownerId: string): Promise<ProjectListItem[]> {
    const projects = await this.projects.find({
      where: { owner: { id: ownerId } },
      order: { createdAt: 'DESC' },
    });
    return projects.map(({ id, name, location, status }) => ({
      id,
      name,
      location,
      status,
    }));
  }

  async listAssigned(residentId: string): Promise<ProjectListItem[]> {
    const projects = await this.projects.find({
      where: { resident: { id: residentId } },
      order: { createdAt: 'DESC' },
    });
    return projects.map(({ id, name, location, status }) => ({
      id,
      name,
      location,
      status,
    }));
  }

  async getDetail(project: Project) {
    const budget = await this.budgets.findOne({
      where: { project: { id: project.id } },
      relations: { categories: { items: true } },
    });
    const budgetTotal = budget
      ? sumItems(budget.categories.flatMap(({ items }) => items))
      : 0;
    return {
      id: project.id,
      name: project.name,
      location: project.location,
      client: project.client,
      status: project.status,
      startDate: project.startDate,
      durationDays: project.durationDays,
      estimatedEndDate: estimateEndDate(
        project.startDate,
        project.durationDays,
      ),
      totalBudget: project.totalBudget,
      createdAt: project.createdAt.toISOString(),
      resident: project.resident
        ? {
            id: project.resident.id,
            fullName: project.resident.fullName,
            email: project.resident.email,
          }
        : null,
      budget: {
        hasBudget: Boolean(budget),
        total: budgetTotal,
      },
    };
  }

  async listOverviews(ownerId: string) {
    const projects = await this.projects.find({
      where: { owner: { id: ownerId } },
      relations: { resident: true },
    });
    return projects.map((project) => ({
      projectId: project.id,
      progressPercent: 0,
      resident: project.resident
        ? { id: project.resident.id, fullName: project.resident.fullName }
        : null,
      lastProgressAt: null,
    }));
  }
}

function estimateEndDate(startDate: string, durationDays: number): string {
  const endDate = new Date(`${startDate}T00:00:00.000Z`);
  endDate.setUTCDate(endDate.getUTCDate() + durationDays - 1);
  return endDate.toISOString().slice(0, 10);
}
