export const queryKeys = {
  employees: ["employees"] as const,
  employee: (id: string) => ["employees", id] as const,

  users: ["users"] as const,

  roles: ["roles"] as const,
  permissions: ["permissions"] as const,

  lookups: ["lookups"] as const,
  lookup: (resource: string) => ["lookups", resource] as const,
  departments: ["lookups", "departments"] as const,
  designations: ["lookups", "designations"] as const,
  employmentTypes: ["lookups", "employment-types"] as const,

  documents: (employeeId: string) => ["documents", employeeId] as const,
};
