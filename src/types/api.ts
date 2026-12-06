import type { components, paths } from "./api.generated";

export type Schemas = components["schemas"];
export type Path = paths;

// Auth
export type AuthResponse = Schemas["AuthResponse"];
export type LoginRequest = Schemas["LoginRequest"];
export type RegisterRequest = Schemas["RegisterRequest"];

// Organization
//Employee
export type Employee = Schemas["EmployeeResponse"];
export type CreateEmployeeRequest = Schemas["CreateEmployeeRequest"];
export type UpdateEmployeeRequest = Schemas["UpdateEmployeeRequest"];

// Document
export type EmployeeDocument = Schemas["EmployeeDocumentResponse"];
export type UpdateEmployeeDocumentRequest =
  Schemas["UpdateEmployeeDocumentRequest"];

// Department
export type Department = Schemas["DepartmentResponse"];
export type CreateDepartmentRequest = Schemas["CreateDepartmentRequest"];
export type UpdateDepartmentRequest = Schemas["UpdateDepartmentRequest"];

// Designation
export type Designation = Schemas["DesignationResponse"];
export type CreateDesignationRequest = Schemas["CreateDesignationRequest"];
export type UpdateDesignationRequest = Schemas["UpdateDesignationRequest"];

// Employment type
export type EmploymentType = Schemas["EmploymentTypeResponse"];
export type CreateEmploymentTypeRequest =
  Schemas["CreateEmploymentTypeRequest"];
export type UpdateEmploymentTypeRequest =
  Schemas["UpdateEmploymentTypeRequest"];

export interface ValidationProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  errors?: Record<string, string[]>;
}

export interface LookupItem {
  id?: string;
  name?: string;
  description?: string | null;
}

export interface LookupPayload {
  name: string;
  description?: string | null;
}

export interface LookupEndpoints<
  TItem extends LookupItem,
  TCreate extends LookupPayload,
  TUpdate extends LookupPayload,
> {
  list(signal?: AbortSignal): Promise<TItem[]>;
  get(id: string, signal?: AbortSignal): Promise<TItem>;
  create(body: TCreate): Promise<TItem>;
  update(id: string, body: TUpdate): Promise<void>;
  remove(id: string): Promise<void>;
}

export type LookupApi = LookupEndpoints<
  LookupItem,
  LookupPayload,
  LookupPayload
>;
