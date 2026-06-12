import { describe, it, expect } from 'vitest';
import { cn, getZodDefaultValues, formatDate, composeEventHandlers } from '../src/lib/utils';
import { z } from 'zod';

describe('cn', () => {
  it('merges tailwind classes correctly', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
    expect(cn('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    expect(cn('flex', 'block')).toBe('block');
  });

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', true && 'visible')).toBe('base visible');
  });

  it('handles arrays of classes', () => {
    expect(cn(['px-2', 'py-4'], 'mx-2')).toBe('px-2 py-4 mx-2');
  });
});

describe('getZodDefaultValues', () => {
  const schema = z.object({
    id: z.number(),
    name: z.string(),
    email: z.string(),
    created_at: z.date(),
  });

  it('returns empty strings for ZodObject shape keys except id', () => {
    const result = getZodDefaultValues(schema);
    expect(result).toEqual({ name: '', email: '', created_at: '' });
  });

  it('excludes specified columns', () => {
    const result = getZodDefaultValues(schema, ['email']);
    expect(result).toEqual({ name: '', created_at: '' });
  });

  it('formats date fields from data', () => {
    const data = {
      name: 'Ali',
      email: 'ali@example.com',
      created_at: '2024-01-15T10:30:00.000Z',
    };
    const result = getZodDefaultValues(schema, ['id'], data);
    expect(result).toEqual({
      name: 'Ali',
      email: 'ali@example.com',
      created_at: '2024-01-15T10:30',
    });
  });

  it('returns empty object for non-ZodObject', () => {
    expect(getZodDefaultValues(z.string())).toEqual({});
  });
});

describe('formatDate', () => {
  it('formats a date string', () => {
    const result = formatDate('2024-01-15');
    expect(result).toBe('January 15, 2024');
  });

  it('formats a Date object', () => {
    const result = formatDate(new Date(2024, 0, 15));
    expect(result).toBe('January 15, 2024');
  });

  it('accepts custom options', () => {
    const result = formatDate('2024-01-15', { month: 'short', day: '2-digit' });
    expect(result).toBe('Jan 15, 2024');
  });
});

describe('composeEventHandlers', () => {
  it('calls both handlers', () => {
    const original = vi.fn();
    const ours = vi.fn();
    const handler = composeEventHandlers(original, ours);
    const event = new Event('click');
    handler(event);
    expect(original).toHaveBeenCalled();
    expect(ours).toHaveBeenCalled();
  });

  it('does not call ours if default prevented and check is true', () => {
    const original = vi.fn((e: Event) => e.preventDefault());
    const ours = vi.fn();
    const handler = composeEventHandlers(original, ours);
    const event = new Event('click', { cancelable: true });
    handler(event);
    expect(original).toHaveBeenCalled();
    expect(ours).not.toHaveBeenCalled();
  });

  it('calls ours even if default prevented when check is false', () => {
    const original = vi.fn((e: Event) => e.preventDefault());
    const ours = vi.fn();
    const handler = composeEventHandlers(original, ours, { checkForDefaultPrevented: false });
    const event = new Event('click');
    handler(event);
    expect(ours).toHaveBeenCalled();
  });
});
