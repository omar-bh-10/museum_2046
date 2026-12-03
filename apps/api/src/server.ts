import Fastify from 'fastify';
import cors from '@fastify/cors';
import fastifyStatic from '@fastify/static';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ZodError } from 'zod';
import { DecisionInput, ExhibitInput, SearchParams, VoteInput } from '@museum/shared';
import { services as createServices, type Services } from '@museum/core';
import { registerAssistant } from './routes/assistant';

type SearchQuery = {
  query?: string;
  roomId?: string;
  yearFrom?: string;
  yearTo?: string;
  minImpact?: string;
  limit?: string;
};

/** Build du front servi par l'API en production (un seul service à déployer). */
const WEB_DIST = fileURLToPath(new URL('../../web/dist/', import.meta.url));

export function buildServer(options: { logger?: boolean; services?: Services } = {}) {
  const app = Fastify({ logger: options.logger ?? true });

  app.register(cors, { origin: true });

  const svc = options.services ?? createServices();
  const { exhibits, popularity, corrections } = svc;

  // Erreurs de validation → 400, erreurs métier → leur code (404/409), le reste → 500
  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({ error: 'VALIDATION_ERROR', issues: err.issues });
    }
    const status = (err as { statusCode?: number }).statusCode ?? 500;
    if (status >= 500) req.log.error(err);
    return reply.code(status).send({ error: (err as Error).message });
  });

  app.get('/api/health', async () => ({ ok: true }));

  app.get<{ Querystring: SearchQuery }>(
    '/api/exhibits/search',
    async (req) => exhibits.search(SearchParams.parse(coerce(req.query))),
  );

  app.get<{ Params: { id: string } }>(
    '/api/exhibits/:id',
    async (req, reply) => {
      const exhibit = exhibits.get(req.params.id);
      return exhibit ?? reply.code(404).send({ error: 'NOT_FOUND' });
    },
  );

  app.post('/api/exhibits', async (req, reply) => {
    const input = ExhibitInput.parse(req.body);
    const dup = exhibits.findDuplicate(input.title, input.roomId);
    if (dup) return reply.code(409).send({ error: 'DUPLICATE', duplicateOf: dup });
    const created = exhibits.add(input, 'user');
    return reply.code(201).send(created);
  });

  app.post('/api/votes', async (req, reply) => {
    const { exhibitId, voterId } = VoteInput.parse(req.body);
    popularity.vote(exhibitId, voterId);
    return reply.code(201).send({ ok: true });
  });

  app.get('/api/popular', async () => popularity.explain());
  app.get('/api/corrections', async () => corrections.list());
  app.post('/api/corrections/scan', async () => corrections.scan());

  app.post<{ Params: { id: string } }>(
    '/api/corrections/:id/decision',
    async (req) => {
      const { decision, by, comment } = DecisionInput.parse(req.body);
      return corrections.decide(Number(req.params.id), decision, by, comment);
    },
  );

  app.get('/api/decisions', async () => corrections.history());

  registerAssistant(app, svc);

  // Production : sert le front React (SPA) si `npm run build` a été lancé
  if (existsSync(WEB_DIST)) {
    app.register(fastifyStatic, { root: WEB_DIST, wildcard: false });
    app.setNotFoundHandler((req, reply) =>
      req.url.startsWith('/api/')
        ? reply.code(404).send({ error: 'NOT_FOUND' })
        : reply.sendFile('index.html'),
    );
  }
  console.log('WEB_DIST =', WEB_DIST);
  console.log('WEB_DIST exists =', existsSync(WEB_DIST));
  console.log('API routes loaded');

  return app;
}

const coerce = (query: SearchQuery) => ({
  ...query,
  yearFrom: query.yearFrom ? Number(query.yearFrom) : undefined,
  yearTo: query.yearTo ? Number(query.yearTo) : undefined,
  minImpact: query.minImpact ? Number(query.minImpact) : undefined,
  limit: query.limit ? Number(query.limit) : undefined,
});
