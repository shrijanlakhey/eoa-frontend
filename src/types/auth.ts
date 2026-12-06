import type { AuthResponse } from "./api";

export const ROLES = ["Admin", "Employee", "Manager", "HR", "Finance"] as const;
export type Role = (typeof ROLES)[number];

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function normalizeRoles(roles: readonly string[]): Role[] {
  return roles.filter(isRole);
}

export interface AuthUser {
  userId: string;
  email: string;
  roles: Role[];
  permissions?: string[];
}

type AuthResponseWithPermissions = AuthResponse & {
  permissions?: string[] | null;
};

export function normalizeAuthUser(response: AuthResponse): AuthUser {
  const withPermissions = response as AuthResponseWithPermissions;
  return {
    userId: response.userId,
    email: response.email,
    roles: normalizeRoles(response.roles),
    permissions: Array.isArray(withPermissions.permissions)
      ? withPermissions.permissions
      : undefined,
  };
}

export type { AuthResponse };
