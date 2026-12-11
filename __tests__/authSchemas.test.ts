import {
  loginSchema,
  registerSchema,
} from '../src/features/auth/schemas/authSchemas';

describe('authSchemas validation', () => {
  describe('loginSchema', () => {
    it('accepts valid login credentials and trims username whitespace', () => {
      const result = loginSchema.safeParse({
        username: '  emilys  ',
        password: 'emilyspass',
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.username).toBe('emilys');
      }
    });

    it('rejects username shorter than 3 characters', () => {
      const result = loginSchema.safeParse({
        username: 'ab',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain(
          'at least 3 characters',
        );
      }
    });

    it('rejects password shorter than 6 characters', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: '123',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain(
          'at least 6 characters',
        );
      }
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Nimradha',
      lastName: 'Nethmini',
      email: 'nimradha@example.com',
      username: 'nimradha_lk',
      password: 'password123',
      confirmPassword: 'password123',
    };

    it('accepts a valid registration payload', () => {
      const result = registerSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email addresses', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        email: 'not-an-email',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain('valid email');
      }
    });

    it('rejects usernames with unsupported characters', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        username: 'nimradha!@#',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.message).toContain(
          'letters, numbers, and underscores',
        );
      }
    });

    it('requires passwords to include both letters and numbers', () => {
      const lettersOnly = registerSchema.safeParse({
        ...validPayload,
        password: 'password',
        confirmPassword: 'password',
      });
      const numbersOnly = registerSchema.safeParse({
        ...validPayload,
        password: '123456',
        confirmPassword: '123456',
      });

      expect(lettersOnly.success).toBe(false);
      expect(numbersOnly.success).toBe(false);
    });

    it('rejects when confirmPassword does not match password', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        confirmPassword: 'different123',
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        const confirmIssue = result.error.issues.find(
          issue => issue.path[0] === 'confirmPassword',
        );
        expect(confirmIssue?.message).toBe('Passwords do not match');
      }
    });
  });
});

