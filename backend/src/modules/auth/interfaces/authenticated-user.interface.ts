import type { UserRole } from '../../users/user-role.enum';

export interface AuthenticatedUser {
  id: string;
  email: string;
  fullName: string;
  roles: UserRole[];
}
