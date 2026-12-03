# Serveur MCP — Museum 2046

Transport **stdio**. Il partage la base SQLite avec l'API (mode WAL).

## Outils
| Outil | Entrée | Sortie |
|---|---|---|
| `search_exhibit` | `query` (string), `roomId?`, `yearFrom?`, `yearTo?`, `minImpact?` (1-5), `limit?` (1-50, défaut 10) | liste de fiches |
| `get_exhibit` | `id` | fiche complète ou erreur |
| `add_exhibit` | `title`, `year` (2006-2046), `description`, `imageUrl`, `impact`, `category`, `roomId` | fiche créée, ou **erreur si doublon probable** dans la salle |
| `explain_ranking` | — | classement + « Pourquoi ce résultat ? » |

## Lancer / tester
```bash
npm run mcp                                   # démarre en stdio
npx @modelcontextprotocol/inspector npm run mcp   # interface de test
```

## Configuration client (ex. Claude Desktop, `claude_desktop_config.json`)
Remplacer le chemin par le chemin absolu du dépôt :
```json
{
  "mcpServers": {
    "museum-2046": {
      "command": "npx",
      "args": ["tsx", "/CHEMIN/ABSOLU/museum_2046/apps/mcp/src/index.ts"]
    }
  }
}
```

## Exemple de conversation
> « Ajoute au musée le dessalement solaire de 2036, salle Environnement. »
> → `search_exhibit({ query: "dessalement" })` → rien → `add_exhibit({...})` → fiche créée.
> « Ajoute le télescope James Webb. » → `add_exhibit` refuse : *Doublon probable de « Télescope James Webb » (id: jwst-2021)*.

⚠️ En stdio, `stdout` est réservé au protocole : ne jamais utiliser `console.log` dans `apps/mcp` ni dans `packages/core` (utiliser `console.error`).
