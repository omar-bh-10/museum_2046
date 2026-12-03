import { z } from 'zod';

/** Corps de POST /api/votes */
export const VoteInput = z.object({
  exhibitId: z.string().min(1),
  voterId: z.string().min(8).max(64), // identifiant anonyme généré côté navigateur
});
export type VoteInput = z.infer<typeof VoteInput>;

/** Corps de POST /api/corrections/:id/decision */
export const DecisionInput = z.object({
  decision: z.enum(['ACCEPTED', 'REJECTED']),
  by: z.string().min(1).max(60),
  comment: z.string().max(500).optional(),
});
export type DecisionInput = z.infer<typeof DecisionInput>;

/** Corps de POST /api/assistant */
export const AssistantInput = z.object({
  message: z.string().trim().min(1).max(500),
});
export type AssistantInput = z.infer<typeof AssistantInput>;
