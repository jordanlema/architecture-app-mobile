import { Body, Controller, Get, Param, Post } from '@nestjs/common';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { CurrentProject } from '../projects/decorators/current-project.decorator';
import { ProjectAuth } from '../projects/decorators/project-auth.decorator';
import type { Project } from '../projects/project.entity';
import { UserRole } from '../users/user-role.enum';
import { CreateIncidentDto } from './dto/create-incident.dto';
import { ReviewIncidentDto } from './dto/review-incident.dto';
import { IncidentService } from './incident.service';

@Controller('projects/:projectId/incidents')
export class IncidentController {
  constructor(private readonly incidents: IncidentService) {}

  @Post()
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  @ResponseMessage(MESSAGES.budget.incidentCreated)
  create(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateIncidentDto,
  ) {
    return this.incidents.create(project, user, dto);
  }

  @Get()
  @ProjectAuth(UserRole.ARCHITECT, UserRole.RESIDENT)
  list(@CurrentProject() project: Project) {
    return this.incidents.list(project.id);
  }

  @Post(':incidentId/review')
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.budget.incidentReviewed)
  review(
    @CurrentProject() project: Project,
    @CurrentUser() user: AuthenticatedUser,
    @Param('incidentId') incidentId: string,
    @Body() dto: ReviewIncidentDto,
  ) {
    return this.incidents.review(project, incidentId, user.id, dto);
  }
}
