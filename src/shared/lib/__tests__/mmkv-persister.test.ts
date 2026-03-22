import { restoreQueryCache, saveQueryCache, CACHE_VERSION } from '../mmkv-persister';

const mockMmkv = {
  getString: jest.fn<string | undefined, [string]>(),
  set: jest.fn(),
  remove: jest.fn(),
};

jest.mock('@/shared/lib/storage', () => ({
  mmkv: mockMmkv,
}));

const mockHydrate = jest.fn();
const mockDehydrate = jest.fn();
const mockDefaultShouldDehydrateQuery = jest.fn(() => true);

jest.mock('@tanstack/react-query', () => ({
  dehydrate: (...args: unknown[]) => mockDehydrate(...args),
  hydrate: (...args: unknown[]) => mockHydrate(...args),
  defaultShouldDehydrateQuery: (...args: unknown[]) => mockDefaultShouldDehydrateQuery(...args),
}));

const mockClient = {} as Parameters<typeof restoreQueryCache>[0];

const CACHE_KEY = 'tanstack-query-cache';
const MAX_AGE_MS = 1000 * 60 * 60 * 24;

function makeEnvelope(overrides?: Partial<{ version: string; timestamp: number; data: unknown }>) {
  return JSON.stringify({
    version: CACHE_VERSION,
    timestamp: Date.now(),
    data: { queries: [] },
    ...overrides,
  });
}

describe('restoreQueryCache', () => {
  beforeEach(() => jest.clearAllMocks());

  it('does nothing when no cached data exists', () => {
    mockMmkv.getString.mockReturnValue(undefined);
    restoreQueryCache(mockClient);
    expect(mockHydrate).not.toHaveBeenCalled();
  });

  it('hydrates client from valid cache', () => {
    const payload = { queries: [{ queryKey: ['test'] }] };
    mockMmkv.getString.mockReturnValue(makeEnvelope({ data: payload }));
    restoreQueryCache(mockClient);
    expect(mockHydrate).toHaveBeenCalledWith(mockClient, payload);
  });

  it('skips cache with wrong version', () => {
    mockMmkv.getString.mockReturnValue(makeEnvelope({ version: '0' }));
    restoreQueryCache(mockClient);
    expect(mockHydrate).not.toHaveBeenCalled();
  });

  it('skips cache older than 24 hours', () => {
    const oldTimestamp = Date.now() - MAX_AGE_MS - 1000;
    mockMmkv.getString.mockReturnValue(makeEnvelope({ timestamp: oldTimestamp }));
    restoreQueryCache(mockClient);
    expect(mockHydrate).not.toHaveBeenCalled();
  });

  it('removes corrupted cache and does not throw', () => {
    mockMmkv.getString.mockReturnValue('not-valid-json{{{');
    expect(() => restoreQueryCache(mockClient)).not.toThrow();
    expect(mockMmkv.remove).toHaveBeenCalledWith(CACHE_KEY);
    expect(mockHydrate).not.toHaveBeenCalled();
  });
});

describe('saveQueryCache', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDehydrate.mockReturnValue({ queries: [] });
  });

  it('serializes and saves to mmkv', () => {
    saveQueryCache(mockClient);
    expect(mockMmkv.set).toHaveBeenCalledTimes(1);
    const [key, rawValue] = mockMmkv.set.mock.calls[0] as [string, string];
    expect(key).toBe(CACHE_KEY);
    const parsed = JSON.parse(rawValue) as { version: string; timestamp: number };
    expect(parsed.version).toBe(CACHE_VERSION);
    expect(parsed.timestamp).toBeGreaterThan(0);
  });

  it('excludes auth namespace queries', () => {
    let capturedFilter: ((q: { queryKey: unknown[] }) => boolean) | undefined;
    mockDehydrate.mockImplementation((_client, opts: { shouldDehydrateQuery: (q: { queryKey: unknown[] }) => boolean }) => {
      capturedFilter = opts.shouldDehydrateQuery;
      return { queries: [] };
    });

    saveQueryCache(mockClient);

    expect(capturedFilter).toBeDefined();
    expect(capturedFilter!({ queryKey: ['auth', 'token'] })).toBe(false);
    expect(capturedFilter!({ queryKey: ['me'] })).toBe(false);
    expect(capturedFilter!({ queryKey: ['profile'] })).toBe(false);
    expect(capturedFilter!({ queryKey: ['dashboard', 'summary'] })).toBe(true);
  });

  it('respects defaultShouldDehydrateQuery returning false', () => {
    mockDefaultShouldDehydrateQuery.mockReturnValue(false);
    let capturedFilter: ((q: { queryKey: unknown[] }) => boolean) | undefined;
    mockDehydrate.mockImplementation((_client, opts: { shouldDehydrateQuery: (q: { queryKey: unknown[] }) => boolean }) => {
      capturedFilter = opts.shouldDehydrateQuery;
      return { queries: [] };
    });

    saveQueryCache(mockClient);
    expect(capturedFilter!({ queryKey: ['dashboard'] })).toBe(false);
  });

  it('does not throw if mmkv.set fails', () => {
    mockMmkv.set.mockImplementation(() => { throw new Error('storage full'); });
    expect(() => saveQueryCache(mockClient)).not.toThrow();
  });
});
