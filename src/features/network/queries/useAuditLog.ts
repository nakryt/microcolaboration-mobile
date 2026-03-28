import { useQuery } from '@tanstack/react-query';
import { getAuditLog } from '@/api/audit';
import type { AuditLogResponse } from '@/api/audit';
import { useAuthStore } from '@/stores/useAuthStore';

export { type AuditLogResponse };

export const auditLogKeys = {
  all: ['audit-log'] as const,
  list: (orgId: string, page: number) => [...auditLogKeys.all, orgId, page] as const,
};

export function useAuditLog(page = 1) {
  const businessId = useAuthStore((s) => s.user?.businessId ?? null);

  return useQuery({
    queryKey: auditLogKeys.list(businessId ?? '', page),
    queryFn: () => getAuditLog(businessId!, page),
    enabled: businessId !== null,
    staleTime: 60_000,
  });
}
