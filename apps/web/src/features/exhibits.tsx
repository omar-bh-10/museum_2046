import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ROOMS, type Exhibit, type RoomId } from '@museum/shared';
import { Badge } from '../components/ui/Badge';
import { cn } from '../lib/cn';
import { ROOM_ICONS } from './rooms';

/** Tuile icône bleu nuit, comme la grille d'icônes du kit Brandak. */
export function RoomIcon({ id, size = 'md' }: { id: RoomId; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = ROOM_ICONS[id];
  const box = { sm: 'h-10 w-10 rounded-xl', md: 'h-14 w-14 rounded-2xl', lg: 'h-20 w-20 rounded-3xl' }[size];
  const icon = { sm: 'h-5 w-5', md: 'h-7 w-7', lg: 'h-10 w-10' }[size];
  return (
    <span className={cn('grid shrink-0 place-items-center bg-navy text-white shadow-soft', box)} aria-hidden="true">
      <Icon className={icon} strokeWidth={2} />
    </span>
  );
}

export function RoomsPreview() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-24" aria-labelledby="rooms-title">
      <p className="eyebrow">Six salles · 2006 → 2046</p>
      <h2 id="rooms-title" className="mt-3 text-3xl font-bold md:text-5xl">Choisis ta salle</h2>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {ROOMS.map((room) => (
          <Link key={room.id} to={`/museum/${room.id}`} className="card group flex items-center gap-5 p-6 transition hover:-translate-y-1 hover:shadow-lift">
            <RoomIcon id={room.id} />
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold">{room.name}</h3>
              <p className="mt-1 text-sm text-muted">{room.tagline}</p>
            </div>
            <ArrowRight className="h-5 w-5 shrink-0 text-navy/40 transition group-hover:translate-x-1 group-hover:text-navy" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ExhibitCard({ exhibit }: { exhibit: Exhibit }) {
  return (
    <Link to={`/exhibit/${exhibit.id}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lift">
      <img src={exhibit.imageUrl} alt="" loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover" />
      <article className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="navy">{exhibit.year}</Badge>
          <Badge>{exhibit.category}</Badge>
        </div>
        <h3 className="mt-4 text-xl font-bold group-hover:text-blue">{exhibit.title}</h3>
        <p className="mt-2 line-clamp-3 text-sm text-muted">{exhibit.description}</p>
      </article>
    </Link>
  );
}
