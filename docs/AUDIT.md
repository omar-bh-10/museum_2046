# Audit de reprise : Nuit de l'Info, 3 décembre 2026

État initial : le projet **ne pouvait ni s'installer, ni compiler, ni démarrer**. Il manquait 26 fichiers de code, et 27 autres fichiers étaient vides.
État final : `npm run check` passe (0 erreur ESLint, 0 erreur TypeScript, 26 tests, couverture d'environ 98 %, build OK).

## P0 : bloquants (le projet ne démarre pas)

| # | Problème | Impact | Correctif |
|---|---|---|---|
| 1 | `node_modules/` est commité dans Git (12 448 fichiers), avec des binaires **Windows** (`@esbuild/win32-x64`, `rollup-win32`) | Sur Mac ou Linux, `vite` et `tsx` plantent : *esbuild for another platform*. Le dépôt est énorme. | `git rm -r --cached node_modules`, ajout d'un `.gitignore`, puis `npm install` |
| 2 | Aucun `package.json` dans `apps/*` et `packages/*` | Les workspaces sont vides. `@museum/shared` et `@museum/core` sont introuvables, donc aucun import ne fonctionne. | Un `package.json` par workspace (`exports` vers `src/index.ts`) |
| 3 | `packages/shared/src/index.ts` est vide. Les `export *` se trouvaient par erreur **à la fin de `explain.ts`**, qui s'exportait donc lui-même. | `import { ExhibitInput } from '@museum/shared'` est `undefined`. Il y a un import circulaire. | `index.ts` réexporte `rooms`, `exhibit`, `explain` et `vote` |
| 4 | `packages/core` n'a pas d'`index.ts` : `services()` n'existe pas | L'API et le serveur MCP plantent au démarrage | Ajout de `core/src/index.ts` avec une fabrique `services(db)` |
| 5 | Les fichiers `connection.ts`, `seed.ts`, les 3 repositories, `exhibitService.ts` et `correctionService.ts` sont vides | Il n'y a pas de base de données, pas de données, pas de logique métier | Fichiers écrits (better-sqlite3, mode WAL, chemin absolu) |
| 6 | `schema.sql` utilise `CREATE TABLE` sans `IF NOT EXISTS` | Le 2ᵉ démarrage échoue avec *table already exists* | Ajout de `IF NOT EXISTS` partout |
| 7 | L'API n'appelle jamais `listen()` (`buildServer()` est exporté mais jamais lancé) | Le serveur ne démarre pas | Ajout de `apps/api/src/index.ts` (port 3001) |
| 8 | `apps/web` n'a ni `index.html`, ni `main.tsx`, ni `vite.config.ts`, ni `tsconfig`, ni `Layout.tsx` (pourtant importé par le routeur). `App.tsx` et `providers.tsx` sont vides. | Le front ne peut pas être servi | Fichiers créés, avec un proxy Vite `/api` vers `:3001` |
| 9 | Ni Tailwind ni React n'étaient installés. `index.css` et `tokens.css` sont vides. | Aucune classe ne fonctionne. Les classes `btn-primary`, `text-muted`, `font-display`… n'existent pas. | Tailwind 4 (`@tailwindcss/vite`), tokens `@theme`, utilitaires `btn-primary`, `btn-ghost`, `card` et `eyebrow` |
| 10 | `tsconfig.base.json` et `eslint.config.js` sont **vides** (0 octet), et le script `typecheck` lance `tsc -b` sans `tsconfig.json` racine | `npm run lint` et `npm run typecheck` échouent, donc la CI est rouge | Configs complètes. `typecheck` est lancé par workspace. |
| 11 | `README.md` contient des **marqueurs de conflit Git** (`<<<<<<< HEAD`) | Le README est cassé sur GitHub | Conflit résolu, README complété |

## P1 : erreurs de code

| # | Fichier | Erreur | Impact | Correctif |
|---|---|---|---|---|
| 12 | `AIAssistant.tsx` | `event.preventEvent;` (propriété inexistante, et pas d'appel) | Le formulaire recharge la page : la question n'est jamais envoyée et la conversation est perdue | `event.preventDefault()` |
| 13 | `AIAssistant.tsx` | `import { FormEvent }` est un import de type sans `type` | Erreur TS avec `verbatimModuleSyntax` | `import { type FormEvent }` |
| 14 | L'API | `/api/assistant` n'existe pas | L'assistant affiche toujours « Assistant indisponible » | `routes/assistant.ts` : réponses construites à partir des fiches, sans LLM |
| 15 | `BrandakSlot.tsx` | Le fichier recopie l'objet `BRANDAK` **et** l'importe | *Import declaration conflicts with local declaration* : la compilation échoue | Copie supprimée |
| 16 | `Home.tsx` | `motion`, `Link`, `RoomsPreview` et `OnboardingModal` ne sont pas importés (et les deux composants n'existaient pas) | *ReferenceError* : la page d'accueil est blanche | Imports ajoutés, composants écrits dans `features/` |
| 17 | `DataVerification.tsx` | Aucun import (`useQuery`, `api`, `CorrectionCard`, `DecisionTimeline`), et `lib/api.ts` est vide | La page plante | `lib/api.ts` typé, composants écrits dans `features/explain.tsx` |
| 18 | `Museum.tsx` | N'envoie pas `limit` alors que l'API renvoie 10 résultats par défaut. Les réponses peuvent aussi arriver dans le désordre (*race condition*). | « Toutes les salles » n'affiche que 10 innovations sur 18. Des résultats obsolètes peuvent s'afficher. | `limit=50`, passage à `useQuery` (annulation et cache) |
| 19 | `ExhibitDetail.tsx` | L'identifiant du votant est dans `sessionStorage`, alors que le schéma prévoit `localStorage` | Chaque onglet crée un nouveau votant, donc les votes multiples sont indétectables | `localStorage` dans `features/votes.tsx` |
| 20 | `server.ts` | `POST /api/votes` et `/decision` ne valident pas le corps de la requête. Les `ZodError` renvoient une erreur 500. | Un vote sur une fiche inexistante donne une 500 au lieu d'une 404. Une requête mal formée donne une 500 au lieu d'une 400. | Schémas `VoteInput` et `DecisionInput`, gestionnaire d'erreurs (400/404/409) |
| 21 | `server.ts` | `POST /api/exhibits` ne vérifie pas les doublons (le serveur MCP, lui, le fait) | Le web peut recréer les doublons que le défi BGH doit combattre | Réponse 409 si un doublon probable existe |
| 22 | `popularityService.ts` | Les fusions en chaîne (A → B → C) ne sont pas suivies | Des votes sont attribués à une fiche déjà fusionnée | Fonction `resolve()` qui suit la chaîne |
| 23 | `router.tsx` | Pas de route 404, pas d'`errorElement` | Écran d'erreur brut de React Router | Page `NotFound` |
| 24 | `vitest.config.ts` | Aucun fichier de test, et le seuil s'appliquait à `apps/web` et à `.sql` | `vitest run` sort en code 1 (*No test files*). La couverture plante (*PARSE_ERROR*). | 26 tests (core et API), périmètre de couverture corrigé |
| 25 | `ci.yml` | L'étape Sonar échoue sans `SONAR_TOKEN` et avec l'organisation « TON_ORGANISATION » | La CI est toujours rouge | Étape Sonar conditionnelle. **À faire** : remplir `sonar-project.properties`. |
| 26 | `package.json` racine | Versions `"latest"` sur fastify et cors, dépendances serveur à la racine | Builds non reproductibles | Versions figées, dépendances déplacées dans chaque app |
| 27 | MCP | Chemin de la base relatif au dossier courant (implicite) | Lancé par un client MCP depuis un autre dossier, il crée une base vide ailleurs | `DB_PATH` absolu calculé depuis `import.meta.url` |

## Code mort supprimé
- `apps/api/src/routes/{exhibits,votes,corrections,explaint}.ts` : vides, et les routes sont déjà dans `server.ts` (`explaint` contenait en plus une faute de frappe).
- `apps/web/src/features/assistant.tsx` : vide, la logique est dans la page.
- `packages/core/src/lib/normalize.ts` : vide, `normalize()` est déjà dans `similarity.ts`.
- `docs/DESCISIONS.md` a été renommé `DECISIONS.md`.

## Reste à faire (non bloquant)
- Mettre la vraie organisation dans `sonar-project.properties` et ajouter le secret `SONAR_TOKEN`.
- Déployer (`npm run build && npm start`, un seul service Node ≥ 22).
- Compléter les sections « Démo » et « Équipe » du README.
