import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { MESSAGES } from '../../common/constants/messages';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { BudgetCategory } from '../budget/budget-category.entity';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';
import { UserRole } from '../users/user-role.enum';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ReviewExpenseDto } from './dto/review-expense.dto';
import { ExpenseReview } from './expense-review.entity';
import { Expense } from './expense.entity';
import { ExpenseStatus } from './expense-status.enum';

@Injectable()
export class ExpensesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Expense) private readonly expenses: Repository<Expense>,
    @InjectRepository(ExpenseReview)
    private readonly reviews: Repository<ExpenseReview>,
    @InjectRepository(BudgetCategory)
    private readonly categories: Repository<BudgetCategory>,
  ) {}

  async create(
    project: Project,
    user: AuthenticatedUser,
    dto: CreateExpenseDto,
  ) {
    validateExpenseDate(project, dto.spentAt);
    const category = await this.categories.findOne({
      where: { id: dto.categoryId, budget: { project: { id: project.id } } },
    });
    if (!category)
      throw new NotFoundException(MESSAGES.expenses.categoryRequired);
    const creator = await this.dataSource
      .getRepository(User)
      .findOneByOrFail({ id: user.id });
    const status = user.roles.includes(UserRole.ARCHITECT)
      ? ExpenseStatus.APPROVED
      : ExpenseStatus.PENDING;
    const expense = await this.expenses.save(
      this.expenses.create({
        project,
        createdBy: creator,
        budgetCategory: category,
        description: dto.description.trim(),
        vendor: dto.vendor?.trim() || null,
        amount: round2(dto.amount),
        spentAt: dto.spentAt,
        status,
        reviewObservation: null,
        reviewedBy: status === ExpenseStatus.APPROVED ? creator : null,
        reviewedAt: status === ExpenseStatus.APPROVED ? new Date() : null,
      }),
    );
    return toExpense(expense);
  }

  async list(projectId: string, user: AuthenticatedUser) {
    const where = user.roles.includes(UserRole.ARCHITECT)
      ? { project: { id: projectId } }
      : { project: { id: projectId }, createdBy: { id: user.id } };
    const expenses = await this.expenses.find({
      where,
      relations: { budgetCategory: true, createdBy: true, reviewedBy: true },
      order: { spentAt: 'DESC', createdAt: 'DESC' },
      take: 500,
    });
    return expenses.map(toExpense);
  }

  async summary(projectId: string) {
    const expenses = await this.expenses.find({
      where: { project: { id: projectId }, status: ExpenseStatus.APPROVED },
      relations: { budgetCategory: true },
      order: { spentAt: 'DESC', createdAt: 'DESC' },
    });
    const categories = new Map<string, { category: string; amount: number }>();
    expenses.forEach((expense) => {
      const current = categories.get(expense.budgetCategory.id);
      categories.set(expense.budgetCategory.id, {
        category: expense.budgetCategory.name,
        amount: round2((current?.amount ?? 0) + expense.amount),
      });
    });
    const pending = await this.expenses.count({
      where: { project: { id: projectId }, status: ExpenseStatus.PENDING },
    });
    return {
      approvedTotal: round2(
        expenses.reduce((total, expense) => total + expense.amount, 0),
      ),
      pendingCount: pending,
      categories: [...categories.values()],
      recent: expenses.slice(0, 10).map(toExpense),
    };
  }

  async review(
    project: Project,
    expenseId: string,
    reviewerId: string,
    dto: ReviewExpenseDto,
  ) {
    if (dto.decision === 'rejected' && !dto.observation?.trim()) {
      throw new BadRequestException(MESSAGES.expenses.reviewReasonRequired);
    }
    const expense = await this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Expense);
      const current = await repository.findOne({
        where: { id: expenseId, project: { id: project.id } },
        relations: { budgetCategory: true },
        lock: { mode: 'pessimistic_write' },
      });
      if (!current) throw new NotFoundException(MESSAGES.expenses.unavailable);
      if (current.status !== ExpenseStatus.PENDING) {
        throw new ConflictException(MESSAGES.expenses.statusInvalid);
      }
      const reviewer = await manager
        .getRepository(User)
        .findOneByOrFail({ id: reviewerId });
      current.status =
        dto.decision === 'approved'
          ? ExpenseStatus.APPROVED
          : ExpenseStatus.REJECTED;
      current.reviewObservation = dto.observation?.trim() || null;
      current.reviewedBy = reviewer;
      current.reviewedAt = new Date();
      const saved = await repository.save(current);
      await manager.getRepository(ExpenseReview).save(
        manager.getRepository(ExpenseReview).create({
          expense: saved,
          reviewer,
          decision: saved.status,
          observation: saved.reviewObservation,
        }),
      );
      return saved;
    });
    return toExpense(expense);
  }
}

function validateExpenseDate(project: Project, date: string): void {
  if (
    date < project.startDate ||
    date > new Date().toISOString().slice(0, 10)
  ) {
    throw new BadRequestException(MESSAGES.expenses.dateInvalid);
  }
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function toExpense(expense: Expense) {
  return {
    id: expense.id,
    category: {
      id: expense.budgetCategory.id,
      name: expense.budgetCategory.name,
    },
    description: expense.description,
    vendor: expense.vendor,
    amount: expense.amount,
    spentAt: expense.spentAt,
    status: expense.status,
    reviewObservation: expense.reviewObservation,
    createdBy: expense.createdBy
      ? { id: expense.createdBy.id, fullName: expense.createdBy.fullName }
      : null,
    reviewedBy: expense.reviewedBy
      ? { id: expense.reviewedBy.id, fullName: expense.reviewedBy.fullName }
      : null,
    createdAt: expense.createdAt.toISOString(),
    reviewedAt: expense.reviewedAt?.toISOString() ?? null,
  };
}
