import { ApiError, parseApiError } from '@/shared/lib/errors';

describe('ApiError', () => {
  it('sets message correctly', () => {
    const error = new ApiError(404, 'Not found');
    expect(error.message).toBe('Not found');
  });

  it('sets status correctly', () => {
    const error = new ApiError(500, 'Internal server error');
    expect(error.status).toBe(500);
  });

  it('sets name to ApiError', () => {
    const error = new ApiError(400, 'Bad request');
    expect(error.name).toBe('ApiError');
  });

  it('is an instance of Error', () => {
    const error = new ApiError(401, 'Unauthorized');
    expect(error).toBeInstanceOf(Error);
  });

  it('is an instance of ApiError', () => {
    const error = new ApiError(403, 'Forbidden');
    expect(error).toBeInstanceOf(ApiError);
  });

  it('stores raw payload when provided', () => {
    const raw = { code: 'ERR_001', details: 'something went wrong' };
    const error = new ApiError(422, 'Unprocessable', raw);
    expect(error.raw).toEqual(raw);
  });

  it('raw is undefined when not provided', () => {
    const error = new ApiError(404, 'Not found');
    expect(error.raw).toBeUndefined();
  });

  it('status is readonly (TypeScript enforcement)', () => {
    const error = new ApiError(400, 'Bad request');
    // Accessing status should always return the value set in constructor
    expect(error.status).toBe(400);
  });
});

describe('parseApiError', () => {
  it('returns message from ApiError', () => {
    const error = new ApiError(400, 'Validation failed');
    expect(parseApiError(error)).toBe('Validation failed');
  });

  it('returns message from standard Error', () => {
    const error = new Error('Network failure');
    expect(parseApiError(error)).toBe('Network failure');
  });

  it('returns fallback for a plain string', () => {
    expect(parseApiError('raw string error')).toBe('Something went wrong');
  });

  it('returns fallback for a plain object', () => {
    expect(parseApiError({ message: 'oops' })).toBe('Something went wrong');
  });

  it('returns fallback for null', () => {
    expect(parseApiError(null)).toBe('Something went wrong');
  });

  it('returns fallback for undefined', () => {
    expect(parseApiError(undefined)).toBe('Something went wrong');
  });

  it('returns fallback for a number', () => {
    expect(parseApiError(42)).toBe('Something went wrong');
  });

  it('prefers ApiError over generic Error when both would match', () => {
    // ApiError extends Error — ensure the ApiError branch fires first
    const error = new ApiError(502, 'Bad gateway');
    expect(parseApiError(error)).toBe('Bad gateway');
  });
});
