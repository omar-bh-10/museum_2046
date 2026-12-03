import { getDb, type Db } from './db/connection';
import { createExhibitRepo } from './repositories/exhibitRepo';
import { createVoteRepo } from './repositories/voteRepo';
import { createDecisionRepo } from './repositories/decisionRepo';
import { createExhibitService } from './services/exhibitService';
import { createPopularityService } from './services/popularityService';
import { createCorrectionService } from './services/correctionService';
import { seedIfEmpty } from './db/seed';

export { openDb, getDb, DB_PATH, type Db } from './db/connection';
export { seed, seedIfEmpty } from './db/seed';
export { NotFoundError, ConflictError } from './lib/errors';
export { normalize, similarity, isDuplicate, DUPLICATE_THRESHOLD } from './lib/similarity';
export { detectDuplicates, explainPopularity } from './services/popularityService';

/** Point d'entrée unique utilisé par l'API et le serveur MCP. */
export function services(db: Db = getDb()) {
  seedIfEmpty(db); // le projet démarre même si on a oublié `npm run seed`

  const exhibitRepo = createExhibitRepo(db);
  const voteRepo = createVoteRepo(db);
  const decisionRepo = createDecisionRepo(db);

  return {
    exhibits: createExhibitService(exhibitRepo),
    popularity: createPopularityService(exhibitRepo, voteRepo, decisionRepo),
    corrections: createCorrectionService(db, exhibitRepo, decisionRepo),
  };
}

export type Services = ReturnType<typeof services>;
