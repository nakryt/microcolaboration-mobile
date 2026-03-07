import { LoginSchema, RegisterSchema } from '../utils/validation';

describe('LoginSchema', () => {
  it('accepts valid credentials', () => {
    expect(LoginSchema.safeParse({ email: 'test@example.com', password: 'Password1' }).success).toBe(true);
  });

  it('rejects invalid email', () => {
    expect(LoginSchema.safeParse({ email: 'notanemail', password: 'Password1' }).success).toBe(false);
  });

  it('rejects empty email', () => {
    expect(LoginSchema.safeParse({ email: '', password: 'Password1' }).success).toBe(false);
  });

  it('rejects short password (under 8 chars)', () => {
    expect(LoginSchema.safeParse({ email: 'test@example.com', password: 'abc' }).success).toBe(false);
  });

  it('rejects empty password', () => {
    expect(LoginSchema.safeParse({ email: 'test@example.com', password: '' }).success).toBe(false);
  });
});

describe('RegisterSchema', () => {
  const valid = { email: 'test@example.com', password: 'Password1', confirmPassword: 'Password1' };

  it('accepts valid registration data', () => {
    expect(RegisterSchema.safeParse(valid).success).toBe(true);
  });

  it('accepts valid data with optional name', () => {
    expect(RegisterSchema.safeParse({ ...valid, name: 'Alice' }).success).toBe(true);
  });

  it('rejects mismatched passwords', () => {
    expect(RegisterSchema.safeParse({ ...valid, confirmPassword: 'Different1' }).success).toBe(false);
  });

  it('rejects password without uppercase letter', () => {
    expect(
      RegisterSchema.safeParse({ ...valid, password: 'password1', confirmPassword: 'password1' }).success,
    ).toBe(false);
  });

  it('rejects password without a digit', () => {
    expect(
      RegisterSchema.safeParse({ ...valid, password: 'PasswordA', confirmPassword: 'PasswordA' }).success,
    ).toBe(false);
  });

  it('rejects password shorter than 8 chars', () => {
    expect(
      RegisterSchema.safeParse({ ...valid, password: 'Pass1', confirmPassword: 'Pass1' }).success,
    ).toBe(false);
  });

  it('rejects invalid email format', () => {
    expect(RegisterSchema.safeParse({ ...valid, email: 'notanemail' }).success).toBe(false);
  });
});
