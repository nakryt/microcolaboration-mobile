import { discoverService } from '../services/discover.service';
import type { DiscoverCandidate, SwipeResult } from '../types/discover.types';

jest.mock('@/shared/api/client', () => ({
  apiCall: jest.fn(),
}));

import { apiCall } from '@/shared/api/client';

const mockApiCall = apiCall as jest.MockedFunction<typeof apiCall>;

const mockCandidates: DiscoverCandidate[] = [
  {
    id: 'biz-001',
    name: "Кав'ярня Арома",
    logo: null,
    category: { name: "Кав'ярня", icon: null, color: null },
    city: 'Київ',
    distanceKm: 5.2,
    matchScore: 82,
    matchReasons: ['Схожа аудиторія'],
    collabTypes: ['Знижка'],
  },
];

describe('discoverService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCandidates', () => {
    it('returns candidates and hasMore on success', async () => {
      const responseData = { candidates: mockCandidates, hasMore: true };
      mockApiCall.mockResolvedValueOnce({ ok: true, data: responseData, status: 200 });

      const result = await discoverService.getCandidates(1);

      expect(result).toEqual(responseData);
      expect(mockApiCall).toHaveBeenCalledWith('/businesses/discover', {
        query: { page: 1, limit: 20 },
      });
    });

    it('uses default page 1 when no argument provided', async () => {
      const responseData = { candidates: [], hasMore: false };
      mockApiCall.mockResolvedValueOnce({ ok: true, data: responseData, status: 200 });

      await discoverService.getCandidates();

      expect(mockApiCall).toHaveBeenCalledWith('/businesses/discover', {
        query: { page: 1, limit: 20 },
      });
    });

    it('throws when API returns ok:false', async () => {
      mockApiCall.mockResolvedValueOnce({
        ok: false,
        error: 'Помилка сервера. Спробуйте пізніше',
        status: 500,
      });

      await expect(discoverService.getCandidates()).rejects.toThrow(
        'Помилка сервера. Спробуйте пізніше',
      );
    });
  });

  describe('swipe', () => {
    it('returns matched:true result on mutual match', async () => {
      const swipeResult: SwipeResult = {
        matched: true,
        matchId: 'match-123',
        partnerName: "Kav'iarnia Aroma",
        partnerLogo: null,
        myLogo: null,
      };
      mockApiCall.mockResolvedValueOnce({ ok: true, data: swipeResult, status: 200 });

      const result = await discoverService.swipe({
        targetBusinessId: 'biz-001',
        direction: 'RIGHT',
      });

      expect(result).toEqual(swipeResult);
      expect(result.matched).toBe(true);
      expect(mockApiCall).toHaveBeenCalledWith('/matches/swipe', {
        method: 'POST',
        body: { targetBusinessId: 'biz-001', direction: 'RIGHT' },
      });
    });

    it('returns matched:false when no mutual match', async () => {
      const swipeResult: SwipeResult = { matched: false };
      mockApiCall.mockResolvedValueOnce({ ok: true, data: swipeResult, status: 200 });

      const result = await discoverService.swipe({
        targetBusinessId: 'biz-001',
        direction: 'LEFT',
      });

      expect(result.matched).toBe(false);
    });

    it('throws when API returns ok:false', async () => {
      mockApiCall.mockResolvedValueOnce({
        ok: false,
        error: 'Ресурс не знайдено',
        status: 404,
      });

      await expect(
        discoverService.swipe({ targetBusinessId: 'biz-001', direction: 'RIGHT' }),
      ).rejects.toThrow('Ресурс не знайдено');
    });
  });
});
