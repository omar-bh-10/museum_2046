PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS rooms (
  id          TEXT PRIMARY KEY,           -- 'energy','health','mobility','environment','ai','space'
  name        TEXT NOT NULL,
  tagline     TEXT NOT NULL,
  accent      TEXT NOT NULL               -- couleur néon de la salle
);

CREATE TABLE IF NOT EXISTS exhibits (
  id          TEXT PRIMARY KEY,           -- slug : 'fusion-grid-2038'
  room_id     TEXT NOT NULL REFERENCES rooms(id),
  title       TEXT NOT NULL,
  title_norm  TEXT NOT NULL,              -- normalisé (détection de doublon)
  year        INTEGER NOT NULL CHECK (year BETWEEN 2006 AND 2046),
  description TEXT NOT NULL,
  image_url   TEXT NOT NULL,
  impact      INTEGER NOT NULL CHECK (impact BETWEEN 1 AND 5),
  category    TEXT NOT NULL,              -- sous-catégorie libre (ex: 'fusion', 'chirurgie')
  merged_into TEXT REFERENCES exhibits(id), -- non NULL = doublon fusionné
  created_by  TEXT NOT NULL DEFAULT 'seed', -- 'seed' | 'user' | 'mcp'
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_exhibits_room ON exhibits(room_id);
CREATE INDEX IF NOT EXISTS idx_exhibits_norm ON exhibits(title_norm);

CREATE TABLE IF NOT EXISTS votes (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  exhibit_id  TEXT NOT NULL REFERENCES exhibits(id),
  voter_id    TEXT NOT NULL,              -- id anonyme (localStorage du navigateur)
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_votes_exhibit ON votes(exhibit_id);

-- Une correction PROPOSÉE par le système, à valider ou refuser par un humain
CREATE TABLE IF NOT EXISTS corrections (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  type        TEXT NOT NULL CHECK (type IN ('MERGE_DUPLICATE','DEDUP_VOTES')),
  payload     TEXT NOT NULL,              -- JSON : {sourceId, targetId, similarity} ou {voterId, exhibitId, removed}
  reason      TEXT NOT NULL,              -- phrase lisible : « pourquoi »
  status      TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','ACCEPTED','REJECTED')),
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Journal d'audit append-only : historique des décisions
CREATE TABLE IF NOT EXISTS decisions (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  correction_id INTEGER NOT NULL REFERENCES corrections(id),
  decision      TEXT NOT NULL CHECK (decision IN ('ACCEPTED','REJECTED')),
  decided_by    TEXT NOT NULL,
  comment       TEXT,
  decided_at    TEXT NOT NULL DEFAULT (datetime('now'))
);