import { SetMetadata } from '@nestjs/common';

import type { UserRole } from '../../users/user-role.enum';

export const REQUIRED_ROLES = 'requiredRoles';

export const Roles = (...roles: UserRole[]) =>
  SetMetadata(REQUIRED_ROLES, roles);
