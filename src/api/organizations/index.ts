import { apiCallUnwrap } from '@/shared/api/client';
import type {
  InviteMemberInput,
  InviteResult,
  OrganizationDetail,
  OrganizationMember,
  UpdateMemberInput,
} from './types';

export type {
  InviteMemberInput,
  InviteResult,
  OrgMemberRole,
  OrgMemberStatus,
  Organization,
  OrganizationBusiness,
  OrganizationDetail,
  OrganizationMember,
  UpdateMemberInput,
} from './types';

export async function getOrganization(orgId: string): Promise<OrganizationDetail> {
  return apiCallUnwrap<OrganizationDetail>(`/organizations/${encodeURIComponent(orgId)}`);
}

export async function inviteMember(
  orgId: string,
  input: InviteMemberInput,
): Promise<InviteResult> {
  return apiCallUnwrap<InviteResult>(`/organizations/${encodeURIComponent(orgId)}/members/invite`, {
    method: 'POST',
    body: input,
  });
}

export async function removeMember(orgId: string, memberId: string): Promise<void> {
  return apiCallUnwrap<void>(
    `/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(memberId)}`,
    { method: 'DELETE' },
  );
}

export async function updateMemberRole(
  orgId: string,
  memberId: string,
  input: UpdateMemberInput,
): Promise<OrganizationMember> {
  return apiCallUnwrap<OrganizationMember>(
    `/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(memberId)}`,
    { method: 'PATCH', body: input },
  );
}
