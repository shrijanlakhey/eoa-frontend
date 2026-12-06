import type { AuthResponse, LoginRequest, RegisterRequest } from "../types/api";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "./endpoints";

export const authApi = {
  login: (body: LoginRequest) =>
    axiosInstance
      .post<AuthResponse>(API_ROUTES.auth.login, body)
      .then((r) => r.data),

  register: (body: RegisterRequest) =>
    axiosInstance
      .post<string>(API_ROUTES.auth.register, body)
      .then((r) => r.data),

  logout: () =>
    axiosInstance
      .post<void>(API_ROUTES.auth.logout, null, { skipAuthRefresh: true })
      .then(() => undefined),
};
