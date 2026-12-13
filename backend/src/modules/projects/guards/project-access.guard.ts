import {
  CanActivate,
  ExecutionContext,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import type { Request } from 'express';
import { Repository } from 'typeorm';
import type { FindOptionsWhere } from 'typeorm';

import { MESSAGES } from '../../../common/constants/messages';
import type { AuthenticatedUser } from '../../auth/interfaces/authenticated-user.interface';
import { UserRole } from '../../users/user-role.enum';
import { PROJECT_ROLES } from '../constants/project-auth.constants';
import { Project } from '../project.entity';

@Injectable()
export class ProjectAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    @InjectRepository(Project) private readonly projects: Repository<Project>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles =
      this.reflector.getAllAndOverride<UserRole[]>(PROJECT_ROLES, [
        context.getHandler(),
        context.getClass(),
      ]) ?? [];
    const request = context
      .switchToHttp()
      .getRequest<
        Request & { user: AuthenticatedUser; currentProject?: Project }
      >();
    const projectIdParameter = request.params.projectId;
    const projectId = Array.isArray(projectIdParameter)
      ? projectIdParameter[0]
      : projectIdParameter;
    if (!projectId) throw new NotFoundException(MESSAGES.projects.unavailable);
    const where: FindOptionsWhere<Project>[] = [];
    if (
      roles.includes(UserRole.ARCHITECT) &&
      request.user.roles.includes(UserRole.ARCHITECT)
    ) {
      where.push({ id: projectId, owner: { id: request.user.id } });
    }
    if (
      roles.includes(UserRole.RESIDENT) &&
      request.user.roles.includes(UserRole.RESIDENT)
    ) {
      where.push({ id: projectId, resident: { id: request.user.id } });
    }
    if (!where.length)
      throw new NotFoundException(MESSAGES.projects.unavailable);

    const project = await this.projects.findOne({
      where,
      relations: { owner: true, resident: true },
    });
    if (!project) throw new NotFoundException(MESSAGES.projects.unavailable);
    request.currentProject = project;
    return true;
  }
}
