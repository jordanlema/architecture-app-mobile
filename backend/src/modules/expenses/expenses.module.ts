import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { BudgetCategory } from '../budget/budget-category.entity';
import { Project } from '../projects/project.entity';
import { ProjectAccessGuard } from '../projects/guards/project-access.guard';
import { User } from '../users/user.entity';
import { ExpenseReview } from './expense-review.entity';
import { Expense } from './expense.entity';
import { ExpensesController } from './expenses.controller';
import { ExpensesService } from './expenses.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      BudgetCategory,
      Expense,
      ExpenseReview,
      Project,
      User,
    ]),
    AuthModule,
  ],
  controllers: [ExpensesController],
  providers: [ExpensesService, ProjectAccessGuard],
})
export class ExpensesModule {}
