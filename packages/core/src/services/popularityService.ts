import type { Explanation } from '@museum/shared';
import { DUPLICATE_THRESHOLD, similarity } from '../lib/similarity';
import { NotFoundError } from '../lib/errors';
import type { ExhibitRepo } from '../repositories/exhibitRepo';
import type { VoteRepo } from '../repositories/voteRepo';
import type { DecisionRepo } from '../repositories/decisionRepo';

interface ExhibitRow { id: string; title: string; roomId: string; mergedInto: string | null }
interface VoteRow { exhibitId: string; voterId: string }
interface AcceptedMerge { sourceId: string; targetId: string }

export interface RankingInput {
  exhibits: ExhibitRow[];
  votes: VoteRow[];
  acceptedMerges: AcceptedMerge[];
  pendingCorrections: number;
}

/** Propose les fusions de doublons (même salle, titres très proches). */
export function detectDuplicates(exhibits: ExhibitRow[]) {
  const out: { sourceId: string; targetId: string; similarity: number }[] = [];
  for (let i = 0; i < exhibits.length; i++) {
    for (let j = i + 1; j < exhibits.length; j++) {
      const a = exhibits[i], b = exhibits[j];
      if (a.roomId !== b.roomId) continue;
      const score = similarity(a.title, b.title);
      // b est la fiche la plus récente : c'est elle qui est fusionnée dans a
      if (score >= DUPLICATE_THRESHOLD) out.push({ sourceId: b.id, targetId: a.id, similarity: score });
    }
  }
  return out;
}

function rank(input: RankingInput, applyCorrections: boolean) {
  const target = new Map<string, string>(); // source → cible
  if (applyCorrections) input.acceptedMerges.forEach((m) => target.set(m.sourceId, m.targetId));

  const seen = new Set<string>();
  const stats = new Map<string, { raw: number; removed: number; merged: Set<string> }>();
  const get = (id: string) => {
    if (!stats.has(id)) stats.set(id, { raw: 0, removed: 0, merged: new Set() });
    return stats.get(id)!;
  };

  /** Suit les fusions en chaîne (A → B → C) sans boucler. */
  const resolve = (id: string) => {
    let cur = id;
    for (let hops = 0; target.has(cur) && hops < 20; hops++) cur = target.get(cur)!;
    return cur;
  };

  for (const v of input.votes) {
    const finalId = resolve(v.exhibitId);
    const s = get(finalId);
    s.raw++;
    if (finalId !== v.exhibitId) s.merged.add(v.exhibitId);
    const key = `${v.voterId}:${finalId}`;
    if (applyCorrections && seen.has(key)) { s.removed++; continue; }
    seen.add(key);
  }

  const titles = new Map(input.exhibits.map((e) => [e.id, e.title]));
  return [...stats.entries()]
    .map(([exhibitId, s]) => ({
      exhibitId,
      title: titles.get(exhibitId) ?? exhibitId,
      rawVotes: s.raw,
      duplicateVotesRemoved: s.removed,
      mergedFrom: [...s.merged],
      finalVotes: s.raw - s.removed,
    }))
    .sort((a, b) => b.finalVotes - a.finalVotes || a.title.localeCompare(b.title));
}

export function explainPopularity(input: RankingInput): Explanation {
  const raw = rank(input, false);
  const fixed = rank(input, true);
  const winner = fixed[0] ?? null;
  const uncorrectedWinnerId = raw[0]?.exhibitId ?? null;
  const changed = !!winner && winner.exhibitId !== uncorrectedWinnerId;

  const summary = !winner
    ? 'Aucun vote enregistré pour le moment.'
    : `« ${winner.title} » arrive en tête avec ${winner.finalVotes} vote(s)` +
      (winner.duplicateVotesRemoved ? `, après suppression de ${winner.duplicateVotesRemoved} vote(s) en double` : '') +
      (winner.mergedFrom.length ? ` et fusion de ${winner.mergedFrom.length} fiche(s) doublon` : '') +
      (changed ? '. Le classement a été modifié par une correction validée.' : '.');

  return {
    winner, ranking: fixed, uncorrectedWinnerId,
    winnerChangedByCorrection: changed,
    pendingCorrections: input.pendingCorrections,
    summary,
  };
}

/** Service : enregistrement des votes + explication du classement (défi BGH). */
export function createPopularityService(exhibits: ExhibitRepo, votes: VoteRepo, decisions: DecisionRepo) {
  return {
    vote(exhibitId: string, voterId: string): void {
      if (!exhibits.exists(exhibitId)) throw new NotFoundError(`Innovation introuvable : ${exhibitId}`);
      votes.add(exhibitId, voterId);
    },

    explain(): Explanation {
      return explainPopularity({
        exhibits: exhibits.all(),
        votes: votes.all(),
        acceptedMerges: decisions.acceptedMerges(),
        pendingCorrections: decisions.pendingCount(),
      });
    },
  };
}

export type PopularityService = ReturnType<typeof createPopularityService>;
