<<<<<<< HEAD
# 🏛️ Museum 2046 : Les réussites de l'Humanité
[![CI](https://github.com/omar-bh-10/museum_2046/actions/workflows/ci.yml/badge.svg)](https://github.com/omar-bh-10/museum_2046/actions/workflows/ci.yml)

> Tu reviens de 2046. Découvre ce que l'Humanité a accompli entre 2006 et 2046.

![Capture Home](docs/screens/home.webp)

## 1. Concept
Un musée numérique du futur : 6 salles (Énergie, Santé, Mobilité, Environnement, IA, Espace), 18 innovations de 2006 à 2046.
Les visiteurs votent, et le classement reste **explicable** : votes en double retirés, doublons fusionnés après validation humaine, historique des décisions.

## 2. Démo
- Lien : _à compléter_
- Équipe : Michée Basolua, Mohamed Omar Ben Hammouda, Madigbe Fofana
- Parcours jury (2 min) : Accueil → onboarding → **Vérification** → « Lancer l'analyse » → Valider la fusion « Vaccin… » → **Populaires** : le gagnant change et le panneau « Pourquoi ce résultat ? » l'explique.

## 3. Démarrage rapide
Prérequis : Node.js ≥ 22.12 (`nvm use`).
```bash
npm install          # ne jamais committer node_modules
npm run seed         # (optionnel) réinitialise la base de démo — sinon remplie automatiquement au 1er lancement
npm run dev          # API http://localhost:3001 + front http://localhost:5173
```
Production (un seul service) : `npm run build && npm start` → l'API sert aussi le front sur le port `PORT` (3001 par défaut).

| Commande | Rôle |
|---|---|
| `npm run check` | lint + typecheck + tests + build (à lancer avant chaque push) |
| `npm run test:coverage` | tests + couverture (seuils 80 % lignes/fonctions, 70 % branches) |
| `npm run mcp` | serveur MCP (stdio) |

## 4. Architecture
```mermaid
flowchart LR
  web[apps/web<br/>React 19 + Vite + Tailwind 4] -->|/api| api[apps/api<br/>Fastify 5]
  api --> core[packages/core<br/>services + repositories]
  mcp[apps/mcp<br/>serveur MCP stdio] --> core
  core --> db[(SQLite<br/>data/museum.db)]
  web -.types.-> shared[packages/shared<br/>schémas Zod]
  api -.-> shared
  core -.-> shared
```
Règle : `apps/*` → `packages/core` → `packages/shared`. Le front n'importe **jamais** `core`. Détails : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 5. Défis relevés
| Défi | Ce que nous avons fait | Où regarder |
|---|---|---|
| Toyota | CI GitHub Actions (lint, typecheck, tests, build, Sonar), couverture ≈ 98 %, architecture en couches | `.github/`, `sonar-project.properties`, `*/tests` |
| BGH | « Pourquoi ce résultat ? », détection de doublons, validation humaine, historique | `popularityService.ts`, `correctionService.ts`, pages Populaires et Vérification |
| MCP | Serveur MCP : `search_exhibit`, `get_exhibit`, `add_exhibit` (anti-doublon), `explain_ranking` | `apps/mcp`, [docs/MCP.md](docs/MCP.md) |
| Brandak | Design issu du kit Brandak N2I 2026 : bleu nuit, lune dorée, Manrope, illustrations, `BrandakSlot` | `components/brand`, `styles/tokens.css`, `public/brandak/` |

## 6. « Pourquoi ce résultat ? » (BGH)
normalisation des titres → similarité de Jaccard (seuil 0,7, même salle) → **proposition** de fusion → **validation humaine** → journal d'audit → recalcul.
Exemple de la base de démo : sans correction « Traduction universelle » gagne (6 votes bruts dont 3 du même votant → 4 retenus). Après validation de la fusion des deux fiches « Vaccin ARNm universel », le vaccin passe à 5 votes et prend la tête.

## 7. Serveur MCP
Voir [docs/MCP.md](docs/MCP.md).

## 8. API REST
| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | santé |
| GET | `/api/exhibits/search?query&roomId&yearFrom&yearTo&minImpact&limit` | recherche |
| GET | `/api/exhibits/:id` | fiche |
| POST | `/api/exhibits` | ajout (409 si doublon probable) |
| POST | `/api/votes` | `{ exhibitId, voterId }` |
| GET | `/api/popular` | classement + explication |
| GET | `/api/corrections` · POST `/api/corrections/scan` | corrections proposées |
| POST | `/api/corrections/:id/decision` | `{ decision: ACCEPTED\|REJECTED, by, comment? }` |
| GET | `/api/decisions` | journal des décisions |
| POST | `/api/assistant` | `{ message }` → réponse construite à partir des fiches |

Erreurs : 400 validation (Zod), 404 introuvable, 409 conflit.

## 9. Modèle de données
`rooms` 1—n `exhibits` 1—n `votes` ; `corrections` 1—n `decisions` (append-only). Voir [schema.sql](packages/core/src/db/schema.sql).

## 10. Qualité
ESLint (typescript-eslint + react-hooks), TypeScript strict, Vitest (unitaires core + intégration API via `app.inject`), quality gate SonarCloud (activé dès que le secret `SONAR_TOKEN` est défini).

## 11. Design System
Tokens dans `apps/web/src/styles/tokens.css` : bleu nuit `#152552`, bleu `#1E42A8`, or `#EAC030` (décoratif uniquement), fond `#F7F8FC`. Manrope + Geist Mono auto-hébergées. Composants : `Button`, `Card`, `Badge`, `Modal` (`<dialog>` natif), `ImpactMeter`, `Sparkle`.

## 12. Accessibilité & éco-conception
Lien d'évitement, focus visible, `aria-live` sur les résultats, modale native, contrastes AA, `prefers-reduced-motion` respecté.
Pages chargées à la demande, polices latin uniquement et auto-hébergées, images WebP/SVG (< 100 Ko au total), assistant sans LLM distant.

## 13. Limites et perspectives
Pas d'authentification (le « jury » est simulé), SQLite mono-instance, assistant à base de règles, une illustration par salle.

## 14. Équipe & licences
| Membre | Rôle | Défis portés |
|---|---|---|
| **Michée Basolua** | Front-end et design (React, Tailwind, accessibilité) | Brandak |
| **Mohamed Omar Ben Hammouda** | Qualité, DevOps et serveur MCP (CI, SonarCloud, déploiement) | Toyota, MCP |
| **Madigbe Fofana** | Données, explicabilité et pitch (contenu, scénario de démo, documentation) | BGH |

Code sous licence libre (_MIT à confirmer_). Illustrations : kit Brandak « Nuit de l'Info · Défi kit ». Icônes Lucide (ISC). Polices Manrope et Geist Mono (OFL).
=======
# museum_2046
>>>>>>> 5392341e94b03464d459d571888bbd220986558b
