import {
  SAFE_CODE_REGEX,
  CLAIM_TOKEN_REGEX,
  SAFE_ID_REGEX,
  isSafeExternalUrl,
  sanitizeInstagramHandle,
} from '@/shared/lib/validation';

describe('SAFE_CODE_REGEX', () => {
  it('accepts a single alphanumeric character', () => {
    expect(SAFE_CODE_REGEX.test('a')).toBe(true);
    expect(SAFE_CODE_REGEX.test('Z')).toBe(true);
    expect(SAFE_CODE_REGEX.test('9')).toBe(true);
  });

  it('accepts underscore and hyphen', () => {
    expect(SAFE_CODE_REGEX.test('a_b')).toBe(true);
    expect(SAFE_CODE_REGEX.test('a-b')).toBe(true);
  });

  it('accepts exactly 64 characters', () => {
    const value = 'a'.repeat(64);
    expect(SAFE_CODE_REGEX.test(value)).toBe(true);
  });

  it('rejects 65 characters', () => {
    const value = 'a'.repeat(65);
    expect(SAFE_CODE_REGEX.test(value)).toBe(false);
  });

  it('rejects empty string', () => {
    expect(SAFE_CODE_REGEX.test('')).toBe(false);
  });

  it('rejects spaces', () => {
    expect(SAFE_CODE_REGEX.test('a b')).toBe(false);
  });

  it('rejects special characters other than underscore and hyphen', () => {
    expect(SAFE_CODE_REGEX.test('a@b')).toBe(false);
    expect(SAFE_CODE_REGEX.test('a.b')).toBe(false);
    expect(SAFE_CODE_REGEX.test('a/b')).toBe(false);
    expect(SAFE_CODE_REGEX.test('a!b')).toBe(false);
  });

  it('accepts a mixed valid string', () => {
    expect(SAFE_CODE_REGEX.test('My_Code-123')).toBe(true);
  });
});

describe('SAFE_ID_REGEX', () => {
  it('is the same regex reference as SAFE_CODE_REGEX', () => {
    expect(SAFE_ID_REGEX).toBe(SAFE_CODE_REGEX);
  });
});

describe('CLAIM_TOKEN_REGEX', () => {
  it('accepts exactly 8 characters', () => {
    expect(CLAIM_TOKEN_REGEX.test('abcdefgh')).toBe(true);
  });

  it('accepts exactly 256 characters', () => {
    expect(CLAIM_TOKEN_REGEX.test('a'.repeat(256))).toBe(true);
  });

  it('rejects 7 characters', () => {
    expect(CLAIM_TOKEN_REGEX.test('abcdefg')).toBe(false);
  });

  it('rejects 257 characters', () => {
    expect(CLAIM_TOKEN_REGEX.test('a'.repeat(257))).toBe(false);
  });

  it('rejects empty string', () => {
    expect(CLAIM_TOKEN_REGEX.test('')).toBe(false);
  });

  it('accepts underscore, dot, and hyphen', () => {
    expect(CLAIM_TOKEN_REGEX.test('abc_def.gh-ij')).toBe(true);
  });

  it('rejects characters outside the allowed set', () => {
    expect(CLAIM_TOKEN_REGEX.test('abc@defgh')).toBe(false);
    expect(CLAIM_TOKEN_REGEX.test('abc defgh')).toBe(false);
    expect(CLAIM_TOKEN_REGEX.test('abc/defgh')).toBe(false);
  });
});

describe('isSafeExternalUrl', () => {
  it('accepts https URLs', () => {
    expect(isSafeExternalUrl('https://example.com')).toBe(true);
    expect(isSafeExternalUrl('https://example.com/path?q=1')).toBe(true);
  });

  it('accepts http URLs', () => {
    expect(isSafeExternalUrl('http://example.com')).toBe(true);
  });

  it('rejects javascript: URLs', () => {
    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
  });

  it('rejects data: URLs', () => {
    expect(isSafeExternalUrl('data:text/html,<h1>hi</h1>')).toBe(false);
  });

  it('rejects ftp: URLs', () => {
    expect(isSafeExternalUrl('ftp://example.com')).toBe(false);
  });

  it('rejects intent: URLs', () => {
    expect(isSafeExternalUrl('intent://example.com')).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isSafeExternalUrl('')).toBe(false);
  });

  it('returns false for invalid URL', () => {
    expect(isSafeExternalUrl('not a url')).toBe(false);
    expect(isSafeExternalUrl('//no-protocol.com')).toBe(false);
  });
});

describe('sanitizeInstagramHandle', () => {
  it('strips leading @ and returns the handle', () => {
    expect(sanitizeInstagramHandle('@username')).toBe('username');
  });

  it('returns the handle unchanged when no @ prefix', () => {
    expect(sanitizeInstagramHandle('username')).toBe('username');
  });

  it('accepts handles with dots and underscores', () => {
    expect(sanitizeInstagramHandle('user.name_123')).toBe('user.name_123');
  });

  it('accepts handle of exactly 30 characters', () => {
    const handle = 'a'.repeat(30);
    expect(sanitizeInstagramHandle(handle)).toBe(handle);
  });

  it('accepts handle of exactly 30 characters with @ prefix', () => {
    const handle = 'a'.repeat(30);
    expect(sanitizeInstagramHandle(`@${handle}`)).toBe(handle);
  });

  it('returns null for handle longer than 30 characters after stripping @', () => {
    const handle = 'a'.repeat(31);
    expect(sanitizeInstagramHandle(handle)).toBeNull();
  });

  it('returns null for handle with invalid characters', () => {
    expect(sanitizeInstagramHandle('user name')).toBeNull();
    expect(sanitizeInstagramHandle('user@name')).toBeNull();
    expect(sanitizeInstagramHandle('user/name')).toBeNull();
    expect(sanitizeInstagramHandle('user!name')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(sanitizeInstagramHandle('')).toBeNull();
  });

  it('returns null for only @ symbol', () => {
    expect(sanitizeInstagramHandle('@')).toBeNull();
  });
});
