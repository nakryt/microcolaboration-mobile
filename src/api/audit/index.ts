import { apiCallUnwrap } from '@/shared/api/client';
import type { AuditLogResponse } from './types';

export type { AuditLogEntry, AuditLogResponse } from './types';

export async function getAuditLog(
  orgId: string,
  page = 1,
  limit = 50,
): Promise<AuditLogResponse> {
  return apiCallUnwrap<AuditLogResponse>(`/organizations/${encodeURIComponent(orgId)}/audit-log`, {
    query: { page, limit },
  });
}
