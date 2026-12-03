# Décisions techniques (ADR courts)

| # | Décision | Pourquoi |
|---|---|---|
| 1 | SQLite via `better-sqlite3` | Zéro serveur à installer, synchrone et rapide, suffisant pour une nuit. |
| 2 | Packages internes consommés en TypeScript source | Pas de build intermédiaire → moins de pièges pendant la nuit. |
| 3 | Zod partagé front/back/MCP | Un seul schéma = validation API + `inputSchema` MCP + types front. |
| 4 | Les corrections sont *proposées*, jamais appliquées seules | Exigence BGH : l'humain décide, le système explique. |
| 5 | Dédoublonnage des votes automatique, fusion des fiches manuelle | « 1 visiteur = 1 vote » est une règle sans ambiguïté ; fusionner deux fiches est un jugement. |
| 6 | Assistant à base de règles (pas de LLM) | Pas de clé d'API, aucune invention, sobriété (défi éco-conception). |
| 7 | L'API sert le build du front en production | Un seul service à héberger pour « être en ligne à la fin de la nuit ». |
| 8 | Design Brandak (clair, bleu nuit, or) au lieu du thème néon initial | Cohérence avec le kit officiel du défi Brandak, meilleurs contrastes. |
| 9 | `node_modules` retiré de Git + `.gitignore` | Il contenait des binaires Windows : `vite`/`tsx` plantaient sur Mac/Linux. |
