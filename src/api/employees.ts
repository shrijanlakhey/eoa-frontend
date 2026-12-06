import type {
  CreateEmployeeRequest,
  Employee,
  UpdateEmployeeRequest,
} from "../types/api";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "./endpoints";

export const employeesApi = {
  list: (signal?: AbortSignal) =>
    axiosInstance
      .get<Employee[]>(API_ROUTES.employees, { signal })
      .then((r) => r.data),
  get: (id: string, signal?: AbortSignal) =>
    axiosInstance
      .get<Employee>(`${API_ROUTES.employees}/${id}`, { signal })
      .then((r) => r.data),
  create: (body: CreateEmployeeRequest) =>
    axiosInstance
      .post<Employee>(API_ROUTES.employees, body)
      .then((r) => r.data),
  update: (id: string, body: UpdateEmployeeRequest) =>
    axiosInstance
      .put<void>(`${API_ROUTES.employees}/${id}`, body)
      .then(() => undefined),
  remove: (id: string) =>
    axiosInstance
      .delete<void>(`${API_ROUTES.employees}/${id}`)
      .then(() => undefined),
};
