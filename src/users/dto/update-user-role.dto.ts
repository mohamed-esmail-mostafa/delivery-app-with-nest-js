import { IsIn } from 'class-validator';
import type { UserRole } from '../types/user-role.type';

export class UpdateUserRoleDto {
  @IsIn(['user', 'admin' ])
  role: UserRole;
}