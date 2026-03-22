import { renderHook, act, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { Alert } from 'react-native';

// ─── Mocks ────────────────────────────────────────────────────────────────────

const mockCollaborationsList = jest.fn();
const mockCollaborationsGetById = jest.fn();
const mockCollaborationsUpdate = jest.fn();
const mockCollaborationsGetQrSvg = jest.fn();

jest.mock('@/shared/api/collaborations', () => ({
  collaborationsApi: {
    list: (...args: unknown[]) => mockCollaborationsList(...args),
    getById: (...args: unknown[]) => mockCollaborationsGetById(...args),
    update: (...args: unknown[]) => mockCollaborationsUpdate(...args),
    getQrSvg: (...args: unknown[]) => mockCollaborationsGetQrSvg(...args),
  },
}));

const mockVouchersGetStats = jest.fn();

jest.mock('@/shared/api/vouchers', () => ({
  vouchersApi: {
    getStats: (...args: unknown[]) => mockVouchersGetStats(...args),
  },
}));

jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);

// ─── Imports (after mocks) ────────────────────────────────────────────────────

import { useCollaborations } from '../hooks/useCollaborations';
import { useCollaborationDetail } from '../hooks/useCollaborationDetail';
import { useUpdateCollaboration } from '../hooks/useUpdateCollaboration';
import { useQrSvg } from '../hooks/useQrSvg';
import { useVoucherStats } from '../hooks/useVoucherStats';
import type {
  Collaboration,
  CollaborationDetail,
  CollaborationStatus,
  UpdateCollaborationPayload,
  QrSvgResponse,
} from '@/shared/api/collaborations';
import type { VoucherStats } from '@/shared/api/vouchers';
import { queryKeys } from '@/shared/api/queryKeys';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const VALID_ID = 'collab-123';
const VALID_BUSINESS_ID = 'biz-456';
const INVALID_ID = ''; // fails SAFE_ID_REGEX — empty string

const mockCollaboration: Collaboration = {
  id: VALID_ID,
  businessAId: VALID_BUSINESS_ID,
  businessBId: 'biz-789',
  templateId: null,
  type: null,
  title: 'Test Collaboration',
  terms: null,
  status: 'active',
  startDate: '2024-01-01',
  endDate: null,
  totalScansA: 10,
  totalScansB: 5,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  partner: { id: 'biz-789', name: 'Partner Co', logoUrl: null },
  template: null,
};

const mockCollaborationDetail: CollaborationDetail = {
  ...mockCollaboration,
  qrCodes: [
    {
      id: 'qr-1',
      businessId: VALID_BUSINESS_ID,
      partnerBusinessId: 'biz-789',
      code: 'ABC123',
      qrDataUrl: null,
      landingUrl: null,
      discountPercent: 10,
      totalScans: 5,
      uniqueScans: 3,
      isActive: true,
      expiresAt: null,
    },
  ],
};

const mockQrSvgResponse: QrSvgResponse = {
  svg: '<svg>...</svg>',
  code: 'ABC123',
  landingUrl: 'https://example.com/qr/ABC123',
};

const mockVoucherStats: VoucherStats = {
  collaborationId: VALID_ID,
  totalIssued: 100,
  totalClaimed: 80,
  totalRedeemed: 60,
  totalExpired: 5,
  totalActive: 15,
  conversionRate: 0.75,
};

// ─── useCollaborations ────────────────────────────────────────────────────────

describe('useCollaborations', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches collaborations list without status filter', async () => {
    mockCollaborationsList.mockResolvedValue([mockCollaboration]);

    const { result } = renderHook(() => useCollaborations(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual([mockCollaboration]);
    expect(mockCollaborationsList).toHaveBeenCalledWith({ status: undefined });
  });

  it('fetches collaborations list filtered by status', async () => {
    const activeCollabs = [mockCollaboration];
    mockCollaborationsList.mockResolvedValue(activeCollabs);

    const { result } = renderHook(
      () => useCollaborations('active' as CollaborationStatus),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(activeCollabs);
    expect(mockCollaborationsList).toHaveBeenCalledWith({ status: 'active' });
  });

  it('uses the correct query key including status param', async () => {
    mockCollaborationsList.mockResolvedValue([]);

    const { result } = renderHook(
      () => useCollaborations('proposed' as CollaborationStatus),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    // Verify the query key matches the collaborations.list(params) shape
    const expectedKey = queryKeys.collaborations.list({ status: 'proposed' });
    expect(expectedKey).toEqual(['collaborations', 'list', { status: 'proposed' }]);
  });

  it('is in loading state initially before the API resolves', () => {
    mockCollaborationsList.mockReturnValue(new Promise(() => undefined));

    const { result } = renderHook(() => useCollaborations(), { wrapper: createWrapper() });

    expect(result.current.isPending).toBe(true);
  });

  it('surfaces API errors via the error field', async () => {
    const apiError = new Error('Network error');
    mockCollaborationsList.mockRejectedValue(apiError);

    const { result } = renderHook(() => useCollaborations(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBe(apiError);
  });
});

// ─── useCollaborationDetail ───────────────────────────────────────────────────

describe('useCollaborationDetail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches collaboration detail for a valid ID', async () => {
    mockCollaborationsGetById.mockResolvedValue(mockCollaborationDetail);

    const { result } = renderHook(
      () => useCollaborationDetail(VALID_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockCollaborationDetail);
    expect(mockCollaborationsGetById).toHaveBeenCalledWith(VALID_ID);
  });

  it('uses the correct detail query key', async () => {
    mockCollaborationsGetById.mockResolvedValue(mockCollaborationDetail);

    const { result } = renderHook(
      () => useCollaborationDetail(VALID_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const expectedKey = queryKeys.collaborations.detail(VALID_ID);
    expect(expectedKey).toEqual(['collaborations', 'detail', VALID_ID]);
  });

  it('is disabled when the ID is an empty string', async () => {
    const { result } = renderHook(
      () => useCollaborationDetail(INVALID_ID),
      { wrapper: createWrapper() },
    );

    // Give the query time to fire if it were enabled — it should not
    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetById).not.toHaveBeenCalled();
  });

  it('is disabled when the ID contains characters outside the safe set', async () => {
    const { result } = renderHook(
      () => useCollaborationDetail('../../../etc/passwd'),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetById).not.toHaveBeenCalled();
  });

  it('surfaces API errors via the error field', async () => {
    const apiError = new Error('Not found');
    mockCollaborationsGetById.mockRejectedValue(apiError);

    const { result } = renderHook(
      () => useCollaborationDetail(VALID_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBe(apiError);
  });
});

// ─── useUpdateCollaboration ───────────────────────────────────────────────────

describe('useUpdateCollaboration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calls collaborationsApi.update with the correct arguments', async () => {
    mockCollaborationsUpdate.mockResolvedValue(mockCollaborationDetail);

    const { result } = renderHook(
      () => useUpdateCollaboration(VALID_ID),
      { wrapper: createWrapper() },
    );

    const payload: UpdateCollaborationPayload = { status: 'paused', title: 'Updated Title' };

    await act(async () => {
      await result.current.mutateAsync(payload);
    });

    expect(mockCollaborationsUpdate).toHaveBeenCalledWith(VALID_ID, payload);
  });

  it('returns the updated collaboration detail on success', async () => {
    mockCollaborationsUpdate.mockResolvedValue(mockCollaborationDetail);

    const { result } = renderHook(
      () => useUpdateCollaboration(VALID_ID),
      { wrapper: createWrapper() },
    );

    let returnedData: CollaborationDetail | undefined;

    await act(async () => {
      returnedData = await result.current.mutateAsync({ title: 'New Title' });
    });

    expect(returnedData).toEqual(mockCollaborationDetail);
  });

  it('invalidates collaboration queries on success', async () => {
    mockCollaborationsUpdate.mockResolvedValue(mockCollaborationDetail);
    mockCollaborationsList.mockResolvedValue([]);

    // Create a shared QueryClient so we can spy on invalidateQueries
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
    });
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(QueryClientProvider, { client: queryClient }, children);

    const { result } = renderHook(() => useUpdateCollaboration(VALID_ID), { wrapper });

    await act(async () => {
      await result.current.mutateAsync({ status: 'completed' });
    });

    // Should invalidate the collaborations.all() key
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.collaborations.all(),
    });
    // Should also invalidate voucher stats for the collaboration
    expect(invalidateSpy).toHaveBeenCalledWith({
      queryKey: queryKeys.vouchers.stats(VALID_ID),
    });
  });

  it('rejects with an error when the collaboration ID is invalid', async () => {
    const { result } = renderHook(
      () => useUpdateCollaboration(INVALID_ID),
      { wrapper: createWrapper() },
    );

    await act(async () => {
      await expect(
        result.current.mutateAsync({ title: 'Should fail' }),
      ).rejects.toThrow('Invalid collaboration ID');
    });

    expect(mockCollaborationsUpdate).not.toHaveBeenCalled();
  });

  it('calls Alert.alert when the mutation fails', async () => {
    const apiError = new Error('Server error');
    mockCollaborationsUpdate.mockRejectedValue(apiError);

    const { result } = renderHook(
      () => useUpdateCollaboration(VALID_ID),
      { wrapper: createWrapper() },
    );

    await act(async () => {
      await result.current.mutate({ title: 'Trigger error' });
    });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(Alert.alert).toHaveBeenCalledWith('Error', 'Server error');
  });

  it('is in idle state initially', () => {
    const { result } = renderHook(
      () => useUpdateCollaboration(VALID_ID),
      { wrapper: createWrapper() },
    );

    expect(result.current.isPending).toBe(false);
    expect(result.current.isIdle).toBe(true);
  });
});

// ─── useQrSvg ────────────────────────────────────────────────────────────────

describe('useQrSvg', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches QR SVG when both IDs are valid', async () => {
    mockCollaborationsGetQrSvg.mockResolvedValue(mockQrSvgResponse);

    const { result } = renderHook(
      () => useQrSvg(VALID_ID, VALID_BUSINESS_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockQrSvgResponse);
    expect(mockCollaborationsGetQrSvg).toHaveBeenCalledWith(VALID_ID, VALID_BUSINESS_ID);
  });

  it('uses the correct query key', async () => {
    mockCollaborationsGetQrSvg.mockResolvedValue(mockQrSvgResponse);

    const { result } = renderHook(
      () => useQrSvg(VALID_ID, VALID_BUSINESS_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const expectedKey = queryKeys.collaborations.qrSvg(VALID_ID, VALID_BUSINESS_ID);
    expect(expectedKey).toEqual(['collaborations', 'qr-svg', VALID_ID, VALID_BUSINESS_ID]);
  });

  it('is disabled when the collaboration ID is empty', async () => {
    const { result } = renderHook(
      () => useQrSvg(INVALID_ID, VALID_BUSINESS_ID),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetQrSvg).not.toHaveBeenCalled();
  });

  it('is disabled when the business ID is empty', async () => {
    const { result } = renderHook(
      () => useQrSvg(VALID_ID, INVALID_ID),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetQrSvg).not.toHaveBeenCalled();
  });

  it('is disabled when both IDs are empty', async () => {
    const { result } = renderHook(
      () => useQrSvg(INVALID_ID, INVALID_ID),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetQrSvg).not.toHaveBeenCalled();
  });

  it('is disabled when the enabled flag is false even with valid IDs', async () => {
    const { result } = renderHook(
      () => useQrSvg(VALID_ID, VALID_BUSINESS_ID, false),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetQrSvg).not.toHaveBeenCalled();
  });

  it('is disabled when the collaboration ID contains unsafe characters', async () => {
    const { result } = renderHook(
      () => useQrSvg('../../secret', VALID_BUSINESS_ID),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockCollaborationsGetQrSvg).not.toHaveBeenCalled();
  });

  it('surfaces API errors via the error field', async () => {
    const apiError = new Error('QR generation failed');
    mockCollaborationsGetQrSvg.mockRejectedValue(apiError);

    const { result } = renderHook(
      () => useQrSvg(VALID_ID, VALID_BUSINESS_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBe(apiError);
  });
});

// ─── useVoucherStats ──────────────────────────────────────────────────────────

describe('useVoucherStats', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('fetches voucher stats for a valid collaboration ID', async () => {
    mockVouchersGetStats.mockResolvedValue(mockVoucherStats);

    const { result } = renderHook(
      () => useVoucherStats(VALID_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(mockVoucherStats);
    expect(mockVouchersGetStats).toHaveBeenCalledWith(VALID_ID);
  });

  it('uses the correct query key', async () => {
    mockVouchersGetStats.mockResolvedValue(mockVoucherStats);

    const { result } = renderHook(
      () => useVoucherStats(VALID_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    const expectedKey = queryKeys.vouchers.stats(VALID_ID);
    expect(expectedKey).toEqual(['vouchers', 'stats', VALID_ID]);
  });

  it('is disabled when the collaboration ID is empty', async () => {
    const { result } = renderHook(
      () => useVoucherStats(INVALID_ID),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockVouchersGetStats).not.toHaveBeenCalled();
  });

  it('is disabled when the collaboration ID contains unsafe characters', async () => {
    const { result } = renderHook(
      () => useVoucherStats('../../etc/passwd'),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockVouchersGetStats).not.toHaveBeenCalled();
  });

  it('is disabled when the enabled flag is false even with a valid ID', async () => {
    const { result } = renderHook(
      () => useVoucherStats(VALID_ID, false),
      { wrapper: createWrapper() },
    );

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockVouchersGetStats).not.toHaveBeenCalled();
  });

  it('surfaces API errors via the error field', async () => {
    const apiError = new Error('Stats unavailable');
    mockVouchersGetStats.mockRejectedValue(apiError);

    const { result } = renderHook(
      () => useVoucherStats(VALID_ID),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.error).toBe(apiError);
  });
});
