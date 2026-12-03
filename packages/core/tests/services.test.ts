import { beforeEach, describe, expect, it } from 'vitest';
import { ConflictError, NotFoundError, openDb, seed, services, type Services } from '../src/index';

let s: Services;

beforeEach(() => {
  const db = openDb(':memory:');
  seed(db);
  s = services(db);
});

describe('exhibitService', () => {
  it('recherche sans accents et filtre par salle / période', () => {
    expect(s.exhibits.search({ query: 'telescope' }).map((e) => e.id)).toContain('jwst-2021');
    expect(s.exhibits.search({ roomId: 'energy' })).toHaveLength(3);
    expect(s.exhibits.search({ yearFrom: 2040, limit: 50 }).every((e) => e.year >= 2040)).toBe(true);
    expect(s.exhibits.search({ minImpact: 5, limit: 50 }).every((e) => e.impact === 5)).toBe(true);
  });

  it('ajoute une innovation avec un identifiant unique', () => {
    const input = { title: 'Dessalement solaire', year: 2036, description: "De l'eau potable pour tous grâce au soleil.", imageUrl: '/rooms/environment.svg', impact: 4, category: 'eau', roomId: 'environment' as const };
    const a = s.exhibits.add(input, 'user');
    const b = s.exhibits.add(input, 'mcp');
    expect(a.id).toBe('dessalement-solaire-2036');
    expect(b.id).toBe('dessalement-solaire-2036-2');
    expect(s.exhibits.get(a.id)?.createdBy).toBe('user');
  });

  it('détecte un doublon probable dans la même salle', () => {
    expect(s.exhibits.findDuplicate('Télescope James Webb !', 'space')?.id).toBe('jwst-2021');
    expect(s.exhibits.findDuplicate('Télescope James Webb', 'energy')).toBeNull();
  });
});

describe('popularité + corrections (défi BGH)', () => {
  it('refuse un vote pour une fiche inexistante', () => {
    expect(() => s.popularity.vote('nope', 'visitor-123')).toThrow(NotFoundError);
  });

  it('propose, valide, journalise et recalcule le classement', () => {
    expect(s.popularity.explain().winner?.exhibitId).toBe('universal-translation-2031');

    const scan = s.corrections.scan();
    expect(scan).toEqual({ created: 2, pending: 2 });
    expect(s.corrections.scan().created).toBe(0); // pas de doublon de proposition

    const flu = s.corrections.list().find((c) => c.payload.sourceId === 'universal-flu-vaccine-dup-2033')!;
    s.corrections.decide(flu.id, 'ACCEPTED', 'jury', 'Même innovation');

    const after = s.popularity.explain();
    expect(after.winner).toMatchObject({ exhibitId: 'universal-flu-vaccine-2033', finalVotes: 5 });
    expect(after.winnerChangedByCorrection).toBe(true);
    expect(after.pendingCorrections).toBe(1);
    expect(s.exhibits.get('universal-flu-vaccine-dup-2033')?.mergedInto).toBe('universal-flu-vaccine-2033');
    expect(s.corrections.history()[0]).toMatchObject({ decision: 'ACCEPTED', decidedBy: 'jury', comment: 'Même innovation' });
  });

  it('un refus est journalisé mais ne modifie rien', () => {
    s.corrections.scan();
    const jwst = s.corrections.list().find((c) => c.payload.sourceId === 'jwst-dup-2021')!;
    s.corrections.decide(jwst.id, 'REJECTED', 'jury');
    expect(s.exhibits.get('jwst-dup-2021')?.mergedInto).toBeNull();
    expect(() => s.corrections.decide(jwst.id, 'ACCEPTED', 'jury')).toThrow(ConflictError);
    expect(() => s.corrections.decide(999, 'ACCEPTED', 'jury')).toThrow(NotFoundError);
  });
});
