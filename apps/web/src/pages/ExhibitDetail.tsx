import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Heart } from 'lucide-react';
import { api } from '../lib/api';
import { Badge } from '../components/ui/Badge';
import { ImpactMeter } from '../components/ui/ImpactMeter';
import { roomName } from '../features/rooms';
import { useVote } from '../features/votes';

export default function ExhibitDetail() {
  const { id } = useParams();
  const { data: exhibit, error } = useQuery({
    queryKey: ['exhibit', id],
    queryFn: () => api.exhibit(id!),
    enabled: !!id,
  });
  const { voted, vote, pending, error: voteError } = useVote(exhibit?.id);

  if (error) {
    return <main className="mx-auto max-w-5xl px-6 py-12"><p className="text-danger">Innovation introuvable : {error.message}</p></main>;
  }

  if (!exhibit) {
    return <main className="mx-auto max-w-5xl px-6 py-12"><p className="text-muted">Chargement…</p></main>;
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <Link to={`/museum/${exhibit.roomId}`} className="inline-flex items-center gap-2 font-semibold text-blue hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />Retour à la salle {roomName(exhibit.roomId)}
      </Link>

      <article className="card mt-6 overflow-hidden">
        {exhibit.imageUrl && (
          <img src={exhibit.imageUrl} alt="" className="aspect-[16/8] w-full object-cover" />
        )}

        <div className="p-8 md:p-12">
          <div className="flex flex-wrap gap-2">
            <Badge tone="navy">{exhibit.year}</Badge>
            <Badge>{exhibit.category}</Badge>
            {exhibit.mergedInto && <Badge tone="gold">Fiche fusionnée</Badge>}
          </div>
          <h1 className="mt-4 text-4xl font-extrabold md:text-5xl">{exhibit.title}</h1>
          <p className="mt-6 max-w-3xl text-lg text-muted">{exhibit.description}</p>

          {exhibit.mergedInto && (
            <p className="mt-6 rounded-2xl bg-gold-50 p-4 text-sm">
              Cette fiche était un doublon. Ses votes comptent désormais pour{' '}
              <Link to={`/exhibit/${exhibit.mergedInto}`} className="font-semibold text-blue underline">la fiche principale</Link>.
            </p>
          )}

          <div className="mt-8">
            <p className="mb-2 text-sm font-semibold">Impact sur l'Humanité</p>
            <ImpactMeter value={exhibit.impact} />
          </div>

          <button type="button" className="btn-primary mt-10" onClick={vote} disabled={voted || pending || !!exhibit.mergedInto}>
            {voted ? <Check className="h-5 w-5" aria-hidden="true" /> : <Heart className="h-5 w-5" aria-hidden="true" />}
            {voted ? 'Vote enregistré' : pending ? 'Envoi…' : 'Voter pour cette innovation'}
          </button>
          {voteError && <p className="mt-3 text-sm text-danger" role="alert">{voteError.message}</p>}
        </div>
      </article>
    </main>
  );
}
