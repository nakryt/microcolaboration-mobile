import { matchesService } from '../services/matches.service';
import type { Match, MatchDetail } from '../types/match.types';

jest.mock('@/shared/api/client', () => ({
  apiCall: jest.fn(),
}));

import { apiCall } from '@/shared/api/client';

const mockApiCall = apiCall as jest.MockedFunction<typeof apiCall>;

const mockMatch: Match = {
  id: 'match-001',
  partnerId: 'partner-abc',
  partnerName: 'Флористика Сонях',
  partnerLogo: null,
  score: 87,
  matchedAt: '2026-03-01T10:00:00.000Z',
};

const mockMatchDetail: MatchDetail = {
  id: 'match-001',
  partner: {
    id: 'partner-abc',
    name: 'Флористика Сонях',
    logo: null,
    description: 'Квіткова майстерня',
    city: 'Київ',
    location: 'вул. Хрещатик, 1',
    instagramHandle: 'soniah_flowers',
    website: 'https://soniah.ua',
    category: 'Флористика',
    collabTypes: ['Знижка', 'Спільна акція'],
  },
  score: 87,
  matchReasons: ['Схожа аудиторія', 'Суміжна ніша'],
  matchedAt: '2026-03-01T10:00:00.000Z',
  chatRoomId: 'room-xyz',
};

describe('matchesService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getMatches', () => {
    it('returns matches array on success', async () => {
      mockApiCall.mockResolvedValueOnce({ ok: true, data: [mockMatch], status: 200 });

      const result = await matchesService.getMatches();

      expect(result).toEqual([mockMatch]);
      expect(mockApiCall).toHaveBeenCalledWith('/matches');
    });

    it('throws when API returns ok:false', async () => {
      mockApiCall.mockResolvedValueOnce({
        ok: false,
        error: 'Помилка сервера. Спробуйте пізніше',
        status: 500,
      });

      await expect(matchesService.getMatches()).rejects.toThrow(
        'Помилка сервера. Спробуйте пізніше',
      );
    });
  });

  describe('getMatchDetail', () => {
    it('returns match detail on success', async () => {
      mockApiCall.mockResolvedValueOnce({ ok: true, data: mockMatchDetail, status: 200 });

      const result = await matchesService.getMatchDetail('partner-abc');

      expect(result).toEqual(mockMatchDetail);
      expect(mockApiCall).toHaveBeenCalledWith('/matches/partner/partner-abc/detail');
    });

    it('throws when API returns ok:false', async () => {
      mockApiCall.mockResolvedValueOnce({
        ok: false,
        error: 'Ресурс не знайдено',
        status: 404,
      });

      await expect(matchesService.getMatchDetail('partner-abc')).rejects.toThrow(
        'Ресурс не знайдено',
      );
    });
  });

  describe('createCollaboration', () => {
    it('returns new collaboration id on success', async () => {
      mockApiCall.mockResolvedValueOnce({ ok: true, data: { id: 'collab-123' }, status: 201 });

      const result = await matchesService.createCollaboration({
        partnerId: 'partner-abc',
        templateId: 'tpl-001',
        title: 'Весняна знижка',
        startDate: '2026-04-01',
      });

      expect(result).toEqual({ id: 'collab-123' });
      expect(mockApiCall).toHaveBeenCalledWith('/collaborations', {
        method: 'POST',
        body: {
          partnerId: 'partner-abc',
          templateId: 'tpl-001',
          title: 'Весняна знижка',
          startDate: '2026-04-01',
        },
      });
    });

    it('throws when API returns ok:false', async () => {
      mockApiCall.mockResolvedValueOnce({
        ok: false,
        error: 'Перевірте правильність введених даних',
        status: 422,
      });

      await expect(
        matchesService.createCollaboration({
          partnerId: 'partner-abc',
          templateId: 'tpl-001',
          title: 'Test',
          startDate: '2026-04-01',
        }),
      ).rejects.toThrow('Перевірте правильність введених даних');
    });
  });
});
