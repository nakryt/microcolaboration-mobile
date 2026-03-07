import { dashboardService } from '../services/dashboard.service';
import type { DashboardSummary } from '../types/dashboard.types';

jest.mock('@/shared/api/client', () => ({
  apiCall: jest.fn(),
}));

import { apiCall } from '@/shared/api/client';

const mockApiCall = apiCall as jest.MockedFunction<typeof apiCall>;

const mockSummary: DashboardSummary = {
  stats: {
    activeCollaborations: 3,
    partners: 12,
    incomingReferrals: 5,
    conversions: 2,
  },
  recentMatches: [
    {
      id: 'match-1',
      partnerId: 'partner-1',
      partnerName: "Кав'ярня Арома",
      partnerLogo: null,
      score: 87,
      matchedAt: '2026-03-01T10:00:00.000Z',
    },
  ],
  activeCollaborations: [
    {
      id: 'collab-1',
      partnerName: 'Флористика Сонях',
      partnerLogo: null,
      type: 'discount',
      status: 'active',
      startDate: '2026-02-01T00:00:00.000Z',
      endDate: null,
      discountPercent: 15,
    },
  ],
};

describe('dashboardService.getDashboardSummary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns DashboardSummary on success', async () => {
    mockApiCall.mockResolvedValueOnce({ ok: true, data: mockSummary, status: 200 });

    const result = await dashboardService.getDashboardSummary();

    expect(result).toEqual(mockSummary);
    expect(mockApiCall).toHaveBeenCalledWith('/analytics/dashboard-summary');
  });

  it('throws an error when the API call fails', async () => {
    mockApiCall.mockResolvedValueOnce({
      ok: false,
      error: 'Помилка сервера. Спробуйте пізніше',
      status: 500,
    });

    await expect(dashboardService.getDashboardSummary()).rejects.toThrow(
      'Помилка сервера. Спробуйте пізніше',
    );
  });
});
