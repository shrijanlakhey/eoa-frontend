import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { normalizeAuthUser, type AuthUser } from "../types/auth";
import type { LoginRequest, RegisterRequest } from "../types/api";
import { hasPermission, type Permission } from "../lib/permissions";
import { refreshSession } from "../api/axiosInstance";
import { clearAccessToken, setAccessToken } from "./tokenStorage";
import { authEvents } from "./authEvents";
import { authApi } from "../api/auth";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextValue {
  user: AuthUser | null;
  initializing: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (payload: RegisterRequest) => Promise<string>;
  logout: () => Promise<void>;
  can: (permission: Permission) => boolean;
  canAny: (permissions: readonly Permission[]) => boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function canForUser(user: AuthUser | null, permission: Permission): boolean {
  if (!user) return false;
  if (user.permissions) return user.permissions.includes(permission);
  return hasPermission(user.roles, permission);
}
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    let cancelled = false;
    refreshSession()
      .then((data) => {
        if (cancelled) return;
        setAccessToken(data.token);
        setUser(normalizeAuthUser(data));
      })
      .catch(() => {
        if (cancelled) return;
        clearAccessToken();
        setUser(null);
      })
      .finally(() => {
        if (!cancelled) setInitializing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () =>
      authEvents.onExpired(() => {
        clearAccessToken();
        setUser(null);
        queryClient.clear();
      }),
    [queryClient],
  );

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const data = await authApi.login(credentials);
      queryClient.clear();
      setAccessToken(data.token);
      setUser(normalizeAuthUser(data));
    },
    [queryClient],
  );

  const register = useCallback(
    (payload: RegisterRequest) => authApi.register(payload),
    [],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {}
    clearAccessToken();
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const refreshUser = useCallback(async () => {
    const data = await refreshSession();
    setAccessToken(data.token);
    setUser(normalizeAuthUser(data));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      initializing,
      login,
      register,
      logout,
      can: (permission) => canForUser(user, permission),
      canAny: (permissions) =>
        permissions.some((permission) => canForUser(user, permission)),
      refreshUser,
    }),
    [user, initializing, login, register, logout, refreshUser],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
