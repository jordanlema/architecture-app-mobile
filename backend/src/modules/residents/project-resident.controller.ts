import { Body, Controller, Delete, Param, Put } from '@nestjs/common';
import { IsUUID } from 'class-validator';

import { MESSAGES } from '../../common/constants/messages';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CurrentProject } from '../projects/decorators/current-project.decorator';
import { ProjectAuth } from '../projects/decorators/project-auth.decorator';
import { Project } from '../projects/project.entity';
import type { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../users/user-role.enum';
import { ResidentsService } from './residents.service';

class AssignResidentDto {
  @IsUUID('4', { message: MESSAGES.residents.residentIdInvalid })
  residentId!: string;
}

@Controller('projects/:projectId/resident')
export class ProjectResidentController {
  constructor(private readonly residents: ResidentsService) {}

  @Put()
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.residents.assigned)
  assign(
    @Param('projectId') projectId: string,
    @CurrentUser() user: AuthenticatedUser,
    @CurrentProject() project: Project,
    @Body() dto: AssignResidentDto,
  ) {
    void projectId;
    return this.residents.assignToProject(user.id, project, dto.residentId);
  }

  @Delete()
  @ProjectAuth(UserRole.ARCHITECT)
  @ResponseMessage(MESSAGES.residents.removed)
  remove(@CurrentProject() project: Project) {
    return this.residents.removeFromProject(project);
  }
}
