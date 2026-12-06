import type { ReactNode } from "react";
import type { Permission } from "../lib/permissions";
import { useAuth } from "../auth/AuthContext";

export function Can({
  permission,
  children,
  fallback = null,
}: {
  permission: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can } = useAuth();
  return <>{can(permission) ? children : fallback}</>;
}
