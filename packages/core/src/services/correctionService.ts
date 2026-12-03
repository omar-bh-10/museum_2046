import type { Correction, DecisionEntry } from '@museum/shared';
import type { Db } from '../db/connection';
import type { ExhibitRepo } from '../repositories/exhibitRepo';
import type { DecisionRepo } from '../repositories/decisionRepo';
import { DUPLICATE_THRESHOLD } from '../lib/similarity';
import { ConflictError, NotFoundError } from '../lib/errors';
import { detectDuplicates } from './popularityService';

const pct = (x: number) => `${Math.round(x * 100)} %`;

/**
 * Défi BGH : le système PROPOSE des corrections, un humain les VALIDE ou les REFUSE,
 * chaque décision est journalisée, puis le classement est recalculé.
 */
export function createCorrectionService(db: Db, exhibits: ExhibitRepo, decisions: DecisionRepo) {
  return {
    list(): Correction[] {
      return decisions.listCorrections();
    },

    /** Analyse les fiches actives et propose les fusions de doublons non encore traitées. */
    scan(): { created: number; pending: number } {
      const known = new Set(
        decisions.listCorrections().map((c) => `${c.payload.sourceId}>${c.payload.targetId}`),
      );
      const active = exhibits.active();
      const byId = new Map(active.map((e) => [e.id, e]));
      let created = 0;

      for (const d of detectDuplicates(active)) {
        if (known.has(`${d.sourceId}>${d.targetId}`)) continue;
        const source = byId.get(d.sourceId)!;
        const target = byId.get(d.targetId)!;
        decisions.insertCorrection(
          'MERGE_DUPLICATE',
          d,
          `« ${source.title} » ressemble à « ${target.title} » (même salle, titres similaires à ${pct(d.similarity)}, ` +
            `seuil ${pct(DUPLICATE_THRESHOLD)}). Proposition : fusionner la fiche la plus récente et transférer ses votes.`,
        );
        created++;
      }
      return { created, pending: decisions.pendingCount() };
    },

    /** Applique la décision humaine de façon atomique (statut + journal + fusion). */
    decide(id: number, decision: DecisionEntry['decision'], by: string, comment?: string): Correction {
      const run = db.transaction(() => {
        const correction = decisions.getCorrection(id);
        if (!correction) throw new NotFoundError(`Correction introuvable : ${id}`);
        if (correction.status !== 'PENDING') throw new ConflictError(`Correction déjà traitée (${correction.status})`);

        decisions.setStatus(id, decision);
        decisions.insertDecision(id, decision, by, comment);
        if (decision === 'ACCEPTED' && correction.type === 'MERGE_DUPLICATE') {
          exhibits.setMergedInto(correction.payload.sourceId, correction.payload.targetId);
        }
        return decisions.getCorrection(id)!;
      });
      return run();
    },

    history(): DecisionEntry[] {
      return decisions.history();
    },
  };
}

export type CorrectionService = ReturnType<typeof createCorrectionService>;
