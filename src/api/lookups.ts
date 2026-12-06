import type {
  CreateDepartmentRequest,
  CreateDesignationRequest,
  CreateEmploymentTypeRequest,
  Department,
  Designation,
  EmploymentType,
  LookupApi,
  LookupEndpoints,
  LookupItem,
  LookupPayload,
  UpdateDepartmentRequest,
  UpdateDesignationRequest,
  UpdateEmploymentTypeRequest,
} from "../types/api";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "./endpoints";

function createLookupApi<
  TItem extends LookupItem,
  TCreate extends LookupPayload,
  TUpdate extends LookupPayload,
>(basePath: string): LookupEndpoints<TItem, TCreate, TUpdate> {
  return {
    list: (signal?: AbortSignal) =>
      axiosInstance.get<TItem[]>(basePath, { signal }).then((r) => r.data),
    get: (id: string, signal?: AbortSignal) =>
      axiosInstance
        .get<TItem>(`${basePath}/${id}`, { signal })
        .then((r) => r.data),
    create: (body: TCreate) =>
      axiosInstance.post<TItem>(basePath, body).then((r) => r.data),
    update: (id: string, body: TUpdate) =>
      axiosInstance.put<void>(`${basePath}/${id}`, body).then(() => undefined),
    remove: (id: string) =>
      axiosInstance.delete<void>(`${basePath}/${id}`).then(() => undefined),
  };
}

export const departmentsApi: LookupApi = createLookupApi<
  Department,
  CreateDepartmentRequest,
  UpdateDepartmentRequest
>(API_ROUTES.departments);

export const designationsApi: LookupApi = createLookupApi<
  Designation,
  CreateDesignationRequest,
  UpdateDesignationRequest
>(API_ROUTES.designations);

export const employmentTypesApi: LookupApi = createLookupApi<
  EmploymentType,
  CreateEmploymentTypeRequest,
  UpdateEmploymentTypeRequest
>(API_ROUTES.employmentTypes);
