import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import type { Explanation } from '@museum/shared';
import { Badge } from '../components/ui/Badge';
import { Sparkle } from '../components/ui/Sparkle';
import { WhyPanel } from '../features/explain';

type Popularity = Explanation; // type partagé avec l'API (@museum/shared)

export default function PopularInnovations() {
  const [popularity, setPopularity] = useState<Popularity | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/popular')
      .then(async (response) => {
        if (!response.ok) throw new Error('Impossible de charger le classement');
        return response.json() as Promise<Popularity>;
      })
      .then(setPopularity)
      .catch((cause: Error) => setError(cause.message));
  }, []);

  if (error) {
    return <main className="mx-auto max-w-5xl px-6 py-12"><p className="text-danger">{error}</p></main>;
  }

  if (!popularity) {
    return <main className="mx-auto max-w-5xl px-6 py-12"><p className="text-muted">Chargement…</p></main>;
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow">Classement des visiteurs</p>
      <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">Innovations populaires</h1>

      {popularity.winner ? (
        <section className="relative mt-10 overflow-hidden rounded-4xl bg-navy p-8 text-white shadow-lift md:p-12">
          <Sparkle className="absolute right-10 top-10 h-10 w-10 animate-twinkle text-gold" />
          <Sparkle className="absolute bottom-10 right-32 h-5 w-5 text-white/60" />
          <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-gold">
            <Trophy className="h-4 w-4" aria-hidden="true" />En tête du classement
          </p>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold md:text-4xl">{popularity.winner.title}</h2>
          <p className="mt-4 text-5xl font-extrabold">{popularity.winner.finalVotes}<span className="ml-2 text-lg font-semibold text-white/70">vote(s) retenu(s)</span></p>
          <Link to={`/exhibit/${popularity.winner.exhibitId}`} className="mt-8 inline-flex rounded-full bg-white px-6 py-3 font-semibold text-navy hover:bg-gold-50">
            Voir la fiche
          </Link>
        </section>
      ) : (
        <p className="mt-8 text-muted">Aucune innovation n’a encore reçu de vote.</p>
      )}

      <div className="mt-8">
        <WhyPanel data={popularity} />
      </div>

      <h2 className="mt-14 text-2xl font-bold">Classement complet</h2>
      <ol className="mt-6 space-y-3">
        {popularity.ranking.map((item, index) => (
          <li key={item.exhibitId} className="card flex items-center gap-4 p-4 md:p-5">
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl font-mono font-medium ${index === 0 ? 'bg-gold text-navy' : 'bg-canvas'}`}>
              {index + 1}
            </span>

            <Link to={`/exhibit/${item.exhibitId}`} className="min-w-0 flex-1 font-bold hover:text-blue">
              {item.title}
            </Link>

            <div className="text-right">
              <p className="font-bold">{item.finalVotes} vote(s)</p>
              {item.rawVotes !== item.finalVotes && (
                <p className="text-xs text-muted">
                  {item.rawVotes} brut(s), {item.duplicateVotesRemoved} doublon(s) retiré(s)
                </p>
              )}
              {item.mergedFrom.length > 0 && (
                <Badge tone="gold" className="mt-1">+ {item.mergedFrom.length} fiche(s) fusionnée(s)</Badge>
              )}
            </div>
          </li>
        ))}
      </ol>
    </main>
  );
}
