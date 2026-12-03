import Database from 'better-sqlite3';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export type Db = Database.Database;

const HERE = dirname(fileURLToPath(import.meta.url));
/** Racine du monorepo (packages/core/src/db → ../../../..). */
const ROOT = join(HERE, '..', '..', '..', '..');

/**
 * Chemin ABSOLU de la base : indispensable pour le serveur MCP,
 * qui est lancé par le client (Claude Desktop…) depuis un autre dossier.
 */
export const DB_PATH = process.env.MUSEUM_DB ?? join(ROOT, 'data', 'museum.db');

const SCHEMA = readFileSync(join(HERE, 'schema.sql'), 'utf8');

/** Ouvre la base (fichier ou ':memory:' pour les tests) et applique le schéma. */
export function openDb(path: string = DB_PATH): Db {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma('journal_mode = WAL'); // API + MCP peuvent lire/écrire en même temps
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}

let shared: Db | null = null;

/** Connexion partagée du processus (API ou MCP). */
export function getDb(): Db {
  shared ??= openDb();
  return shared;
}
