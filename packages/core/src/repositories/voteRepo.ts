import type { Db } from '../db/connection';

export interface VoteRow { exhibitId: string; voterId: string }

export function createVoteRepo(db: Db) {
  return {
    add(exhibitId: string, voterId: string): void {
      db.prepare('INSERT INTO votes (exhibit_id, voter_id) VALUES (?, ?)').run(exhibitId, voterId);
    },

    all(): VoteRow[] {
      return db
        .prepare('SELECT exhibit_id AS exhibitId, voter_id AS voterId FROM votes ORDER BY id')
        .all() as VoteRow[];
    },
  };
}

export type VoteRepo = ReturnType<typeof createVoteRepo>;
