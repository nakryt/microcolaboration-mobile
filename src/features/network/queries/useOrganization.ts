import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getOrganization,
  inviteMember,
  removeMember,
  updateMemberRole,
} from '@/api/organizations';
import type { InviteMemberInput, UpdateMemberInput } from '@/api/organizations';
import { useAuthStore } from '@/stores/useAuthStore';

export const organizationKeys = {
  all: ['organization'] as const,
  detail: (orgId: string) => [...organizationKeys.all, orgId] as const,
};

/** Fetches the user's primary organization. businessId is used as orgId fallback
 *  until the user's org membership is surfaced directly on the profile. */
export function useOrganization() {
  const businessId = useAuthStore((s) => s.user?.businessId ?? null);

  return useQuery({
    queryKey: organizationKeys.detail(businessId ?? ''),
    queryFn: () => getOrganization(businessId!),
    enabled: businessId !== null,
    staleTime: 60_000,
  });
}

export function useInviteMember(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: InviteMemberInput) => inviteMember(orgId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
    },
  });
}

export function useRemoveMember(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberId: string) => removeMember(orgId, memberId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
    },
  });
}

export function useUpdateMemberRole(orgId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ memberId, input }: { memberId: string; input: UpdateMemberInput }) =>
      updateMemberRole(orgId, memberId, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organizationKeys.detail(orgId) });
    },
  });
}
