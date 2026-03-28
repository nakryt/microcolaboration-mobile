export type OrgMemberRole = 'owner' | 'admin' | 'member';
export type OrgMemberStatus = 'pending' | 'active' | 'removed';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  logo: string | null;
  maxLocations: number;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationMember {
  id: string;
  userId: string | null;
  userName: string | null;
  userEmail: string | null;
  role: OrgMemberRole;
  businessId: string | null;
  businessName: string | null;
  joinedAt: string | null;
}

export interface OrganizationBusiness {
  id: string;
  name: string;
  city: string | null;
  isActive: boolean;
}

export interface OrganizationDetail extends Organization {
  subscriptionStatus: string;
  cancelAtPeriodEnd: boolean;
  currentPeriodEnd: string | null;
  members: OrganizationMember[];
  businesses: OrganizationBusiness[];
}

export interface InviteResult {
  id: string;
  inviteEmail: string;
  role: OrgMemberRole;
  status: OrgMemberStatus;
  inviteExpiresAt: string;
}

export interface InviteMemberInput {
  email: string;
  role: 'admin' | 'member';
  businessId?: string;
}

export interface UpdateMemberInput {
  role?: 'admin' | 'member';
  businessId?: string | null;
}
