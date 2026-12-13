import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';

import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { MESSAGES } from '../../common/constants/messages';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../users/user-role.enum';
import { CreateProjectDto } from './dto/create-project.dto';
import { ProjectService } from './project.service';

@Controller('projects')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ProjectsController {
  constructor(private readonly projects: ProjectService) {}

  @Post()
  @Roles(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.projects.created)
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateProjectDto,
  ) {
    return this.projects.create(user, dto);
  }

  @Get('assigned')
  @Roles(UserRole.RESIDENT)
  getAssigned(@CurrentUser() user: AuthenticatedUser) {
    return this.projects.listAssigned(user.id);
  }

  @Get('overview')
  @Roles(UserRole.ARCHITECT)
  getOverviews(@CurrentUser() user: AuthenticatedUser) {
    return this.projects.listOverviews(user.id);
  }

  @Get()
  @Roles(UserRole.ARCHITECT)
  getOwned(@CurrentUser() user: AuthenticatedUser) {
    return this.projects.listOwned(user.id);
  }
}
