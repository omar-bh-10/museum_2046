import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROOMS, type RoomId } from '@museum/shared';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { BrandakSlot } from '../components/brand/BrandakSlot';
import { RoomIcon } from './exhibits';
import { cn } from '../lib/cn';

const DONE_KEY = 'museum-onboarding-done';
const ORIGINS = ['Je viens de 2026', 'Je suis né·e après 2030', 'Je suis une IA en visite'] as const;

const alreadyDone = () => {
  try { return localStorage.getItem(DONE_KEY) === '1'; } catch { return true; }
};

/** 3 étapes : « D'où viens-tu ? » → « Choisis ta salle » → « Vote ». Affiché une seule fois. */
export function OnboardingModal() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(() => !alreadyDone());
  const [step, setStep] = useState(0);
  const [origin, setOrigin] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomId | null>(null);

  const close = () => {
    try { localStorage.setItem(DONE_KEY, '1'); } catch { /* ignore */ }
    setOpen(false);
  };
  const finish = () => {
    close();
    navigate(room ? `/museum/${room}` : '/museum');
  };

  return (
    <Modal open={open} onClose={close} title="Bienvenue au Museum 2046">
      <BrandakSlot name="onboarding" className="mx-auto h-28 w-40" />
      <p className="eyebrow mt-4 text-center">Étape {step + 1} / 3</p>
      <div className="mx-auto mt-3 flex w-24 gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((i) => <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= step ? 'bg-navy' : 'bg-line')} />)}
      </div>

      {step === 0 && (
        <>
          <h2 className="mt-6 text-center text-2xl font-bold">D'où viens-tu, voyageur ?</h2>
          <div className="mt-6 grid gap-3">
            {ORIGINS.map((o) => (
              <button key={o} type="button" onClick={() => setOrigin(o)} aria-pressed={origin === o}
                className={cn('rounded-2xl border px-5 py-4 text-left font-semibold transition', origin === o ? 'border-navy bg-navy text-white' : 'border-line hover:border-navy/40')}>
                {o}
              </button>
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <h2 className="mt-6 text-center text-2xl font-bold">Choisis ta première salle</h2>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {ROOMS.map((r) => (
              <button key={r.id} type="button" onClick={() => setRoom(r.id)} aria-pressed={room === r.id}
                className={cn('flex items-center gap-3 rounded-2xl border p-3 text-left text-sm font-semibold transition', room === r.id ? 'border-navy ring-2 ring-navy' : 'border-line hover:border-navy/40')}>
                <RoomIcon id={r.id} size="sm" />{r.name}
              </button>
            ))}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h2 className="mt-6 text-center text-2xl font-bold">Vote pour tes innovations préférées</h2>
          <p className="mt-4 text-center text-muted">
            Chaque fiche a un bouton « Voter ». Le classement est <strong className="text-navy">transparent</strong> :
            les votes en double sont retirés, les doublons sont fusionnés après validation humaine, et tu peux toujours voir
            <strong className="text-navy"> pourquoi</strong> une innovation est en tête.
          </p>
        </>
      )}

      <div className="mt-8 flex justify-between gap-3">
        <Button variant="ghost" onClick={step === 0 ? close : () => setStep(step - 1)}>{step === 0 ? 'Passer' : 'Retour'}</Button>
        {step < 2
          ? <Button onClick={() => setStep(step + 1)} disabled={step === 0 ? !origin : !room}>Suivant<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>
          : <Button onClick={finish}>Commencer<ArrowRight className="h-4 w-4" aria-hidden="true" /></Button>}
      </div>
    </Modal>
  );
}
