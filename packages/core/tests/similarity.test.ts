import { describe, expect, it } from 'vitest';
import { DUPLICATE_THRESHOLD, isDuplicate, normalize, similarity } from '../src/lib/similarity';

describe('normalize', () => {
  it('retire accents, ponctuation et espaces multiples', () => {
    expect(normalize('  Télescope   James-Webb ! ')).toBe('telescope james webb');
  });
});

describe('similarity (Jaccard sur les mots)', () => {
  it('vaut 1 pour deux titres identiques à la casse et aux accents près', () => {
    expect(similarity('Vaccin ARNm', 'vaccin arnm')).toBe(1);
  });

  it('vaut 0 si un titre est vide', () => {
    expect(similarity('', 'abc')).toBe(0);
  });

  it('calcule intersection / union', () => {
    // {telescope, james, webb} vs {telescope, spatial, james, webb} → 3 / 4
    expect(similarity('Télescope James Webb', 'Télescope spatial James Webb')).toBeCloseTo(0.75);
  });
});

describe('isDuplicate', () => {
  it(`détecte un doublon au-delà du seuil (${DUPLICATE_THRESHOLD})`, () => {
    expect(isDuplicate('Vaccin ARNm universel contre la grippe', 'Vaccin ARNm universel contre grippe')).toBe(true);
  });

  it('ne confond pas deux innovations différentes', () => {
    expect(isDuplicate('Vaccins à ARN messager', 'Vaccin ARNm universel contre la grippe')).toBe(false);
  });
});
