import { ExhibitInput, SearchParams, type Exhibit } from '@museum/shared';
import type { ExhibitRepo } from '../repositories/exhibitRepo';
import { isDuplicate, normalize } from '../lib/similarity';

const slugify = (s: string) => normalize(s).replace(/\s+/g, '-').slice(0, 60);

export function createExhibitService(repo: ExhibitRepo) {
  return {
    /** Recherche multi-critères. Tous les mots de `query` doivent apparaître (accents ignorés). */
    search(params: Partial<SearchParams> = {}): Exhibit[] {
      const p = SearchParams.parse(params);
      const words = normalize(p.query).split(' ').filter(Boolean);
      return repo
        .active()
        .filter((e) => !p.roomId || e.roomId === p.roomId)
        .filter((e) => p.yearFrom === undefined || e.year >= p.yearFrom)
        .filter((e) => p.yearTo === undefined || e.year <= p.yearTo)
        .filter((e) => p.minImpact === undefined || e.impact >= p.minImpact)
        .filter((e) => {
          if (words.length === 0) return true;
          const haystack = normalize(`${e.title} ${e.description} ${e.category}`);
          return words.every((w) => haystack.includes(w));
        })
        .sort((a, b) => a.year - b.year || b.impact - a.impact)
        .slice(0, p.limit);
    },

    get(id: string): Exhibit | null {
      return repo.get(id);
    },

    /** Doublon probable : même salle + titre similaire (Jaccard ≥ seuil). */
    findDuplicate(title: string, roomId: string): Exhibit | null {
      return repo.active().find((e) => e.roomId === roomId && isDuplicate(e.title, title)) ?? null;
    },

    add(input: ExhibitInput, createdBy: Exhibit['createdBy']): Exhibit {
      const data = ExhibitInput.parse(input);
      const base = `${slugify(data.title)}-${data.year}`;
      let id = base;
      for (let i = 2; repo.exists(id); i++) id = `${base}-${i}`;
      return repo.insert(id, data, createdBy);
    },
  };
}

export type ExhibitService = ReturnType<typeof createExhibitService>;
