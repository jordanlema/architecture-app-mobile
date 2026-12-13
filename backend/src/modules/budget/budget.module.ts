import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from '../auth/auth.module';
import { Project } from '../projects/project.entity';
import { ProjectAccessGuard } from '../projects/guards/project-access.guard';
import { BudgetCategory } from './budget-category.entity';
import { BudgetItem } from './budget-item.entity';
import { Budget } from './budget.entity';
import { BudgetController } from './budget.controller';
import { BudgetService } from './budget.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Budget, BudgetCategory, BudgetItem, Project]),
    AuthModule,
  ],
  controllers: [BudgetController],
  providers: [BudgetService, ProjectAccessGuard],
})
export class BudgetModule {}
