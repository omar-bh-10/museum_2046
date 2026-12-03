import type { Correction, DecisionEntry, MergePayload } from '@museum/shared';
import type { Db } from '../db/connection';

interface CorrectionRow {
  id: number;
  type: Correction['type'];
  payload: string;
  reason: string;
  status: Correction['status'];
  created_at: string;
}

const toCorrection = (r: CorrectionRow): Correction => ({
  id: r.id,
  type: r.type,
  payload: JSON.parse(r.payload) as MergePayload,
  reason: r.reason,
  status: r.status,
  createdAt: r.created_at,
});

/** Corrections proposées + journal d'audit (append-only) des décisions humaines. */
export function createDecisionRepo(db: Db) {
  return {
    listCorrections(): Correction[] {
      return (db.prepare('SELECT * FROM corrections ORDER BY id DESC').all() as CorrectionRow[]).map(toCorrection);
    },

    getCorrection(id: number): Correction | null {
      const row = db.prepare('SELECT * FROM corrections WHERE id = ?').get(id) as CorrectionRow | undefined;
      return row ? toCorrection(row) : null;
    },

    insertCorrection(type: Correction['type'], payload: MergePayload, reason: string): Correction {
      const { lastInsertRowid } = db
        .prepare('INSERT INTO corrections (type, payload, reason) VALUES (?, ?, ?)')
        .run(type, JSON.stringify(payload), reason);
      return this.getCorrection(Number(lastInsertRowid))!;
    },

    setStatus(id: number, status: Correction['status']): void {
      db.prepare('UPDATE corrections SET status = ? WHERE id = ?').run(status, id);
    },

    pendingCount(): number {
      return (db.prepare("SELECT COUNT(*) AS n FROM corrections WHERE status = 'PENDING'").get() as { n: number }).n;
    },

    /** Fusions validées par un humain : les seules appliquées au classement. */
    acceptedMerges(): { sourceId: string; targetId: string }[] {
      return this.listCorrections()
        .filter((c) => c.type === 'MERGE_DUPLICATE' && c.status === 'ACCEPTED')
        .map(({ payload }) => ({ sourceId: payload.sourceId, targetId: payload.targetId }));
    },

    insertDecision(correctionId: number, decision: DecisionEntry['decision'], by: string, comment?: string): void {
      db.prepare('INSERT INTO decisions (correction_id, decision, decided_by, comment) VALUES (?, ?, ?, ?)')
        .run(correctionId, decision, by, comment ?? null);
    },

    history(): DecisionEntry[] {
      return db.prepare(
        `SELECT d.id, d.correction_id AS correctionId, d.decision, d.decided_by AS decidedBy,
                d.comment, d.decided_at AS decidedAt, c.reason
           FROM decisions d JOIN corrections c ON c.id = d.correction_id
          ORDER BY d.id DESC`,
      ).all() as DecisionEntry[];
    },
  };
}

export type DecisionRepo = ReturnType<typeof createDecisionRepo>;
