import type { Role } from "../types/auth";

export type Permission =
  | "users.read"
  | "users.create"
  | "users.update"
  | "users.delete"
  | "users.reset-password"
  | "employees.read"
  | "employees.create"
  | "employees.update"
  | "employees.delete"
  | "documents.read"
  | "documents.create"
  | "documents.update"
  | "documents.delete"
  | "departments.read"
  | "departments.manage"
  | "designations.read"
  | "designations.manage"
  | "employment-types.read"
  | "employment-types.manage"
  | "leave-request.read"
  | "leave-request.create"
  | "leave-request.update"
  | "leave-request.delete"
  | "roles.manage"
  | "permissions.manage";

const ALL_PERMISSIONS: Permission[] = [
  "users.read",
  "users.create",
  "users.update",
  "users.delete",
  "users.reset-password",
  "employees.read",
  "employees.create",
  "employees.update",
  "employees.delete",
  "documents.read",
  "documents.create",
  "documents.update",
  "documents.delete",
  "departments.read",
  "departments.manage",
  "designations.read",
  "designations.manage",
  "employment-types.read",
  "employment-types.manage",
  "leave-request.read",
  "leave-request.create",
  "leave-request.update",
  "leave-request.delete",
  "roles.manage",
  "permissions.manage",
];

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  Admin: ALL_PERMISSIONS,
  Employee: ["employees.read", "documents.read"],
  Manager: [
    "employees.read",
    "employees.create",
    "employees.update",
    "documents.read",
    "documents.create",
    "documents.update",
    "documents.delete",
    "departments.read",
    "designations.read",
    "employment-types.read",
  ],
  HR: [
    "users.read",
    "users.create",
    "users.reset-password",
    "employees.read",
    "employees.create",
    "employees.update",
    "employees.delete",
    "documents.read",
    "documents.create",
    "documents.update",
    "documents.delete",
    "departments.read",
    "designations.read",
    "employment-types.read",
  ],
  Finance: ["employees.read"],
};

export function hasPermission(
  roles: readonly Role[],
  permission: Permission,
): boolean {
  if (roles.includes("Admin")) return true;
  return roles.some(
    (role) => ROLE_PERMISSIONS[role]?.includes(permission) ?? false,
  );
}

// export function hasAnyPermission(
//   roles: readonly Role[],
//   permissions: readonly Permission[],
// ): boolean {
//   return permissions.some((permission) => hasPermission(roles, permission));
// }

export const ROLE_LABELS: Record<Role, string> = {
  Admin: "Administrator",
  Employee: "Employee",
  Manager: "Manager",
  HR: "Human Resources",
  Finance: "Finance",
};
