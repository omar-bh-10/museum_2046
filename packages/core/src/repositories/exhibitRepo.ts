import type { Exhibit, ExhibitInput, RoomId } from '@museum/shared';
import type { Db } from '../db/connection';
import { normalize } from '../lib/similarity';

interface ExhibitRow {
  id: string;
  room_id: RoomId;
  title: string;
  year: number;
  description: string;
  image_url: string;
  impact: number;
  category: string;
  merged_into: string | null;
  created_by: Exhibit['createdBy'];
}

const toExhibit = (r: ExhibitRow): Exhibit => ({
  id: r.id,
  roomId: r.room_id,
  title: r.title,
  year: r.year,
  description: r.description,
  imageUrl: r.image_url,
  impact: r.impact,
  category: r.category,
  mergedInto: r.merged_into,
  createdBy: r.created_by,
});

export function createExhibitRepo(db: Db) {
  return {
    /** Toutes les fiches (y compris fusionnées), dans l'ordre de création. */
    all(): Exhibit[] {
      return (db.prepare('SELECT * FROM exhibits ORDER BY created_at, rowid').all() as ExhibitRow[]).map(toExhibit);
    },

    /** Fiches visibles (non fusionnées). */
    active(): Exhibit[] {
      return this.all().filter((e) => e.mergedInto === null);
    },

    get(id: string): Exhibit | null {
      const row = db.prepare('SELECT * FROM exhibits WHERE id = ?').get(id) as ExhibitRow | undefined;
      return row ? toExhibit(row) : null;
    },

    exists(id: string): boolean {
      return !!db.prepare('SELECT 1 FROM exhibits WHERE id = ?').get(id);
    },

    insert(id: string, input: ExhibitInput, createdBy: Exhibit['createdBy']): Exhibit {
      db.prepare(
        `INSERT INTO exhibits (id, room_id, title, title_norm, year, description, image_url, impact, category, created_by)
         VALUES (@id, @roomId, @title, @titleNorm, @year, @description, @imageUrl, @impact, @category, @createdBy)`,
      ).run({ id, ...input, titleNorm: normalize(input.title), createdBy });
      return this.get(id)!;
    },

    setMergedInto(sourceId: string, targetId: string | null): void {
      db.prepare('UPDATE exhibits SET merged_into = ? WHERE id = ?').run(targetId, sourceId);
    },
  };
}

export type ExhibitRepo = ReturnType<typeof createExhibitRepo>;
