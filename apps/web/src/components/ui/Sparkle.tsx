import { cn } from '../../lib/cn';

/** L'étoile à 4 branches ✦ du kit Brandak (décorative). */
export function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('h-5 w-5 fill-current', className)}>
      <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
    </svg>
  );
}
