import { Controller, Get } from '@nestjs/common';

import { CurrentProject } from './decorators/current-project.decorator';
import { ProjectAuth } from './decorators/project-auth.decorator';
import { Project } from './project.entity';
import { ProjectService } from './project.service';
import { UserRole } from '../users/user-role.enum';

@Controller('projects')
export class ProjectDetailController {
  constructor(private readonly projects: ProjectService) {}

  @Get(':projectId')
  @ProjectAuth(UserRole.ARCHITECT)
  getDetail(@CurrentProject() project: Project) {
    return this.projects.getDetail(project);
  }
}
