import { beforeEach, describe, expect, it } from 'vitest';
import { openDb, seed, services } from '@museum/core';
import { buildServer } from '../src/server';

let app: ReturnType<typeof buildServer>;

beforeEach(() => {
  const db = openDb(':memory:');
  seed(db);
  app = buildServer({ logger: false, services: services(db) });
});

describe('API REST', () => {
  it('GET /api/health', async () => {
    const res = await app.inject('/api/health');
    expect(res.json()).toEqual({ ok: true });
  });

  it('GET /api/exhibits/search convertit les paramètres de requête', async () => {
    const res = await app.inject('/api/exhibits/search?roomId=space&yearFrom=2030&limit=5');
    expect(res.statusCode).toBe(200);
    expect(res.json().map((e: { id: string }) => e.id)).toEqual(['lunar-base-2039']);
  });

  it('GET /api/exhibits/search → 400 si un paramètre est invalide', async () => {
    const res = await app.inject('/api/exhibits/search?roomId=atlantis');
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe('VALIDATION_ERROR');
  });

  it('GET /api/exhibits/:id → 200 puis 404', async () => {
    expect((await app.inject('/api/exhibits/jwst-2021')).statusCode).toBe(200);
    expect((await app.inject('/api/exhibits/inconnu')).statusCode).toBe(404);
  });

  it('POST /api/exhibits crée une fiche et refuse un doublon (409)', async () => {
    const body = { title: 'Dessalement solaire', year: 2036, description: "De l'eau potable pour tous grâce au soleil.", imageUrl: '/rooms/environment.svg', impact: 4, category: 'eau', roomId: 'environment' };
    const created = await app.inject({ method: 'POST', url: '/api/exhibits', payload: body });
    expect(created.statusCode).toBe(201);
    const dup = await app.inject({ method: 'POST', url: '/api/exhibits', payload: body });
    expect(dup.statusCode).toBe(409);
  });

  it('POST /api/votes valide le corps et la fiche', async () => {
    expect((await app.inject({ method: 'POST', url: '/api/votes', payload: {} })).statusCode).toBe(400);
    expect((await app.inject({ method: 'POST', url: '/api/votes', payload: { exhibitId: 'x', voterId: 'visitor-1234' } })).statusCode).toBe(404);
    expect((await app.inject({ method: 'POST', url: '/api/votes', payload: { exhibitId: 'jwst-2021', voterId: 'visitor-1234' } })).statusCode).toBe(201);
  });

  it('scénario BGH complet : scan → décision → classement recalculé → historique', async () => {
    await app.inject({ method: 'POST', url: '/api/corrections/scan' });
    const corrections = (await app.inject('/api/corrections')).json() as { id: number; payload: { sourceId: string } }[];
    const flu = corrections.find((c) => c.payload.sourceId === 'universal-flu-vaccine-dup-2033')!;

    const bad = await app.inject({ method: 'POST', url: `/api/corrections/${flu.id}/decision`, payload: { decision: 'MAYBE', by: 'jury' } });
    expect(bad.statusCode).toBe(400);

    const ok = await app.inject({ method: 'POST', url: `/api/corrections/${flu.id}/decision`, payload: { decision: 'ACCEPTED', by: 'jury' } });
    expect(ok.json().status).toBe('ACCEPTED');
    const again = await app.inject({ method: 'POST', url: `/api/corrections/${flu.id}/decision`, payload: { decision: 'ACCEPTED', by: 'jury' } });
    expect(again.statusCode).toBe(409);

    const popular = (await app.inject('/api/popular')).json();
    expect(popular.winnerChangedByCorrection).toBe(true);
    expect((await app.inject('/api/decisions')).json()).toHaveLength(1);
  });

  it('POST /api/assistant répond à partir des fiches', async () => {
    const ask = async (message: string) => (await app.inject({ method: 'POST', url: '/api/assistant', payload: { message } })).json();
    expect((await ask('Quelle innovation est la plus populaire ?')).answer).toContain('Traduction universelle');
    expect((await ask('Parle-moi de la salle Espace')).exhibits.length).toBeGreaterThan(0);
    expect((await ask('en 2038')).answer).toContain('fusion');
    expect((await ask('les années 2020')).exhibits.length).toBeGreaterThan(2);
    expect((await ask('vaccin')).exhibits[0].title).toMatch(/Vaccin/);
    expect((await ask('xyzzy')).exhibits).toEqual([]);
    expect((await ask('en 2007')).exhibits).toEqual([]);
  });
});
