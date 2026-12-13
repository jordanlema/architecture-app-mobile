import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { CurrentProject } from '../projects/decorators/current-project.decorator';
import { ProjectAuth } from '../projects/decorators/project-auth.decorator';
import type { Project } from '../projects/project.entity';
import { UserRole } from '../users/user-role.enum';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { ReviewExpenseDto } from './dto/review-expense.dto';
import { ExpensesService } from './expenses.service';

@Controller('projects/:projectId/expenses')
export class ExpensesController {
  constructor(private readonly expenses: ExpensesService) {}

  @Post()
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  @ResponseMessage(MESSAGES.expenses.created)
  create(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateExpenseDto,
  ) {
    return this.expenses.create(project, user, dto);
  }

  @Get('summary')
  @ProjectAuth(UserRole.ARCHITECT)
  getSummary(@CurrentProject() project: Project) {
    return this.expenses.summary(project.id);
  }

  @Get()
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  list(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.expenses.list(project.id, user);
  }

  @Post(':expenseId/review')
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.expenses.reviewed)
  review(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Param('expenseId') expenseId: string,
    @Body() dto: ReviewExpenseDto,
  ) {
    return this.expenses.review(project, expenseId, user.id, dto);
  }
}
