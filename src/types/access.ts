import type { Role } from "./auth";

export interface UserAccount {
  id: string;
  email: string;
  roles: Role[];
  isActive: boolean;
  employeeId: string | null;
  employeeCode: string | null;
  employeeName: string | null;
  departmentName: string | null;
}

export interface CreateUserAccountRequest {
  employeeId: string;
  email: string;
  roles: Role[];
  password?: string;
}

export interface CreateUserAccountResponse {
  account: UserAccount;
  temporaryPassword: string | null;
}

export interface UpdateUserAccountRequest {
  roles: Role[];
  isActive: boolean;
}

export interface ResetPasswordResponse {
  temporaryPassword: string;
}

export interface RolePermissions {
  id: string;
  name: string;
  permissions: string[];
}

export interface PermissionItem {
  id: string;
  name: string;
  description: string | null;
}
