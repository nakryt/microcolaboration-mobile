import { useInfiniteQuery } from '@tanstack/react-query';
import { getAuditLog } from '@/api/audit';
import type { AuditLogResponse } from '@/api/audit';
import { useOrgId } from './useOrgId';

export { type AuditLogResponse };

export const auditLogKeys = {
  all: ['audit-log'] as const,
  list: (orgId: string) => [...auditLogKeys.all, orgId] as const,
};

export function useAuditLog() {
  // CR-NT05: resolve the actual orgId from the org query, not businessId from auth store
  const orgId = useOrgId();

  return useInfiniteQuery({
    queryKey: auditLogKeys.list(orgId ?? ''),
    queryFn: ({ pageParam = 1 }) => getAuditLog(orgId!, pageParam as number),
    initialPageParam: 1,
    getNextPageParam: (lastPage: AuditLogResponse) =>
      lastPage.meta.hasNextPage ? lastPage.meta.page + 1 : undefined,
    enabled: orgId !== null,
    staleTime: 60_000,
  });
}
