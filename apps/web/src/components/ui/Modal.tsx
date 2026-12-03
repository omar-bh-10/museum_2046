import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * Modale basée sur <dialog> natif : focus piégé, touche Échap et
 * fond assombri gérés par le navigateur (accessibilité sans dépendance).
 */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-label={title}
      className="m-auto w-[min(92vw,34rem)] rounded-4xl border border-line bg-surface p-0 text-navy shadow-lift backdrop:bg-navy-950/50 backdrop:backdrop-blur-sm"
    >
      <div className="relative p-8">
        <button type="button" onClick={onClose} className="absolute right-5 top-5 rounded-full p-2 text-muted hover:bg-canvas" aria-label="Fermer">
          <X className="h-5 w-5" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
