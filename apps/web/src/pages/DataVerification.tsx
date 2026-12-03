import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ScanSearch, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { CorrectionCard, DecisionTimeline } from '../features/explain';

export default function DataVerification() {
  const qc = useQueryClient();
  const [scanInfo, setScanInfo] = useState('');
  const { data: corrections = [] } = useQuery({ queryKey: ['corrections'], queryFn: api.corrections });
  const { data: history = [] } = useQuery({ queryKey: ['decisions'], queryFn: api.decisions });
  const { data: popular } = useQuery({ queryKey: ['popular'], queryFn: api.popular });

  const decide = useMutation({
    mutationFn: (v: { id: number; decision: 'ACCEPTED' | 'REJECTED' }) => api.decide(v.id, v.decision, 'jury'),
    onSuccess: () => qc.invalidateQueries(),   // recalcule le classement + l'explication
  });

  const scan = useMutation({
    mutationFn: api.scan,
    onSuccess: ({ created, pending }) => {
      setScanInfo(created ? `${created} nouvelle(s) proposition(s) de correction.` : `Aucun nouveau doublon. ${pending} en attente.`);
      return qc.invalidateQueries();
    },
  });

  const pending = corrections.filter((c) => c.status === 'PENDING');

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <p className="eyebrow">Qualité des données · humain dans la boucle</p>
      <h1 className="mt-3 text-4xl font-extrabold md:text-5xl">Vérification</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Le système détecte les fiches en double (même salle, titres similaires selon l'indice de Jaccard) et
        <strong className="text-navy"> propose</strong> une fusion. Rien n'est appliqué sans la décision d'un humain, et chaque décision est journalisée.
      </p>

      {popular && (
        <Card className="mt-8 flex items-start gap-4 bg-blue-50/60">
          <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-blue" aria-hidden="true" />
          <p aria-live="polite"><strong>Classement actuel :</strong> {popular.summary}</p>
        </Card>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <Button onClick={() => scan.mutate()} disabled={scan.isPending}>
          <ScanSearch className="h-5 w-5" aria-hidden="true" />
          {scan.isPending ? 'Analyse…' : "Lancer l'analyse des doublons"}
        </Button>
        <p className="text-sm text-muted" aria-live="polite">{scanInfo}</p>
      </div>

      <h2 className="mt-12 text-2xl font-bold">Corrections en attente ({pending.length})</h2>
      <div className="mt-6 space-y-4">
        {pending.length === 0 && <p className="text-muted">Rien à valider. Lance une analyse pour chercher des doublons.</p>}
        {pending.map((c) => (
          <CorrectionCard key={c.id} correction={c} disabled={decide.isPending}
            onAccept={() => decide.mutate({ id: c.id, decision: 'ACCEPTED' })}
            onReject={() => decide.mutate({ id: c.id, decision: 'REJECTED' })} />
        ))}
        {decide.error && <p className="text-danger" role="alert">{decide.error.message}</p>}
      </div>

      <h2 className="mt-14 text-2xl font-bold">Historique des décisions</h2>
      <div className="mt-6">
        <DecisionTimeline items={history} />
      </div>
    </main>
  );
}
