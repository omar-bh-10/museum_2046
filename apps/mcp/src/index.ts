import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { ExhibitInput, RoomId } from '@museum/shared';
import { services } from '@museum/core';

// ⚠️ stdio : stdout est réservé au protocole MCP → aucun console.log ici (utiliser console.error).
const { exhibits, popularity } = services();
const server = new McpServer({ name: 'museum-2046', version: '1.0.0' });

const text = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] });
const error = (msg: string) => ({ isError: true, content: [{ type: 'text' as const, text: msg }] });

server.registerTool(
  'search_exhibit',
  {
    title: 'Rechercher une innovation',
    description: 'Recherche des innovations du Museum 2046 (2006-2046) par mot-clé, salle, période ou impact.',
    inputSchema: {
      query: z.string().describe('Mots-clés (titre, description, catégorie)'),
      roomId: RoomId.optional(),
      yearFrom: z.number().int().optional(),
      yearTo: z.number().int().optional(),
      minImpact: z.number().int().min(1).max(5).optional(),
      limit: z.number().int().min(1).max(50).default(10),
    },
  },
  async (args) => text(exhibits.search(args)),
);

server.registerTool(
  'get_exhibit',
  {
    title: 'Consulter une innovation',
    description: 'Retourne la fiche complète d\'une innovation à partir de son identifiant.',
    inputSchema: { id: z.string().min(1) },
  },
  async ({ id }) => {
    const e = exhibits.get(id);
    return e ? text(e) : error(`Innovation introuvable : ${id}`);
  },
);

server.registerTool(
  'add_exhibit',
  {
    title: 'Ajouter une innovation',
    description: 'Ajoute une innovation. Refuse si un doublon probable existe dans la même salle.',
    inputSchema: ExhibitInput.shape,
  },
  async (args) => {
    const dup = exhibits.findDuplicate(args.title, args.roomId);
    if (dup) return error(`Doublon probable de « ${dup.title} » (id: ${dup.id}). Utilise get_exhibit.`);
    return text(exhibits.add(args, 'mcp'));
  },
);

server.registerTool(
  'explain_ranking',
  {
    title: 'Expliquer le classement',
    description: 'Classement des innovations les plus populaires avec le « Pourquoi ce résultat ? » (votes bruts, doublons retirés, fusions validées).',
    inputSchema: {},
  },
  async () => text(popularity.explain()),
);

await server.connect(new StdioServerTransport());
console.error('Museum 2046 MCP prêt (stdio)');