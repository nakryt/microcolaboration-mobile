import { analyticsApi } from '@/shared/api/analytics';

jest.mock('@/shared/api/client', () => ({
  apiCallUnwrap: jest.fn(),
}));

import { apiCallUnwrap } from '@/shared/api/client';

const mockApiCallUnwrap = apiCallUnwrap as jest.MockedFunction<typeof apiCallUnwrap>;

describe('analyticsApi', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getDashboardStats', () => {
    it('calls /analytics with days=30 by default', async () => {
      const mockData = { totalCollaborations: 5 };
      mockApiCallUnwrap.mockResolvedValueOnce(mockData);

      const result = await analyticsApi.getDashboardStats();

      expect(mockApiCallUnwrap).toHaveBeenCalledWith('/analytics', {
        query: { days: 30 },
      });
      expect(result).toEqual(mockData);
    });

    it('passes days=90 when specified', async () => {
      mockApiCallUnwrap.mockResolvedValueOnce({});

      await analyticsApi.getDashboardStats(90);

      expect(mockApiCallUnwrap).toHaveBeenCalledWith('/analytics', {
        query: { days: 90 },
      });
    });

    it('rejects invalid period values', async () => {
      // @ts-expect-error — testing runtime guard with invalid value
      await expect(analyticsApi.getDashboardStats(7)).rejects.toThrow(
        'Invalid analytics period: 7',
      );
      expect(mockApiCallUnwrap).not.toHaveBeenCalled();
    });

    it('rejects negative period values', async () => {
      // @ts-expect-error — testing runtime guard with invalid value
      await expect(analyticsApi.getDashboardStats(-1)).rejects.toThrow(
        'Invalid analytics period: -1',
      );
    });

    it('rejects zero as period', async () => {
      // @ts-expect-error — testing runtime guard with invalid value
      await expect(analyticsApi.getDashboardStats(0)).rejects.toThrow(
        'Invalid analytics period: 0',
      );
    });
  });
});
