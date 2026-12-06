import { getApiErrorMessage } from "../lib/errors";
import { useQuery, type QueryKey } from "@tanstack/react-query";

export type ApiQueryStatus = "pending" | "error" | "success";
export interface ApiQueryResult<T> {
  data: T | undefined;
  loading: boolean;
  error: string | null;
  rawError: Error | null;
  status: ApiQueryStatus;
  isError: boolean;
  refetch: () => void;
}

export interface ApiQueryOptions {
  enabled?: boolean;
  staleTime?: number;
}

export function useApiQuery<T>(
  queryKey: QueryKey,
  fetcher: (signal: AbortSignal) => Promise<T>,
  options?: ApiQueryOptions,
): ApiQueryResult<T> {
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetcher(signal),
    enabled: options?.enabled ?? true,
    staleTime: options?.staleTime,
  });

  return {
    data: query.data,
    loading: query.isFetching,
    error: query.error ? getApiErrorMessage(query.error) : null,
    rawError: query.error ?? null,
    status: query.status,
    isError: query.isError,
    refetch: () => {
      void query.refetch();
    },
  };
}
