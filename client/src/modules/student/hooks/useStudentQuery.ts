import { useQuery, type UseQueryOptions } from "@tanstack/react-query";

export function useStudentQuery<TQueryFnData, TError = Error>(
  queryKey: readonly unknown[],
  queryFn: () => Promise<TQueryFnData>,
  options?: Omit<
    UseQueryOptions<TQueryFnData, TError, TQueryFnData, readonly unknown[]>,
    "queryKey" | "queryFn"
  >,
) {
  return useQuery({
    queryKey,
    queryFn,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    ...options,
  });
}
