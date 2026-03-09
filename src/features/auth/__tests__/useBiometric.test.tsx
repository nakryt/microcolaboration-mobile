import { renderHook, act } from '@testing-library/react-native';
import { useBiometric } from '../hooks/useBiometric';

jest.mock('@/shared/lib/storage', () => ({
  getMMKV: () => ({
    getBoolean: jest.fn().mockReturnValue(false),
    set: jest.fn(),
  }),
}));

const mockHasHardware = jest.fn().mockResolvedValue(true);
const mockIsEnrolled = jest.fn().mockResolvedValue(true);
const mockAuthenticate = jest.fn().mockResolvedValue({ success: true });

jest.mock(
  'expo-local-authentication',
  () => ({
    hasHardwareAsync: () => mockHasHardware(),
    isEnrolledAsync: () => mockIsEnrolled(),
    authenticateAsync: () => mockAuthenticate(),
  }),
  { virtual: true },
);

describe('useBiometric', () => {
  beforeEach(() => jest.clearAllMocks());

  it('detects biometric availability', async () => {
    const { result } = renderHook(() => useBiometric());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(result.current.isAvailable).toBe(true);
  });

  it('returns false for isAvailable when hardware missing', async () => {
    mockHasHardware.mockResolvedValueOnce(false);
    const { result } = renderHook(() => useBiometric());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(result.current.isAvailable).toBe(false);
  });

  it('authenticate returns true on success', async () => {
    const { result } = renderHook(() => useBiometric());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
    let authResult: boolean | undefined;
    await act(async () => {
      authResult = await result.current.authenticate();
    });
    expect(authResult).toBe(true);
  });

  it('authenticate returns false on failure', async () => {
    mockAuthenticate.mockResolvedValueOnce({ success: false });
    const { result } = renderHook(() => useBiometric());
    let authResult: boolean | undefined;
    await act(async () => {
      authResult = await result.current.authenticate();
    });
    expect(authResult).toBe(false);
  });

  it('toggleBiometric updates isEnabled state', async () => {
    const { result } = renderHook(() => useBiometric());
    act(() => {
      result.current.toggleBiometric(true);
    });
    expect(result.current.isEnabled).toBe(true);
  });
});
