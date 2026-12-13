import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentProject } from '../projects/decorators/current-project.decorator';
import { ProjectAuth } from '../projects/decorators/project-auth.decorator';
import { Project } from '../projects/project.entity';
import { UserRole } from '../users/user-role.enum';
import { CreateBudgetDto } from './dto/create-budget.dto';
import { BudgetService } from './budget.service';

const MAX_BUDGET_FILE_SIZE = 10 * 1024 * 1024;

@Controller('projects/:projectId/budget')
export class BudgetController {
  constructor(private readonly budgets: BudgetService) {}

  @Post('preview')
  @ProjectAuth(UserRole.ARCHITECT)
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_BUDGET_FILE_SIZE } }),
  )
  preview(@UploadedFile() file: Express.Multer.File | undefined) {
    return this.budgets.preview(file);
  }

  @Post()
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.budget.saved)
  create(@CurrentProject() project: Project, @Body() dto: CreateBudgetDto) {
    return this.budgets.create(project, dto);
  }

  @Delete()
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.budget.deleted)
  delete(@CurrentProject() project: Project) {
    return this.budgets.delete(project);
  }

  @Get('items/:budgetItemId')
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  getItem(
    @Param('projectId') projectId: string,
    @Param('budgetItemId') budgetItemId: string,
  ) {
    return this.budgets.getItem(projectId, budgetItemId);
  }
}
