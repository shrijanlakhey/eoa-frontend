import type { LookupItem } from "../types/api";
import {
  departmentsApi,
  designationsApi,
  employmentTypesApi,
} from "../api/lookups";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../lib/queryKeys";

export interface LookupCollections {
  departments: LookupItem[];
  designations: LookupItem[];
  employmentTypes: LookupItem[];
  loading: boolean;
  partial: boolean;
}

export function useLookups(enabled = true): LookupCollections {
  const departments = useQuery({
    queryKey: queryKeys.departments,
    queryFn: ({ signal }) => departmentsApi.list(signal),
    enabled,
    staleTime: 5 * 60_000,
  });

  const designations = useQuery({
    queryKey: queryKeys.designations,
    queryFn: ({ signal }) => designationsApi.list(signal),
    enabled,
    staleTime: 5 * 60_000,
  });

  const employmentTypes = useQuery({
    queryKey: queryKeys.employmentTypes,
    queryFn: ({ signal }) => employmentTypesApi.list(signal),
    enabled,
    staleTime: 5 * 60_000,
  });

  return {
    departments: departments.data ?? [],
    designations: designations.data ?? [],
    employmentTypes: employmentTypes.data ?? [],
    loading:
      departments.isFetching ||
      designations.isFetching ||
      employmentTypes.isFetching,
    partial:
      departments.isError || designations.isError || employmentTypes.isError,
  };
}
