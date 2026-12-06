import type { AxiosResponse } from "axios";
import type { EmployeeDocument } from "../types/api";
import axiosInstance from "./axiosInstance";
import { API_ROUTES } from "./endpoints";

export const documentsApi = {
  list: (employeeId: string, signal?: AbortSignal) =>
    axiosInstance
      .get<EmployeeDocument[]>(API_ROUTES.documents(employeeId), {
        signal,
      })
      .then((r) => r.data),
  upload: async (employeeId: string, file: File, documentName?: string) => {
    const formData = new FormData();
    formData.append("DocumentName", documentName?.trim() ?? "");
    formData.append("File", file);
    const r = await axiosInstance.post<EmployeeDocument>(
      API_ROUTES.documents(employeeId),
      formData,
    );
    return r.data;
  },
  rename: async (
    employeeId: string,
    documentId: string,
    documentName: string,
  ) => {
    await axiosInstance.put<void>(
      `${API_ROUTES.document(employeeId, documentId)}`,
      {
        documentName,
      },
    );
  },
  remove: async (employeeId: string, documentId: string) => {
    await axiosInstance.delete<void>(
      `${API_ROUTES.document(employeeId, documentId)}`,
    );
  },
  download: (
    employeeId: string,
    documentId: string,
  ): Promise<AxiosResponse<Blob>> =>
    axiosInstance.get<Blob>(
      API_ROUTES.documentDownload(employeeId, documentId),
      {
        responseType: "blob",
      },
    ),
};
