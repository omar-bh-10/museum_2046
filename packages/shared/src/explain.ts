import { z } from 'zod';

export const VoteBreakdown = z.object({
  exhibitId: z.string(),
  title: z.string(),
  rawVotes: z.number(),          // votes bruts
  duplicateVotesRemoved: z.number(), // même votant, même fiche
  mergedFrom: z.array(z.string()),   // fiches doublons absorbées
  finalVotes: z.number(),
});
export type VoteBreakdown = z.infer<typeof VoteBreakdown>;

export const Explanation = z.object({
  winner: VoteBreakdown.nullable(),
  ranking: z.array(VoteBreakdown),
  uncorrectedWinnerId: z.string().nullable(),
  winnerChangedByCorrection: z.boolean(),
  pendingCorrections: z.number(),
  summary: z.string(),           // « Pourquoi ce résultat ? » en une phrase
});
export type Explanation = z.infer<typeof Explanation>;

// ---- Corrections proposées par le système + journal des décisions humaines ----
export const CorrectionStatus = z.enum(['PENDING', 'ACCEPTED', 'REJECTED']);
export type CorrectionStatus = z.infer<typeof CorrectionStatus>;

export const MergePayload = z.object({
  sourceId: z.string(),   // fiche doublon (sera fusionnée)
  targetId: z.string(),   // fiche conservée
  similarity: z.number(), // score de Jaccard 0..1
});
export type MergePayload = z.infer<typeof MergePayload>;

export interface Correction {
  id: number;
  type: 'MERGE_DUPLICATE' | 'DEDUP_VOTES';
  payload: MergePayload;
  reason: string;          // « pourquoi » lisible par un humain
  status: CorrectionStatus;
  createdAt: string;
}

export interface DecisionEntry {
  id: number;
  correctionId: number;
  decision: 'ACCEPTED' | 'REJECTED';
  decidedBy: string;
  comment: string | null;
  decidedAt: string;
  reason: string;          // rappel de la correction concernée
}

