export interface Match {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerLogo: string | null;
  score: number;
  matchedAt: string;
}

export interface MatchPartner {
  id: string;
  name: string;
  logo: string | null;
  description: string | null;
  city: string;
  location: string | null;
  instagramHandle: string | null;
  website: string | null;
  category: string;
  collabTypes: string[];
}

export interface MatchDetail {
  id: string;
  partner: MatchPartner;
  score: number;
  matchReasons: string[];
  matchedAt: string;
  chatRoomId: string | null;
}

export interface CollabTemplate {
  id: string;
  name: string;
  type: string;
}

export interface CreateCollaborationPayload {
  partnerId: string;
  templateId: string;
  title: string;
  startDate: string;
  endDate?: string;
}
