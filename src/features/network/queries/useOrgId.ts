import { useOrganization } from './useOrganization';

/**
 * Returns the primary organization's ID from the org query.
 * This is the canonical way to resolve orgId across all network feature hooks —
 * avoids each hook independently reading businessId from the auth store and
 * conflating it with orgId semantics (CR-NT05).
 */
export function useOrgId(): string | null {
  const { data: org } = useOrganization();
  return org?.id ?? null;
}
