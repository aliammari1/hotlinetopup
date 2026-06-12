'use server';

import { validateRequest } from '@/actions/auth-action';
import prisma from '@/lib/prisma';
import {
  triageReclamation,
  type TriageInput,
  type TriageResult,
} from '@/lib/ai/triage';
import { log } from '@/lib/logger';
import { rateLimit, withIdempotency } from '@/lib/rate-limit';

const logger = log('ai-triage-action');

export interface TriageActionResult {
  triage?: TriageResult;
  error?: string;
}

/**
 * Server action: AI claims-triage co-pilot for one Reclamation.
 *
 * Loads the claim and its linked Carterecharge voucher, then asks the Claude
 * triage co-pilot for a {risk_score, suggested_resultat, reason}. The suggested
 * `resultat_recharge` pre-fills the `ResultatRechargeEnum` field in the UI; the
 * human still confirms before anything is written.
 */
export async function triageReclamationById(
  reclamationId: number,
): Promise<TriageActionResult> {
  // Auth gate: only signed-in staff may invoke the (paid) AI co-pilot.
  const { user } = await validateRequest();
  if (!user) {
    return { error: 'Unauthorized' };
  }

  // Rate limit the paid AI call per user (20 triages / minute) to blunt abuse
  // and runaway cost from a stuck client.
  const limit = rateLimit(`ai-triage:${user.id}`, {
    limit: 20,
    windowMs: 60_000,
  });
  if (!limit.success) {
    logger.warn({ userId: user.id, reclamationId }, 'ai triage rate limited');
    return { error: 'Too many triage requests — please slow down and retry shortly.' };
  }

  try {
    const reclamation = await prisma.reclamation.findUnique({
      where: { id: reclamationId },
      include: { carterecharge: true },
    });

    if (!reclamation) {
      return { error: 'Reclamation not found' };
    }

    const input: TriageInput = {
      msisdn_client: reclamation.msisdn_client,
      numero_serie: reclamation.numero_serie,
      date_reclamation: reclamation.date_reclamation?.toISOString(),
      voucher: reclamation.carterecharge
        ? {
            voucher_status: reclamation.carterecharge.voucher_status,
            montant: reclamation.carterecharge.montant,
            usage_date: reclamation.carterecharge.usage_date?.toISOString(),
            destinationMSISDN: reclamation.carterecharge.destinationMSISDN,
          }
        : null,
    };

    // Idempotency: re-triaging the same claim within the TTL returns the cached
    // assessment instead of paying for an identical model call on every retry.
    const triage = await withIdempotency(
      `ai-triage:${reclamationId}`,
      () => triageReclamation(input),
      10 * 60 * 1000,
    );
    logger.info(
      { userId: user.id, reclamationId, riskScore: triage.risk_score, fallback: triage.fallback },
      'ai triage completed',
    );
    return { triage };
  } catch (error) {
    logger.error(
      { userId: user.id, reclamationId, err: error },
      'ai triage failed',
    );
    return {
      error: `Triage failed: ${error instanceof Error ? error.message : 'unknown error'}`,
    };
  }
}
