export const BASE_URL = import.meta.env.VITE_API_URL;

export const API_ROUTES = {
  users: "/users",
  roles: "/roles",
  permissions: "/permissions",
  rolePermissions: (roleId: string) => `/roles/${roleId}/permissions`,
  auth: {
    register: "/auth/register",
    login: "/auth/login",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
  },
  employees: "/employees",
  documents: (employeeId: string) => `/employees/${employeeId}/documents`,
  document: (employeeId: string, documentId: string) =>
    `/employees/${employeeId}/documents/${documentId}`,
  documentDownload: (employeeId: string, documentId: string) =>
    `/employees/${employeeId}/documents/${documentId}/download`,
  departments: "/departments",
  designations: "/designations",
  employmentTypes: "/employment-types",
} as const;
