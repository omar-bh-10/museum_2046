import type { FastifyInstance } from 'fastify';
import { AssistantInput, ROOMS, type Exhibit } from '@museum/shared';
import { normalize, type Services } from '@museum/core';

/**
 * Guide du musée « sans LLM » : il répond uniquement à partir des fiches de la base.
 * Pas de clé d'API, pas d'hallucination, réponse instantanée (sobriété numérique).
 */
const STOP_WORDS = new Set(
  ('le la les un une des de du d l et ou en au aux a à quel quelle quels quelles qui que quoi est sont '
    + 'sur pour par avec dans ce cette ces il elle on je tu nous vous me moi te parle parler dis dire montre '
    + 'quoi comment pourquoi y a t innovation innovations musee 2046 salle salles').split(' '),
);

const brief = (e: Exhibit) => ({ id: e.id, title: e.title, year: e.year });
const line = (e: Exhibit) => `• ${e.title} (${e.year})`;

export function answer(message: string, { exhibits, popularity }: Services) {
  const text = normalize(message);

  // 1. Classement / popularité / « pourquoi ce résultat ? »
  if (/(populaire|classement|gagn|vote|top|prefer)/.test(text)) {
    const p = popularity.explain();
    const top = p.ranking.slice(0, 3).map((r, i) => `${i + 1}. ${r.title} — ${r.finalVotes} vote(s)`);
    return {
      answer: `${p.summary}\n\n${top.join('\n')}\n\nLe détail du calcul est visible sur la page « Populaires ».`,
      exhibits: p.ranking.slice(0, 3).map((r) => ({ id: r.exhibitId, title: r.title, year: null })),
    };
  }

  // 2. Une salle citée
  const room = ROOMS.find((r) => text.includes(normalize(r.name)) || text.split(' ').includes(r.id));
  if (room) {
    const list = exhibits.search({ roomId: room.id, limit: 10 });
    return {
      answer: `Salle ${room.name} — ${room.tagline}.\n${list.map(line).join('\n')}`,
      exhibits: list.map(brief),
    };
  }

  // 3. Une année ou une décennie (« en 2030 », « années 2020 »)
  const year = text.match(/\b(20[0-4]\d)\b/)?.[1];
  if (year) {
    const y = Number(year);
    const decade = /annee?s/.test(text);
    const list = exhibits.search({ yearFrom: y, yearTo: decade ? y + 9 : y, limit: 10 });
    return list.length
      ? { answer: `Voici ce que l'Humanité a accompli ${decade ? `dans les années ${y}` : `en ${y}`} :\n${list.map(line).join('\n')}`, exhibits: list.map(brief) }
      : { answer: `Aucune innovation n'est encore exposée pour ${y}. Essaie une autre année entre 2006 et 2046.`, exhibits: [] };
  }

  // 4. Recherche par mots-clés (au moins un mot significatif)
  const words = text.split(' ').filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  const scored = new Map<string, { e: Exhibit; score: number }>();
  for (const w of words) {
    for (const e of exhibits.search({ query: w, limit: 50 })) {
      const cur = scored.get(e.id) ?? { e, score: 0 };
      cur.score++;
      scored.set(e.id, cur);
    }
  }
  const best = [...scored.values()].sort((a, b) => b.score - a.score || b.e.impact - a.e.impact).slice(0, 3);

  if (best.length) {
    const [first] = best;
    return {
      answer: `${first.e.title} (${first.e.year}) : ${first.e.description}`
        + (best.length > 1 ? `\n\nÀ voir aussi :\n${best.slice(1).map(({ e }) => line(e)).join('\n')}` : ''),
      exhibits: best.map(({ e }) => brief(e)),
    };
  }

  return {
    answer: "Je n'ai rien trouvé à ce sujet dans le musée. Essaie un thème (énergie, santé, espace…), "
      + 'une année (« en 2038 ») ou demande « quelle innovation est la plus populaire ? ».',
    exhibits: [],
  };
}

export function registerAssistant(app: FastifyInstance, services: Services) {
  app.post('/api/assistant', async (req) => answer(AssistantInput.parse(req.body).message, services));
}
