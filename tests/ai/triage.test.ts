import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  fallbackTriage,
  isTriageConfigured,
  triageReclamation,
  type TriageInput,
} from '../../src/lib/ai/triage';

const baseInput: TriageInput = {
  msisdn_client: '21612345678',
  numero_serie: '12345',
  voucher: { voucher_status: 'Unused', montant: 50 },
};

describe('isTriageConfigured', () => {
  const original = process.env.ANTHROPIC_API_KEY;
  afterEach(() => {
    if (original === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = original;
  });

  it('is false without a key', () => {
    delete process.env.ANTHROPIC_API_KEY;
    expect(isTriageConfigured()).toBe(false);
  });

  it('is true with a key', () => {
    process.env.ANTHROPIC_API_KEY = 'sk-test';
    expect(isTriageConfigured()).toBe(true);
  });
});

describe('fallbackTriage', () => {
  it('flags a used voucher as higher risk and NonTraite', () => {
    const result = fallbackTriage({
      ...baseInput,
      voucher: { voucher_status: 'Used', montant: 800 },
    });
    expect(result.fallback).toBe(true);
    expect(result.suggested_resultat).toBe('NonTraite');
    expect(result.risk_score).toBeGreaterThanOrEqual(50);
  });

  it('treats a clean unused voucher as low risk and Traite', () => {
    const result = fallbackTriage(baseInput);
    expect(result.suggested_resultat).toBe('Traite');
    expect(result.risk_score).toBeLessThan(50);
  });

  it('raises risk when no voucher is linked', () => {
    const result = fallbackTriage({ ...baseInput, voucher: null });
    expect(result.risk_score).toBeGreaterThanOrEqual(50);
    expect(result.reason).toContain('No linked voucher');
  });
});

describe('triageReclamation', () => {
  const original = process.env.ANTHROPIC_API_KEY;
  beforeEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
  });
  afterEach(() => {
    if (original === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = original;
    vi.restoreAllMocks();
  });

  it('returns the fallback when no key is configured', async () => {
    const result = await triageReclamation(baseInput);
    expect(result.fallback).toBe(true);
  });

  it('returns the model result when the API responds with a tool call', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-test';
    const fakeClient = {
      messages: {
        create: vi.fn().mockResolvedValue({
          content: [
            {
              type: 'tool_use',
              name: 'submit_triage',
              input: {
                risk_score: 88,
                suggested_resultat: 'NonTraite',
                reason: 'Voucher already consumed.',
              },
            },
          ],
        }),
      },
    } as never;

    const result = await triageReclamation(baseInput, fakeClient);
    expect(result.fallback).toBe(false);
    expect(result.risk_score).toBe(88);
    expect(result.suggested_resultat).toBe('NonTraite');
  });

  it('falls back when the API throws', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-test';
    const fakeClient = {
      messages: { create: vi.fn().mockRejectedValue(new Error('boom')) },
    } as never;

    const result = await triageReclamation(baseInput, fakeClient);
    expect(result.fallback).toBe(true);
  });

  it('falls back when the response has no tool call', async () => {
    process.env.ANTHROPIC_API_KEY = 'sk-test';
    const fakeClient = {
      messages: {
        create: vi
          .fn()
          .mockResolvedValue({ content: [{ type: 'text', text: 'hi' }] }),
      },
    } as never;

    const result = await triageReclamation(baseInput, fakeClient);
    expect(result.fallback).toBe(true);
  });
});
