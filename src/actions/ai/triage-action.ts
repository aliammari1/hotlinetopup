'use server';

import prisma from '@/lib/prisma';
import {
  triageReclamation,
  type TriageInput,
  type TriageResult,
} from '@/lib/ai/triage';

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

    const triage = await triageReclamation(input);
    return { triage };
  } catch (error) {
    return {
      error: `Triage failed: ${error instanceof Error ? error.message : 'unknown error'}`,
    };
  }
}
