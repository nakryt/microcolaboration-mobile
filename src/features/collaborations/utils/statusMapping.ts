import type { StatusType } from '@/components/ui/StatusBadge';
import type { CollaborationStatus } from '@/shared/api/collaborations';

const STATUS_TYPE_MAP: Record<CollaborationStatus, StatusType> = {
  proposed: 'pending',
  active: 'active',
  completed: 'completed',
  cancelled: 'cancelled',
  rejected: 'cancelled',
  paused: 'expired',
};

/** Maps backend CollaborationStatus to StatusBadge's StatusType */
export function toStatusType(status: CollaborationStatus): StatusType {
  return STATUS_TYPE_MAP[status] ?? 'pending';
}

const STATUS_I18N_MAP: Record<CollaborationStatus, string> = {
  proposed: 'collaborations.status.proposed',
  active: 'collaborations.status.active',
  completed: 'collaborations.status.completed',
  cancelled: 'collaborations.status.cancelled',
  paused: 'collaborations.status.paused',
  rejected: 'collaborations.status.rejected',
};

/** Returns the i18n key for a given collaboration status */
export function getStatusI18nKey(status: CollaborationStatus): string {
  return STATUS_I18N_MAP[status] ?? 'collaborations.status.proposed';
}
