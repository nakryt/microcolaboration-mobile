import React from 'react';
import { renderHook, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// ─── API mock ────────────────────────────────────────────────────────────────
const mockGetIssued = jest.fn();
const mockGetRedeemable = jest.fn();
const mockIssueVoucher = jest.fn();
const mockRedeemVoucher = jest.fn();
const mockClaimVoucher = jest.fn();
const mockValidateVoucher = jest.fn();
const mockGetClaimPreview = jest.fn();

jest.mock('@/shared/api/vouchers', () => ({
  vouchersApi: {
    getIssued: (...args: unknown[]) => mockGetIssued(...args),
    getRedeemable: (...args: unknown[]) => mockGetRedeemable(...args),
    issueVoucher: (...args: unknown[]) => mockIssueVoucher(...args),
    redeemVoucher: (...args: unknown[]) => mockRedeemVoucher(...args),
    claimVoucher: (...args: unknown[]) => mockClaimVoucher(...args),
    validateVoucher: (...args: unknown[]) => mockValidateVoucher(...args),
    getClaimPreview: (...args: unknown[]) => mockGetClaimPreview(...args),
  },
}));

// ─── Hooks under test ────────────────────────────────────────────────────────
import { useIssuedVouchers } from '../queries/useIssuedVouchers';
import { useIssueVoucher } from '../queries/useIssueVoucher';
import { useValidateVoucher } from '../queries/useValidateVoucher';
import { useRedeemVoucher } from '../queries/useRedeemVoucher';
import { useClaimVoucher } from '../queries/useClaimVoucher';
import { useClaimPreview } from '../queries/useClaimPreview';
import { useRedeemableVouchers } from '../queries/useRedeemableVouchers';

// ─── Wrapper factory ─────────────────────────────────────────────────────────
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

// ─── Fixtures ────────────────────────────────────────────────────────────────
const VOUCHER_LIST = [{ id: 'v1', code: 'ABC123', status: 'ISSUED' }];
const ISSUE_PAYLOAD = { recipientEmail: 'user@example.com', amount: 50 };

// ─── Tests ───────────────────────────────────────────────────────────────────

beforeEach(() => jest.clearAllMocks());

describe('useIssuedVouchers', () => {
  it('fetches issued vouchers and returns data', async () => {
    mockGetIssued.mockResolvedValue(VOUCHER_LIST);
    const { result } = renderHook(() => useIssuedVouchers(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(VOUCHER_LIST);
    expect(mockGetIssued).toHaveBeenCalledWith(undefined);
  });

  it('is disabled when enabled option is false', async () => {
    const { result } = renderHook(
      () => useIssuedVouchers(undefined, { enabled: false }),
      { wrapper: createWrapper() },
    );

    // Give a tick for any potential async side-effects
    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockGetIssued).not.toHaveBeenCalled();
  });

  it('passes params to the API call', async () => {
    mockGetIssued.mockResolvedValue([]);
    const params = { page: 2, limit: 10 };
    const { result } = renderHook(() => useIssuedVouchers(params), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockGetIssued).toHaveBeenCalledWith(params);
  });
});

describe('useIssueVoucher', () => {
  it('calls vouchersApi.issueVoucher with the correct payload', async () => {
    mockIssueVoucher.mockResolvedValue({ id: 'v2' });
    const { result } = renderHook(() => useIssueVoucher(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync(ISSUE_PAYLOAD as never);
    });

    expect(mockIssueVoucher).toHaveBeenCalledWith(ISSUE_PAYLOAD);
  });

  it('invalidates vouchers queries on success', async () => {
    mockIssueVoucher.mockResolvedValue({ id: 'v2' });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useIssueVoucher(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync(ISSUE_PAYLOAD as never);
    });

    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['vouchers'] }),
    );
  });

  it('exposes error when the API call fails', async () => {
    const apiError = new Error('Issue failed');
    mockIssueVoucher.mockRejectedValue(apiError);
    const { result } = renderHook(() => useIssueVoucher(), { wrapper: createWrapper() });

    await act(async () => {
      try {
        await result.current.mutateAsync(ISSUE_PAYLOAD as never);
      } catch {}
    });

    expect(result.current.error).toBe(apiError);
    expect(result.current.isError).toBe(true);
  });
});

describe('useValidateVoucher', () => {
  it('does NOT query when code is an empty string', async () => {
    const { result } = renderHook(() => useValidateVoucher(''), { wrapper: createWrapper() });

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockValidateVoucher).not.toHaveBeenCalled();
  });

  it('does NOT query when code contains spaces (fails SAFE_CODE_REGEX)', async () => {
    const { result } = renderHook(() => useValidateVoucher('invalid code'), { wrapper: createWrapper() });

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockValidateVoucher).not.toHaveBeenCalled();
  });

  it('does NOT query when code exceeds 64 characters', async () => {
    const longCode = 'a'.repeat(65);
    const { result } = renderHook(() => useValidateVoucher(longCode), { wrapper: createWrapper() });

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockValidateVoucher).not.toHaveBeenCalled();
  });

  it('queries when code is a valid alphanumeric string', async () => {
    mockValidateVoucher.mockResolvedValue({ valid: true });
    const { result } = renderHook(() => useValidateVoucher('VALID123'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockValidateVoucher).toHaveBeenCalledWith('VALID123');
  });

  it('returns data from the API on a valid code', async () => {
    const validationResult = { valid: true, voucherId: 'v1', discount: 20 };
    mockValidateVoucher.mockResolvedValue(validationResult);
    const { result } = renderHook(() => useValidateVoucher('CODE_01-A'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(validationResult);
  });
});

describe('useRedeemVoucher', () => {
  it('calls vouchersApi.redeemVoucher with the voucher code', async () => {
    mockRedeemVoucher.mockResolvedValue({ redeemed: true });
    const { result } = renderHook(() => useRedeemVoucher(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync('REDEEM-CODE');
    });

    expect(mockRedeemVoucher).toHaveBeenCalledWith('REDEEM-CODE');
  });

  it('invalidates vouchers queries on success', async () => {
    mockRedeemVoucher.mockResolvedValue({ redeemed: true });
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useRedeemVoucher(), { wrapper });

    await act(async () => {
      await result.current.mutateAsync('REDEEM-CODE');
    });

    expect(invalidateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ queryKey: ['vouchers'] }),
    );
  });
});

describe('useClaimVoucher', () => {
  it('calls vouchersApi.claimVoucher with claimToken and customerName', async () => {
    mockClaimVoucher.mockResolvedValue({ claimed: true });
    const { result } = renderHook(() => useClaimVoucher(), { wrapper: createWrapper() });

    await act(async () => {
      await result.current.mutateAsync({ claimToken: 'token-abc', customerName: 'Jane Doe' });
    });

    expect(mockClaimVoucher).toHaveBeenCalledWith('token-abc', 'Jane Doe');
  });
});

describe('useClaimPreview', () => {
  it('does NOT query when claimToken is shorter than 8 characters', async () => {
    const { result } = renderHook(() => useClaimPreview('short'), { wrapper: createWrapper() });

    await new Promise((r) => setTimeout(r, 50));

    expect(result.current.fetchStatus).toBe('idle');
    expect(mockGetClaimPreview).not.toHaveBeenCalled();
  });

  it('queries when claimToken is valid (8+ chars, allowed characters)', async () => {
    mockGetClaimPreview.mockResolvedValue({ voucherCode: 'ABC123', discount: 15 });
    const validToken = 'validToken123';
    const { result } = renderHook(() => useClaimPreview(validToken), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockGetClaimPreview).toHaveBeenCalledWith(validToken);
  });

  it('returns data from the API for a valid claim token', async () => {
    const preview = { voucherCode: 'GIFT50', discount: 50, expiresAt: '2026-12-31' };
    mockGetClaimPreview.mockResolvedValue(preview);
    const { result } = renderHook(() => useClaimPreview('abcdefgh'), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(preview);
  });
});

describe('useRedeemableVouchers', () => {
  it('fetches redeemable vouchers and returns data', async () => {
    const redeemableList = [{ id: 'r1', code: 'REDEEM01', status: 'ACTIVE' }];
    mockGetRedeemable.mockResolvedValue(redeemableList);
    const { result } = renderHook(() => useRedeemableVouchers(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data).toEqual(redeemableList);
    expect(mockGetRedeemable).toHaveBeenCalledWith(undefined);
  });

  it('passes params to the API call', async () => {
    mockGetRedeemable.mockResolvedValue([]);
    const params = { page: 1, limit: 5 };
    const { result } = renderHook(() => useRedeemableVouchers(params), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(mockGetRedeemable).toHaveBeenCalledWith(params);
  });
});
