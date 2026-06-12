import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';

/**
 * AI claims-triage / voucher-fraud co-pilot.
 *
 * Sends a single Reclamation (with the linked Carterecharge voucher data) to the
 * Anthropic Messages API and asks Claude — via a forced tool call so the output
 * is always well-typed — to score the fraud/abuse risk and suggest a
 * `resultat_recharge` value (`Traite` | `NonTraite`).
 *
 * The model is `claude-haiku-4-5` (fast + cheap, well-suited to a per-row triage
 * call). If no `ANTHROPIC_API_KEY` is configured the module degrades gracefully:
 * `triageReclamation` returns a deterministic, clearly-labelled fallback so the
 * UI never breaks in environments without a key (CI, local dev, the public demo).
 */

const TRIAGE_MODEL = 'claude-haiku-4-5';

export const ResultatRechargeEnum = z.enum(['Traite', 'NonTraite']);
export type ResultatRecharge = z.infer<typeof ResultatRechargeEnum>;

/** Input the co-pilot reasons over — a claim plus its linked voucher facts. */
export const triageInputSchema = z.object({
  msisdn_client: z.string(),
  numero_serie: z.string(),
  date_reclamation: z.string().optional(),
  voucher: z
    .object({
      voucher_status: z.string().optional(),
      montant: z.number().optional(),
      usage_date: z.string().optional(),
      destinationMSISDN: z.number().optional(),
    })
    .nullable()
    .optional(),
});
export type TriageInput = z.infer<typeof triageInputSchema>;

export const triageResultSchema = z.object({
  /** 0 (clearly legitimate) .. 100 (almost certainly fraudulent/abusive). */
  risk_score: z.number().min(0).max(100),
  suggested_resultat: ResultatRechargeEnum,
  reason: z.string(),
  /** True when produced by the no-key fallback rather than the model. */
  fallback: z.boolean().default(false),
});
export type TriageResult = z.infer<typeof triageResultSchema>;

const SYSTEM_PROMPT = `You are a fraud-analysis co-pilot for a prepaid telecom recharge-card back-office.
You review a customer claim ("réclamation") about a recharge voucher and the voucher's own record.

Score the risk that the claim is fraudulent or abusive, and recommend a disposition:
- "Traite" (resolve / pay out) when the claim looks legitimate and consistent with the voucher record.
- "NonTraite" (hold / do not pay out) when the claim is risky, inconsistent, or needs manual review.

Signals of elevated risk include: the voucher is already marked "Used"/consumed; the claim's MSISDN does
not relate to the voucher's destination MSISDN; an unusually high "montant"; a usage_date that post-dates or
contradicts the claim; or missing/contradictory voucher data.

Always respond by calling the "submit_triage" tool. Be concise and concrete in the reason (one or two sentences,
French or English is fine).`;

const TRIAGE_TOOL: Anthropic.Tool = {
  name: 'submit_triage',
  description:
    'Submit the fraud-risk triage for a single recharge-card claim. Always call this tool.',
  input_schema: {
    type: 'object',
    properties: {
      risk_score: {
        type: 'integer',
        minimum: 0,
        maximum: 100,
        description: '0 = clearly legitimate, 100 = almost certainly fraudulent/abusive.',
      },
      suggested_resultat: {
        type: 'string',
        enum: ['Traite', 'NonTraite'],
        description: 'Recommended disposition for resultat_recharge.',
      },
      reason: {
        type: 'string',
        description: 'Short justification grounded in the provided facts.',
      },
    },
    required: ['risk_score', 'suggested_resultat', 'reason'],
  },
};

export function isTriageConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

/**
 * Deterministic, no-network fallback used when there is no API key. Mirrors the
 * heuristics in the system prompt so the UI gets a sensible default everywhere.
 */
export function fallbackTriage(input: TriageInput): TriageResult {
  const voucher = input.voucher ?? null;
  let risk = 20;
  const reasons: string[] = [];

  if (!voucher) {
    risk += 30;
    reasons.push('No linked voucher record found for this serial number.');
  } else {
    // Match "used" / "consumed" but NOT "unused".
    const status = (voucher.voucher_status ?? '').toLowerCase().trim();
    if (/(^|[^n])used\b/.test(status) || status.includes('consumed')) {
      risk += 35;
      reasons.push('Voucher is already marked as used.');
    }
    if (typeof voucher.montant === 'number' && voucher.montant > 500) {
      risk += 15;
      reasons.push('High recharge amount.');
    }
  }

  const clamped = Math.max(0, Math.min(100, risk));
  return {
    risk_score: clamped,
    suggested_resultat: clamped >= 50 ? 'NonTraite' : 'Traite',
    reason:
      (reasons.length
        ? reasons.join(' ')
        : 'No strong risk signals detected.') + ' (heuristic fallback — no AI key configured)',
    fallback: true,
  };
}

/**
 * Triage a single claim. Returns the model's structured assessment, or a
 * graceful heuristic fallback when no key is set or the API call fails.
 */
export async function triageReclamation(
  rawInput: TriageInput,
  client?: Anthropic,
): Promise<TriageResult> {
  const input = triageInputSchema.parse(rawInput);

  if (!isTriageConfigured()) {
    return fallbackTriage(input);
  }

  const anthropic = client ?? new Anthropic();

  try {
    const message = await anthropic.messages.create({
      model: TRIAGE_MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: [TRIAGE_TOOL],
      tool_choice: { type: 'tool', name: 'submit_triage' },
      messages: [
        {
          role: 'user',
          content: `Triage this recharge-card claim:\n\n${JSON.stringify(input, null, 2)}`,
        },
      ],
    });

    const toolUse = message.content.find(
      (block): block is Anthropic.ToolUseBlock => block.type === 'tool_use',
    );
    if (!toolUse) {
      return fallbackTriage(input);
    }

    const parsed = triageResultSchema.safeParse({
      ...(toolUse.input as Record<string, unknown>),
      fallback: false,
    });
    if (!parsed.success) {
      return fallbackTriage(input);
    }
    return parsed.data;
  } catch {
    // Network/auth/rate-limit failures must never break the back-office flow.
    return fallbackTriage(input);
  }
}
