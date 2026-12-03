# Architecture

Monorepo npm workspaces, TypeScript partout, aucune étape de build pour les packages internes (`exports` pointe sur `src/index.ts`, exécutés par `tsx` côté Node et par Vite côté front).

```
apps/
  web/     React 19, React Router 7 (pages lazy), TanStack Query, Tailwind 4, motion
  api/     Fastify 5 : routes REST, validation Zod, sert apps/web/dist en production
  mcp/     Serveur MCP (stdio) qui réutilise les mêmes services que l'API
packages/
  shared/  Schémas Zod + types partagés (ROOMS sans dépendance Zod pour le front)
  core/    db (SQLite, schema, seed) → repositories (SQL) → services (métier) → index.services()
```

## Règles de dépendance
- `apps/*` peuvent importer `@museum/core` et `@museum/shared`.
- `@museum/core` n'importe que `@museum/shared`.
- Le front n'importe que `@museum/shared` (types + `ROOMS`) et appelle l'API via `/api`.
- Les services sont créés par `services(db)` : on injecte une base `:memory:` dans les tests.

## Flux d'une correction (BGH)
1. `POST /api/corrections/scan` → `detectDuplicates()` compare les titres normalisés (Jaccard ≥ 0,7, même salle).
2. Une ligne `corrections` (PENDING) est créée avec une raison lisible.
3. `POST /api/corrections/:id/decision` → transaction : statut, ligne `decisions`, `merged_into` si acceptée.
4. `GET /api/popular` recalcule tout à la volée : votes en double retirés (règle automatique) + fusions acceptées uniquement.

## Base de données
Fichier `data/museum.db` (chemin absolu calculé, surchargeable par `MUSEUM_DB`). Mode WAL pour que l'API et le serveur MCP puissent l'utiliser en même temps. Remplie automatiquement au premier lancement.
