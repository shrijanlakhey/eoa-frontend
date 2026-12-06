import type { PermissionItem, RolePermissions } from "../types/access";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "./endpoints";

export const rolesApi = {
  list: (signal?: AbortSignal) =>
    axiosInstance
      .get<RolePermissions[]>(API_ROUTES.roles, { signal })
      .then((r) => r.data),

  permissions: (signal?: AbortSignal) =>
    axiosInstance
      .get<PermissionItem[]>(API_ROUTES.permissions, { signal })
      .then((r) => r.data),

  updatePermissions: (roleId: string, permissions: string[]) =>
    axiosInstance
      .put<RolePermissions>(API_ROUTES.rolePermissions(roleId), {
        permissions,
      })
      .then((r) => r.data),
};
