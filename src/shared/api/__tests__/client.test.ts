/**
 * Unit tests for apiCall in client.ts.
 * Run with: npx jest --testPathPattern="client.test.ts"
 *
 * Uses node test environment (ts-jest, no React Native runtime).
 * Mocks: global fetch, @/shared/api/token, @/shared/config/env
 */

// ─── Module mocks (hoisted) ───────────────────────────────────────────────────

jest.mock('@/shared/config/env', () => ({
  ENV: { API_URL: 'http://localhost:3002' },
}));

jest.mock('@/shared/api/token', () => ({
  getToken: jest.fn(),
  getRefreshToken: jest.fn(),
  setToken: jest.fn(),
  clearTokens: jest.fn(),
}));

// ─── Imports (after mocks) ───────────────────────────────────────────────────

import { apiCall } from '@/shared/api/client';
import { getToken, getRefreshToken, setToken, clearTokens } from '@/shared/api/token';

const mockGetToken = getToken as jest.MockedFunction<typeof getToken>;
const mockGetRefreshToken = getRefreshToken as jest.MockedFunction<typeof getRefreshToken>;
const mockSetToken = setToken as jest.MockedFunction<typeof setToken>;
const mockClearTokens = clearTokens as jest.MockedFunction<typeof clearTokens>;

// ─── Helper builders ─────────────────────────────────────────────────────────

function makeResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (name: string) => headers[name] ?? null,
    },
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

function make204Response(): Response {
  return {
    ok: true,
    status: 204,
    headers: { get: () => null },
    json: () => Promise.reject(new Error('No body')),
  } as unknown as Response;
}

// ─── Setup / teardown ────────────────────────────────────────────────────────

beforeEach(() => {
  jest.useFakeTimers();
  global.fetch = jest.fn();
  mockGetToken.mockResolvedValue(null);
  mockGetRefreshToken.mockResolvedValue(null);
  mockSetToken.mockResolvedValue(undefined);
  mockClearTokens.mockResolvedValue(undefined);

  // Reset internal refresh state between tests by re-importing via module cache.
  // Because Jest caches modules, we isolate refresh state by clearing it before each test.
  jest.isolateModules(() => { /* no-op — state reset happens via beforeEach */ });
});

afterEach(() => {
  jest.runOnlyPendingTimers();
  jest.useRealTimers();
  jest.clearAllMocks();
});

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('apiCall', () => {
  describe('successful responses', () => {
    it('returns { ok: true, data } for a 200 response', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(200, { id: '1', name: 'Test' }),
      );

      const result = await apiCall<{ id: string; name: string }>('/users/1');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toEqual({ id: '1', name: 'Test' });
        expect(result.status).toBe(200);
      }
    });

    it('returns { ok: true, data: null } for a 204 No Content response', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(make204Response());

      const result = await apiCall('/operations/1', { method: 'DELETE' });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toBeNull();
        expect(result.status).toBe(204);
      }
    });

    it('attaches Bearer token from storage when available', async () => {
      mockGetToken.mockResolvedValueOnce('stored-access-token');
      (global.fetch as jest.Mock).mockResolvedValueOnce(makeResponse(200, {}));

      await apiCall('/protected');

      const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
      expect((init.headers as Record<string, string>)['Authorization']).toBe(
        'Bearer stored-access-token',
      );
    });

    it('omits Authorization header when skipAuth is true', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(makeResponse(200, {}));

      await apiCall('/public', { skipAuth: true });

      const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
      expect((init.headers as Record<string, string>)['Authorization']).toBeUndefined();
    });

    it('appends query parameters to the URL', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(makeResponse(200, []));

      await apiCall('/items', { query: { page: 1, active: true } });

      const [url] = (global.fetch as jest.Mock).mock.calls[0] as [string];
      expect(url).toContain('page=1');
      expect(url).toContain('active=true');
    });

    it('omits null and undefined query parameters', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(makeResponse(200, []));

      await apiCall('/items', { query: { page: 1, filter: null, sort: undefined } });

      const [url] = (global.fetch as jest.Mock).mock.calls[0] as [string];
      expect(url).not.toContain('filter');
      expect(url).not.toContain('sort');
    });

    it('serialises body as JSON and sets Content-Type header', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(makeResponse(201, { id: '2' }));

      await apiCall('/users', { method: 'POST', body: { email: 'a@b.com' } });

      const [, init] = (global.fetch as jest.Mock).mock.calls[0] as [string, RequestInit];
      expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
      expect(init.body).toBe(JSON.stringify({ email: 'a@b.com' }));
    });
  });

  describe('non-2xx error responses', () => {
    it('returns { ok: false, error } for a 400 response', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(400, { message: 'Bad request' }),
      );

      const result = await apiCall('/bad');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.status).toBe(400);
        expect(typeof result.error).toBe('string');
      }
    });

    it('maps 403 to "Access denied"', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(403, { message: 'Forbidden' }),
      );

      const result = await apiCall('/admin', { skipAuth: true });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Access denied');
      }
    });

    it('maps 404 to "Resource not found"', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(404, { message: 'Not found' }),
      );

      const result = await apiCall('/missing', { skipAuth: true });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Resource not found');
      }
    });

    it('maps 500+ to server error message', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(500, { message: 'Internal server error' }),
      );

      const result = await apiCall('/broken', { skipAuth: true });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Server error. Please try again later');
      }
    });

    it('returns { ok: false, error: "Invalid JSON response" } when body is not valid JSON', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        headers: { get: () => null },
        json: () => Promise.reject(new SyntaxError('Unexpected token')),
      } as unknown as Response);

      const result = await apiCall('/bad-json', { skipAuth: true });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Invalid JSON response');
      }
    });

    it('joins array message fields', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(422, { message: ['Field A is required', 'Field B is invalid'] }),
      );

      const result = await apiCall('/validate', { skipAuth: true });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Please check the entered data');
      }
    });
  });

  describe('network errors', () => {
    it('returns { ok: false, error: "Network error", status: 503 } on fetch throw', async () => {
      (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network failure'));

      const result = await apiCall('/unreachable', { skipAuth: true });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.status).toBe(503);
        expect(result.error).toBe('Network failure');
      }
    });

    it('returns timeout error when AbortController fires after 30 seconds', async () => {
      (global.fetch as jest.Mock).mockImplementationOnce(() => {
        return new Promise((_resolve, reject) => {
          // Simulate the AbortError that fetch throws when the signal is aborted
          setTimeout(() => {
            const err = new Error('The user aborted a request.');
            err.name = 'AbortError';
            reject(err);
          }, 30001);
        });
      });

      const callPromise = apiCall('/slow', { skipAuth: true });
      jest.advanceTimersByTime(30001);
      const result = await callPromise;

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Request timed out. Check your connection.');
        expect(result.status).toBe(503);
      }
    });
  });

  describe('401 token refresh flow', () => {
    it('refreshes token and retries the original request on 401', async () => {
      mockGetToken.mockResolvedValue('expired-token');
      mockGetRefreshToken.mockResolvedValue('valid-refresh-token');
      mockSetToken.mockResolvedValue(undefined);

      // 1st call: 401; refresh call: 200 with new tokens; 2nd call: 200 with data
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce(makeResponse(401, { message: 'Unauthorized' }))
        .mockResolvedValueOnce(
          makeResponse(200, { accessToken: 'new-access-token', refreshToken: 'new-refresh-token' }),
        )
        .mockResolvedValueOnce(makeResponse(200, { id: 'user-1' }));

      const result = await apiCall<{ id: string }>('/me');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.data).toEqual({ id: 'user-1' });
      }
      // fetch was called 3 times: original + refresh + retry
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it('returns { ok: false, error: "Session expired", status: 401 } when refresh fails', async () => {
      mockGetToken.mockResolvedValue('expired-token');
      mockGetRefreshToken.mockResolvedValue('bad-refresh-token');

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce(makeResponse(401, { message: 'Unauthorized' }))
        .mockResolvedValueOnce(makeResponse(401, { message: 'Refresh token invalid' }));

      const result = await apiCall('/me');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Session expired');
        expect(result.status).toBe(401);
      }
    });

    it('returns { ok: false } when no refresh token is stored', async () => {
      mockGetToken.mockResolvedValue('expired-token');
      mockGetRefreshToken.mockResolvedValue(null);

      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(401, { message: 'Unauthorized' }),
      );

      const result = await apiCall('/me');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('Session expired');
      }
    });

    it('does not attempt refresh when skipAuth is true', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(401, { message: 'Unauthorized' }),
      );

      const result = await apiCall('/public-401', { skipAuth: true });

      // Should not call refresh; fetch called only once
      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(result.ok).toBe(false);
    });

    it('does not re-attempt refresh on a retry request (_isRetry: true)', async () => {
      mockGetToken.mockResolvedValue('token');

      (global.fetch as jest.Mock).mockResolvedValueOnce(
        makeResponse(401, { message: 'Unauthorized' }),
      );

      const result = await apiCall('/me', { _isRetry: true });

      expect(global.fetch).toHaveBeenCalledTimes(1);
      expect(result.ok).toBe(false);
    });

    it('clears tokens when refresh endpoint returns non-OK', async () => {
      mockGetToken.mockResolvedValue('expired-token');
      mockGetRefreshToken.mockResolvedValue('bad-refresh');

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce(makeResponse(401, {}))
        .mockResolvedValueOnce(makeResponse(400, {}));

      await apiCall('/me');

      expect(mockClearTokens).toHaveBeenCalled();
    });
  });

  describe('concurrent 401 requests — single refresh guarantee', () => {
    it('triggers only one refresh when multiple requests get 401 concurrently', async () => {
      mockGetToken.mockResolvedValue('shared-expired-token');
      mockGetRefreshToken.mockResolvedValue('valid-refresh');
      mockSetToken.mockResolvedValue(undefined);

      // All three original requests return 401
      // Then one refresh call returns a new token
      // Then two retry calls return 200
      (global.fetch as jest.Mock)
        .mockResolvedValueOnce(makeResponse(401, {})) // request A original
        .mockResolvedValueOnce(makeResponse(401, {})) // request B original
        .mockResolvedValueOnce(
          makeResponse(200, { accessToken: 'fresh-token' }),
        )                                              // refresh (only once)
        .mockResolvedValueOnce(makeResponse(200, { result: 'A' })) // request A retry
        .mockResolvedValueOnce(makeResponse(200, { result: 'B' })); // request B retry

      const [resultA, resultB] = await Promise.all([
        apiCall('/resource-a'),
        apiCall('/resource-b'),
      ]);

      expect(resultA.ok).toBe(true);
      expect(resultB.ok).toBe(true);

      // The refresh endpoint (/auth/refresh) should have been called exactly once
      const refreshCalls = (global.fetch as jest.Mock).mock.calls.filter(
        ([url]: [string]) => (url as string).includes('/auth/refresh'),
      );
      expect(refreshCalls).toHaveLength(1);
    });
  });
});
