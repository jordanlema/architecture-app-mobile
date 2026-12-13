import { applyDecorators, SetMetadata, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import type { UserRole } from '../../users/user-role.enum';
import { PROJECT_ROLES } from '../constants/project-auth.constants';
import { ProjectAccessGuard } from '../guards/project-access.guard';

export function ProjectAuth(...roles: UserRole[]) {
  return applyDecorators(
    SetMetadata(PROJECT_ROLES, roles),
    UseGuards(JwtAuthGuard, ProjectAccessGuard),
  );
}
