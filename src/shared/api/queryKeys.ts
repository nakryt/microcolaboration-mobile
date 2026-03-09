export const queryKeys = {
  auth: {
    profile: () => ['auth', 'profile'] as const,
  },

  business: {
    all: () => ['business'] as const,
    myProfile: () => ['business', 'me'] as const,
    byId: (id: string) => ['business', 'detail', id] as const,
    categories: () => ['business', 'categories'] as const,
    audienceTypes: () => ['business', 'audienceTypes'] as const,
    resourceTypes: () => ['business', 'resourceTypes'] as const,
    placesSearch: (query: string) => ['business', 'places-search', query] as const,
  },

  discover: {
    all: () => ['discover'] as const,
    candidates: () => ['discover', 'candidates'] as const,
  },

  matches: {
    all: () => ['matches'] as const,
    list: () => ['matches', 'list'] as const,
    detail: (partnerId: string) => ['matches', 'detail', partnerId] as const,
    collabTemplates: () => ['matches', 'collabTemplates'] as const,
  },

  chat: {
    all: () => ['chat'] as const,
    rooms: () => ['chat', 'rooms'] as const,
    messages: (roomId: string) => ['chat', 'messages', roomId] as const,
  },

  collaborations: {
    all: () => ['collaborations'] as const,
    list: (params?: { status?: string }) => ['collaborations', 'list', params] as const,
    detail: (id: string) => ['collaborations', 'detail', id] as const,
    qrSvg: (collabId: string, businessId: string) =>
      ['collaborations', 'qr-svg', collabId, businessId] as const,
  },

  vouchers: {
    all: () => ['vouchers'] as const,
    list: (params?: { status?: string; collaborationId?: string }) =>
      ['vouchers', 'list', params] as const,
    issued: (params?: { collaborationId?: string; status?: string; page?: number; limit?: number }) =>
      ['vouchers', 'issued', params] as const,
    redeemable: (params?: { collaborationId?: string; status?: string; page?: number; limit?: number }) =>
      ['vouchers', 'redeemable', params] as const,
    detail: (id: string) => ['vouchers', 'detail', id] as const,
    stats: (collaborationId: string) => ['vouchers', 'stats', collaborationId] as const,
    claimPreview: (claimToken: string) => ['vouchers', 'claimPreview', claimToken] as const,
    validate: (code: string) => ['vouchers', 'validate', code] as const,
  },

  analytics: {
    all: () => ['analytics'] as const,
    dashboard: (days: 30 | 90) => ['analytics', 'dashboard', days] as const,
  },

  notifications: {
    all: () => ['notifications'] as const,
    list: (params?: { unreadOnly?: boolean }) => ['notifications', 'list', params] as const,
  },

  dashboard: {
    summary: () => ['dashboard', 'summary'] as const,
  },

  qr: {
    landing: (code: string) => ['qr', 'landing', code] as const,
    scanResult: (code: string) => ['qr', 'scanResult', code] as const,
  },

} as const;
