import axios from "axios";
import type { ValidationProblemDetails } from "../types/api";

export function getApiErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (!error.response) {
      return "Unable to reach the server. Please check your connection.";
    }
    if (status === 401) {
      return "Your session has expired. Please sign in again.";
    }
    if (status == 403) {
      return "You do not have permission to perform this action.";
    }

    const data = error.response.data;

    if (typeof data === "string" && data.trim()) return data;
    if (Array.isArray(data) && data.length) return data.join(" ");

    if (data && typeof data === "object") {
      const problem = data as ValidationProblemDetails;
      if (problem.errors) {
        const messages = Object.values(problem.errors).flat();
        if (messages.length) return messages.join(" ");
      }
      if (problem.detail) return problem.detail;
      if (problem.title) return problem.title;
    }
    return fallback;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
