import { describe, it, expect, vi } from 'vitest';
import { getErrorMessage } from '../src/lib/handle-error';
import { z } from 'zod';

vi.mock('next/dist/client/components/redirect', () => ({
  isRedirectError: (err: any) => err?.message === 'NEXT_REDIRECT',
}));

describe('getErrorMessage', () => {
  it('returns ZodError messages joined by newline', () => {
    const schema = z.object({ name: z.string().min(1, 'Name is required') });
    const result = schema.safeParse({ name: '' });
    if (!result.success) {
      expect(getErrorMessage(result.error)).toBe('Name is required');
    }
  });

  it('returns Error message', () => {
    expect(getErrorMessage(new Error('Something broke'))).toBe('Something broke');
  });

  it('returns generic message for unknown errors', () => {
    expect(getErrorMessage('random string')).toBe('Something went wrong, please try again later.');
    expect(getErrorMessage(null)).toBe('Something went wrong, please try again later.');
    expect(getErrorMessage(42)).toBe('Something went wrong, please try again later.');
  });

  it('throws redirect errors', () => {
    const redirectErr = new Error('NEXT_REDIRECT');
    (redirectErr as any).digest = 'NEXT_REDIRECT;replace;/login';
    expect(() => getErrorMessage(redirectErr)).toThrow('NEXT_REDIRECT');
  });
});
