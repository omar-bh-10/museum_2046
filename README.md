# 🏛️ Museum 2046 : Les réussites de l'Humanité

[![CI](https://github.com/omar-bh-10/museum_2046/actions/workflows/ci.yml/badge.svg)](https://github.com/omar-bh-10/museum_2046/actions/workflows/ci.yml)

> Tu reviens de 2046. Découvre ce que l'Humanité a accompli entre 2006 et 2046.

![Capture Home](docs/screens/home.webp)

---

## 1. Concept

Museum 2046 est un musée numérique du futur qui présente les grandes réussites de l'Humanité entre 2006 et 2046.

Le musée est organisé en 6 salles thématiques :
- ⚡ Énergie
- 🏥 Santé
- 🚗 Mobilité
- 🌍 Environnement
- 🤖 Intelligence artificielle
- 🚀 Espace

Le projet présente 18 innovations réparties sur cette période.

Les visiteurs peuvent voter pour leurs innovations préférées. Le classement reste **explicable et transparent** grâce à plusieurs mécanismes :

- Détection et suppression des votes en double.
- Détection des innovations similaires.
- Fusion des doublons après validation humaine.
- Conservation de l'historique des décisions.

## 2. Démonstration en ligne

🎯 **Accéder à Museum 2046 :**

### 🌐 Application en ligne

👉 https://museum-2046x.onrender.com/

L'application est hébergée sur Render et accessible directement depuis un navigateur, sans installation.

### 📱 Accès rapide avec QR Code

Scannez ce QR code pour accéder directement à la démonstration :

![QR Code Museum 2046](docs/museum-2046-qr-code.png)

### 👥 Équipe

- Michée Basolua
- Mohamed Omar Ben Hammouda
- Madigbe Fofana

### Parcours de démonstration pour le jury (2 minutes)

1. Accéder à la page d'accueil.
2. Suivre l'onboarding.
3. Ouvrir la section **Vérification**.
4. Cliquer sur « Lancer l'analyse ».
5. Valider la fusion proposée pour les fiches « Vaccin… ».
6. Accéder à la section **Populaires**.
7. Observer le changement de classement et consulter le panneau « Pourquoi ce résultat ? ».

Ce parcours permet de découvrir concrètement le système de détection des doublons, la validation humaine et l'explicabilité du classement.

## 3. Démarrage rapide

### Prérequis

- Node.js ≥ 22.12
- npm

### Installation

```bash
npm install
```

### Initialisation des données

```bash
npm run seed
```

Cette commande est optionnelle : la base de démonstration est automatiquement remplie au premier lancement si nécessaire.

### Lancement en développement

```bash
npm run dev
```

Les services sont accessibles aux adresses suivantes :

- Frontend : http://localhost:5173
- API : http://localhost:3001

### Production

Pour compiler et démarrer l'application avec un seul service :

```bash
npm run build
npm start
```

L'API Fastify sert également le frontend React compilé sur le port configuré par la variable d'environnement `PORT` (3001 par défaut).

### Commandes disponibles

| Commande | Rôle |
|---|---|
| `npm run dev` | Lance le frontend et le backend |
| `npm run build` | Compile les applications |
| `npm start` | Démarre le serveur de production |
| `npm run check` | Lint, typecheck, tests et build |
| `npm run test:coverage` | Tests et couverture de code |
| `npm run mcp` | Lance le serveur MCP (stdio) |
| `npm run seed` | Initialise les données de démonstration |

## 4. Architecture

```mermaid
flowchart LR
    web[apps/web<br/>React 19 + Vite + Tailwind 4] -->|/api| api[apps/api<br/>Fastify 5]
    api --> core[packages/core<br/>Services + repositories]
    mcp[apps/mcp<br/>Serveur MCP stdio] --> core
    core --> db[(SQLite<br/>data/museum.db)]
    web -.types.-> shared[packages/shared<br/>Schémas Zod]
    api -.-> shared
    core -.-> shared
```

### Organisation du projet

- `apps/web` : interface utilisateur React.
- `apps/api` : serveur backend Fastify et API REST.
- `apps/mcp` : serveur MCP utilisant les services du projet.
- `packages/core` : logique métier, services et repositories.
- `packages/shared` : schémas de validation et types partagés.

**Règle d'architecture :**

`apps/*` → `packages/core` → `packages/shared`

Le frontend n'importe jamais directement `core`.

Documentation complémentaire : [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## 5. Défis relevés

| Défi | Réalisation | Où regarder |
|---|---|---|
| Toyota | CI GitHub Actions (lint, typecheck, tests, build, Sonar), couverture ≈ 98 %, architecture en couches | `.github/`, `sonar-project.properties`, `*/tests` |
| BGH | Explicabilité du classement, détection de doublons, validation humaine et historique | `popularityService.ts`, `correctionService.ts`, pages Populaires et Vérification |
| MCP | Serveur MCP avec `search_exhibit`, `get_exhibit`, `add_exhibit` et `explain_ranking` | `apps/mcp`, [docs/MCP.md](docs/MCP.md) |
| Brandak | Design issu du kit Brandak N2I 2026 : bleu nuit, lune dorée, Manrope, illustrations et `BrandakSlot` | `components/brand`, `styles/tokens.css`, `public/brandak/` |

## 6. Explicabilité : « Pourquoi ce résultat ? »

Museum 2046 ne se contente pas d'afficher un classement. Il permet également de comprendre pourquoi une innovation occupe une position particulière.

Le mécanisme repose sur plusieurs étapes :

1. Normalisation des titres.
2. Calcul de similarité de Jaccard (seuil de 0,7, même salle).
3. Proposition de fusion des doublons.
4. Validation humaine.
5. Enregistrement dans un journal d'audit.
6. Recalcul du classement.

### Exemple de la base de démonstration

Avant correction :
- « Traduction universelle » arrive en tête.
- 6 votes bruts, dont 3 provenant du même votant.
- 4 votes sont retenus après suppression des doublons.

Après validation :
- Les deux fiches « Vaccin ARNm universel » sont fusionnées.
- Le vaccin obtient 5 votes.
- Il prend la tête du classement.

Le panneau « Pourquoi ce résultat ? » explique le changement.

## 7. Serveur MCP

Le projet intègre un serveur MCP (Model Context Protocol) permettant d'exposer certaines fonctionnalités du musée à des outils compatibles.

Outils disponibles :

| Outil | Description |
|---|---|
| `search_exhibit` | Recherche des innovations |
| `get_exhibit` | Récupération d'une fiche |
| `add_exhibit` | Ajout d'une innovation avec contrôle des doublons |
| `explain_ranking` | Explication du classement |

Documentation : [docs/MCP.md](docs/MCP.md).

## 8. API REST

L'application expose plusieurs endpoints REST.

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | Vérification de l'état du serveur |
| GET | `/api/exhibits/search?query&roomId&yearFrom&yearTo&minImpact&limit` | Recherche des innovations |
| GET | `/api/exhibits/:id` | Récupération d'une fiche |
| POST | `/api/exhibits` | Ajout d'une innovation (409 si doublon probable) |
| POST | `/api/votes` | Enregistrement d'un vote |
| GET | `/api/popular` | Classement et explication |
| GET | `/api/corrections` | Liste des corrections proposées |
| POST | `/api/corrections/scan` | Analyse des doublons |
| POST | `/api/corrections/:id/decision` | Validation ou rejet d'une correction |
| GET | `/api/decisions` | Historique des décisions |
| POST | `/api/assistant` | Assistant basé sur les fiches du musée |

### Gestion des erreurs

- `400` : erreur de validation (Zod).
- `404` : ressource introuvable.
- `409` : conflit ou doublon.
- `500` : erreur interne du serveur.

## 9. Modèle de données

Le modèle de données repose sur les relations suivantes :

- `rooms` 1—n `exhibits`
- `exhibits` 1—n `votes`
- `corrections` 1—n `decisions`

Les décisions sont conservées dans un historique append-only afin de garantir la traçabilité.

Schéma : [packages/core/src/db/schema.sql](packages/core/src/db/schema.sql).

## 10. Qualité et tests

Le projet intègre plusieurs outils pour garantir la qualité du code :

- ESLint avec `typescript-eslint` et `react-hooks`.
- TypeScript en mode strict.
- Vitest pour les tests unitaires et d'intégration.
- Tests API avec `app.inject`.
- GitHub Actions pour l'intégration continue.
- SonarCloud pour l'analyse de qualité du code.

La couverture annoncée est d'environ 98 %.

Le Quality Gate SonarCloud est activé lorsque le secret `SONAR_TOKEN` est configuré.

## 11. Design System

Le design de Museum 2046 repose sur une identité visuelle inspirée du futur et des musées numériques.

### Palette de couleurs

| Couleur | Code | Utilisation |
|---|---|---|
| Bleu nuit | `#152552` | Couleur principale |
| Bleu | `#1E42A8` | Éléments interactifs |
| Or | `#EAC030` | Éléments décoratifs |
| Fond clair | `#F7F8FC` | Arrière-plan |

### Technologies et composants

- Manrope et Geist Mono auto-hébergées.
- Button
- Card
- Badge
- Modal (`<dialog>` natif)
- ImpactMeter
- Sparkle

Tokens : `apps/web/src/styles/tokens.css`.

## 12. Accessibilité et éco-conception

Le projet prend en compte plusieurs principes d'accessibilité et d'éco-conception :

- Lien d'évitement.
- Focus visible.
- Attribut `aria-live` sur les résultats.
- Utilisation de modales natives.
- Contrastes conformes au niveau AA.
- Respect de `prefers-reduced-motion`.
- Chargement des pages à la demande.
- Polices limitées aux caractères latins et auto-hébergées.
- Images WebP/SVG optimisées.
- Assistant fonctionnant sans LLM distant.

## 13. Limites et perspectives

Certaines fonctionnalités pourront être améliorées dans de futures versions :

- Absence d'authentification réelle (le jury est simulé).
- SQLite en mode mono-instance.
- Assistant basé sur des règles.
- Une illustration par salle.

Ces limites constituent des pistes d'évolution pour les prochaines versions du projet.

## 14. Équipe et licences

### Équipe

| Membre | Rôle | Défis portés |
|---|---|---|
| **Michée Basolua** | Front-end et design (React, Tailwind, accessibilité) | Brandak |
| **Mohamed Omar Ben Hammouda** | Qualité, DevOps et serveur MCP (CI, SonarCloud, déploiement) | Toyota, MCP |
| **Madigbe Fofana** | Données, explicabilité et pitch (contenu, scénario de démonstration, documentation) | BGH |

### Licences

- Code : licence MIT à confirmer.
- Illustrations : kit Brandak « Nuit de l'Info · Défi kit ».
- Icônes : Lucide (ISC).
- Polices : Manrope et Geist Mono (OFL).

---

## 🚀 Essayez Museum 2046 !

**L'avenir de l'Humanité mérite d'être découvert.**

🌐 [Accéder à Museum 2046](https://museum-2046x.onrender.com/)

📱 Scannez le QR code disponible dans la section Démonstration en ligne pour découvrir le musée depuis votre téléphone.