import { useState } from 'react';
import { BRANDAK, type BrandakSlotName } from './brandak.config';
import { cn } from '../../lib/cn';

export function BrandakSlot({
  name,
  className = '',
  imgClassName = 'h-full w-full object-contain',
  eager = false,
}: {
  name: BrandakSlotName;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}) {
  const slot = BRANDAK.slots[name];
  const [missing, setMissing] = useState(false);
  return (
    <div className={cn('relative overflow-hidden', className)} data-brandak-slot={name}>
      {missing ? (
        // Placeholder visible tant que l'asset n'est pas fourni dans public/brandak/
        <span className="grid h-full w-full place-items-center rounded-2xl border border-dashed border-navy/20 font-mono text-xs text-navy/40">
          BRANDAK · {name}
        </span>
      ) : (
        <img
          src={slot.src}
          alt={slot.alt}
          className={imgClassName}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setMissing(true)}
        />
      )}
    </div>
  );
}
