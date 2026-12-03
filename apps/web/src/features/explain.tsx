import { Check, X, GitMerge, Users, ListChecks, Scale } from 'lucide-react';
import type { Correction, DecisionEntry, Explanation } from '@museum/shared';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const dateFr = (iso: string) =>
  new Date(iso.replace(' ', 'T') + 'Z').toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });

/** Défi BGH — « Pourquoi ce résultat ? » : le calcul du gagnant, étape par étape. */
export function WhyPanel({ data }: { data: Explanation }) {
  const w = data.winner;
  if (!w) return null;
  const before = data.ranking.find((r) => r.exhibitId === data.uncorrectedWinnerId)?.title ?? data.uncorrectedWinnerId;

  const steps = [
    { icon: Users, label: 'Votes bruts reçus', value: w.rawVotes, hint: 'Tous les votes, y compris ceux des fiches doublons fusionnées.' },
    { icon: Scale, label: 'Votes en double retirés', value: -w.duplicateVotesRemoved, hint: 'Règle : 1 visiteur = 1 vote par innovation.' },
    { icon: GitMerge, label: 'Fiches doublons fusionnées', value: w.mergedFrom.length, hint: 'Seulement après validation par un humain.' },
    { icon: ListChecks, label: 'Votes retenus', value: w.finalVotes, hint: 'Score final utilisé pour le classement.' },
  ];

  return (
    <Card className="p-8">
      <p className="eyebrow">Pourquoi ce résultat ?</p>
      <p className="mt-3 text-lg font-semibold">{data.summary}</p>
      <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ icon: Icon, label, value, hint }, i) => (
          <li key={label} className="rounded-3xl bg-canvas p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy text-white" aria-hidden="true"><Icon className="h-4 w-4" /></span>
              <span className="font-mono text-xs text-muted">ÉTAPE {i + 1}</span>
            </div>
            <p className="mt-4 text-3xl font-bold">{value > 0 && i === 2 ? `+${value}` : value}</p>
            <p className="mt-1 font-semibold">{label}</p>
            <p className="mt-1 text-sm text-muted">{hint}</p>
          </li>
        ))}
      </ol>
      {data.winnerChangedByCorrection && (
        <p className="mt-6 rounded-2xl bg-gold-50 p-4 text-sm">
          <strong>Le gagnant a changé grâce aux corrections validées.</strong> Sans elles, « {before} » serait arrivé en tête.
        </p>
      )}
      {data.pendingCorrections > 0 && (
        <p className="mt-4 text-sm text-muted">
          {data.pendingCorrections} correction(s) attendent une validation humaine sur la page Vérification : le classement peut encore évoluer.
        </p>
      )}
    </Card>
  );
}

export function CorrectionCard({
  correction, onAccept, onReject, disabled,
}: { correction: Correction; onAccept: () => void; onReject: () => void; disabled?: boolean }) {
  return (
    <Card className="flex flex-col gap-5 md:flex-row md:items-center">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue" aria-hidden="true">
        <GitMerge className="h-6 w-6" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="gold">Fusion proposée</Badge>
          <Badge>Similarité {Math.round(correction.payload.similarity * 100)} %</Badge>
        </div>
        <p className="mt-3">{correction.reason}</p>
      </div>
      <div className="flex shrink-0 gap-3">
        <Button onClick={onAccept} disabled={disabled}><Check className="h-4 w-4" aria-hidden="true" />Valider</Button>
        <Button variant="ghost" onClick={onReject} disabled={disabled}><X className="h-4 w-4" aria-hidden="true" />Refuser</Button>
      </div>
    </Card>
  );
}

export function DecisionTimeline({ items }: { items: DecisionEntry[] }) {
  if (items.length === 0) {
    return <p className="text-muted">Aucune décision pour le moment. Chaque validation ou refus sera journalisé ici.</p>;
  }
  return (
    <ol className="relative space-y-6 border-l-2 border-line pl-8">
      {items.map((d) => (
        <li key={d.id} className="relative">
          <span
            className={`absolute -left-[2.6rem] top-1 grid h-6 w-6 place-items-center rounded-full text-white ${d.decision === 'ACCEPTED' ? 'bg-success' : 'bg-danger'}`}
            aria-hidden="true"
          >
            {d.decision === 'ACCEPTED' ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
          </span>
          <p className="font-mono text-xs text-muted">{dateFr(d.decidedAt)} · par {d.decidedBy}</p>
          <p className="mt-1 font-semibold">{d.decision === 'ACCEPTED' ? 'Correction validée' : 'Correction refusée'}</p>
          <p className="mt-1 text-sm text-muted">{d.reason}</p>
          {d.comment && <p className="mt-2 text-sm italic">« {d.comment} »</p>}
        </li>
      ))}
    </ol>
  );
}
