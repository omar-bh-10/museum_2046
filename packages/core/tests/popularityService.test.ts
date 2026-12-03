import { describe, expect, it } from 'vitest';
import { detectDuplicates, explainPopularity, type RankingInput } from '../src/services/popularityService';

const exhibits = [
  { id: 'a', title: 'Fusion nucléaire commerciale', roomId: 'energy', mergedInto: null },
  { id: 'b', title: 'Fusion nucléaire commerciale !', roomId: 'energy', mergedInto: null },
  { id: 'c', title: 'Traduction universelle', roomId: 'ai', mergedInto: null },
];

const base: RankingInput = {
  exhibits,
  votes: [
    { exhibitId: 'c', voterId: 'u1' },
    { exhibitId: 'c', voterId: 'bot' },
    { exhibitId: 'c', voterId: 'bot' },
    { exhibitId: 'a', voterId: 'u2' },
    { exhibitId: 'b', voterId: 'u3' },
  ],
  acceptedMerges: [],
  pendingCorrections: 0,
};

describe('detectDuplicates', () => {
  it('propose la fusion de la fiche la plus récente dans la plus ancienne, dans la même salle', () => {
    expect(detectDuplicates(exhibits)).toEqual([{ sourceId: 'b', targetId: 'a', similarity: 1 }]);
  });

  it('ignore les titres identiques dans des salles différentes', () => {
    expect(detectDuplicates([exhibits[0], { ...exhibits[1], roomId: 'space' }])).toEqual([]);
  });
});

describe('explainPopularity (« Pourquoi ce résultat ? »)', () => {
  it('retire les votes en double d’un même votant', () => {
    const r = explainPopularity(base);
    expect(r.winner).toMatchObject({ exhibitId: 'c', rawVotes: 3, duplicateVotesRemoved: 1, finalVotes: 2 });
    expect(r.winnerChangedByCorrection).toBe(false);
    expect(r.summary).toContain('suppression de 1 vote(s) en double');
  });

  it('change de gagnant quand une fusion validée regroupe les votes', () => {
    const r = explainPopularity({
      ...base,
      votes: [...base.votes, { exhibitId: 'b', voterId: 'u4' }],
      acceptedMerges: [{ sourceId: 'b', targetId: 'a' }],
    });
    expect(r.winner).toMatchObject({ exhibitId: 'a', finalVotes: 3, mergedFrom: ['b'] });
    expect(r.uncorrectedWinnerId).toBe('c');
    expect(r.winnerChangedByCorrection).toBe(true);
    expect(r.summary).toContain('modifié par une correction validée');
  });

  it('suit les fusions en chaîne (b → a → c)', () => {
    const r = explainPopularity({ ...base, acceptedMerges: [{ sourceId: 'b', targetId: 'a' }, { sourceId: 'a', targetId: 'c' }] });
    expect(r.ranking).toHaveLength(1);
    expect(r.winner?.finalVotes).toBe(4);
  });

  it('gère l’absence de vote', () => {
    const r = explainPopularity({ ...base, votes: [] });
    expect(r.winner).toBeNull();
    expect(r.summary).toBe('Aucun vote enregistré pour le moment.');
  });
});
