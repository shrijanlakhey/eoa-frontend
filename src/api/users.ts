import {
  type ResetPasswordResponse,
  type CreateUserAccountRequest,
  type UpdateUserAccountRequest,
  type UserAccount,
  type CreateUserAccountResponse,
} from "../types/access";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "./endpoints";

export const usersApi = {
  list: (signal?: AbortSignal) =>
    axiosInstance
      .get<UserAccount[]>(API_ROUTES.users, { signal })
      .then((r) => r.data),
  //   get: (id: string, signal?: AbortSignal) =>
  //     axiosInstance
  //       .get<UserAccount>(`${API_ROUTES.users}/${id}`, { signal })
  //       .then((r) => r.data),
  create: (body: CreateUserAccountRequest) =>
    axiosInstance
      .post<CreateUserAccountResponse>(API_ROUTES.users, body)
      .then((r) => r.data),
  update: (id: string, body: UpdateUserAccountRequest) =>
    axiosInstance
      .put<void>(`${API_ROUTES.users}/${id}`, body)
      .then(() => undefined),
  remove: (id: string) =>
    axiosInstance
      .delete<void>(`${API_ROUTES.users}/${id}`)
      .then(() => undefined),
  resetPassword: (id: string) =>
    axiosInstance
      .post<ResetPasswordResponse>(`${API_ROUTES.users}/${id}/reset-password`)
      .then((r) => r.data),
};
