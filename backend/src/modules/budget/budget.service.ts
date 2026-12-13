import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, Repository } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import { Project } from '../projects/project.entity';
import { BudgetCategory } from './budget-category.entity';
import { BudgetItem } from './budget-item.entity';
import { Budget } from './budget.entity';
import { isValidUnit, normalizeUnit } from './constants/units';
import type { CreateBudgetDto } from './dto/create-budget.dto';
import type { BudgetPreview } from './interfaces/budget-preview.interface';
import { previewBudgetFile } from './utils/budget-import.parser';
import { round4 } from './utils/budget-totals';

@Injectable()
export class BudgetService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Budget) private readonly budgets: Repository<Budget>,
    @InjectRepository(BudgetItem)
    private readonly items: Repository<BudgetItem>,
  ) {}

  preview(file: Express.Multer.File | undefined): BudgetPreview {
    if (!file || !file.originalname.toLocaleLowerCase().endsWith('.xlsx')) {
      throw new BadRequestException(MESSAGES.budget.fileInvalid);
    }
    try {
      return previewBudgetFile(file.buffer);
    } catch (error: unknown) {
      throw new BadRequestException(
        error instanceof Error ? error.message : MESSAGES.budget.fileInvalid,
      );
    }
  }

  async create(project: Project, dto: CreateBudgetDto): Promise<void> {
    validateUnits(dto);
    await this.dataSource.transaction(async (manager) => {
      const projectRepository = manager.getRepository(Project);
      const lockedProject = await projectRepository.findOne({
        where: { id: project.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lockedProject)
        throw new NotFoundException(MESSAGES.projects.unavailable);
      const repository = manager.getRepository(Budget);
      const existing = await repository.findOneBy({
        project: { id: project.id },
      });
      if (existing) throw new ConflictException(MESSAGES.budget.alreadyExists);
      await saveBudget(manager, lockedProject, dto);
    });
  }

  async delete(project: Project): Promise<void> {
    const budget = await this.budgets.findOneBy({
      project: { id: project.id },
    });
    if (budget) await this.budgets.remove(budget);
  }

  async getItem(projectId: string, itemId: string) {
    const item = await this.items.findOne({
      where: {
        id: itemId,
        category: { budget: { project: { id: projectId } } },
      },
    });
    if (!item) throw new NotFoundException(MESSAGES.budget.itemNotFound);
    return {
      id: item.id,
      code: item.code,
      description: item.description,
      unit: item.unit,
    };
  }
}

function validateUnits(dto: CreateBudgetDto): void {
  const invalidUnit = dto.categories
    .flatMap(({ items }) => items)
    .some(({ unit }) => !isValidUnit(unit));
  if (invalidUnit) throw new BadRequestException(MESSAGES.budget.unitInvalid);
}

async function saveBudget(
  manager: EntityManager,
  project: Project,
  dto: CreateBudgetDto,
): Promise<void> {
  const budgets = manager.getRepository(Budget);
  const categories = manager.getRepository(BudgetCategory);
  const items = manager.getRepository(BudgetItem);
  const budget = await budgets.save(budgets.create({ project }));
  for (const [categoryIndex, categoryDto] of dto.categories.entries()) {
    const category = await categories.save(
      categories.create({
        name: categoryDto.name.trim(),
        displayOrder: categoryIndex,
        budget,
      }),
    );
    const categoryItems = categoryDto.items.map((item, itemIndex) =>
      items.create({
        ...item,
        code: item.code?.trim() || null,
        description: item.description.trim(),
        unit: normalizeUnit(item.unit),
        quantity: round4(item.quantity),
        unitPrice: round4(item.unitPrice),
        displayOrder: itemIndex,
        category,
      }),
    );
    await items.save(categoryItems);
  }
}
