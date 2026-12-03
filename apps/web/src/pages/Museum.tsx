import { useDeferredValue, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { ROOMS } from '@museum/shared';
import { api } from '../lib/api';
import { BrandakSlot } from '../components/brand/BrandakSlot';
import { ExhibitCard, RoomIcon } from '../features/exhibits';
import { cn } from '../lib/cn';

export default function Museum() {
  const { roomId } = useParams();
  const room = ROOMS.find((r) => r.id === roomId);
  const [query, setQuery] = useState('');
  const search = useDeferredValue(query.trim()); // évite une requête à chaque frappe pendant la saisie

  // L'API renvoie 10 résultats par défaut : api.search demande limit=50
  const { data: exhibits = [], isLoading: loading, error } = useQuery({
    queryKey: ['exhibits', roomId ?? 'all', search],
    queryFn: () => api.search({ ...(roomId && { roomId }), ...(search && { query: search }) }),
    placeholderData: (previous) => previous,
  });

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <header className="card grid items-center gap-6 overflow-hidden p-8 md:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow">{room ? 'Salle' : 'Le musée'}</p>
          <h1 className="mt-3 flex items-center gap-4 text-4xl font-extrabold md:text-5xl">
            {room && <RoomIcon id={room.id} size="lg" />}
            {room ? room.name : roomId ? `Salle ${roomId}` : 'Toutes les salles'}
          </h1>
          <p className="mt-4 text-muted">{room?.tagline ?? 'Quarante ans de réussites, de 2006 à 2046.'}</p>
        </div>
        <BrandakSlot name="room-banner" className="hidden h-44 w-44 md:block" />
      </header>

      <nav aria-label="Salles" className="mt-8 flex gap-2 overflow-x-auto pb-2">
        <Link to="/museum" className={cn('whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold', !roomId ? 'border-navy bg-navy text-white' : 'border-line bg-white hover:border-navy/40')}>
          Toutes les salles
        </Link>
        {ROOMS.map((r) => (
          <Link key={r.id} to={`/museum/${r.id}`} aria-current={roomId === r.id ? 'page' : undefined}
            className={cn('whitespace-nowrap rounded-full border px-4 py-2 text-sm font-semibold', roomId === r.id ? 'border-navy bg-navy text-white' : 'border-line bg-white hover:border-navy/40')}>
            {r.name}
          </Link>
        ))}
      </nav>

      <label className="mt-6 flex items-center gap-3 rounded-full border border-line bg-white px-5 py-3 shadow-soft focus-within:border-navy">
        <Search className="h-5 w-5 text-muted" aria-hidden="true" />
        <span className="sr-only">Rechercher une innovation</span>
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher : fusion, vaccin, Lune…"
               className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted" type="search" />
      </label>

      <div aria-live="polite" className="mt-8">
        {loading && <p className="text-muted">Chargement…</p>}
        {!loading && error && <p className="text-danger">Impossible de charger les innovations : {error.message}</p>}
        {!loading && !error && exhibits.length === 0 && <p className="text-muted">Aucune innovation trouvée.</p>}
      </div>

      <section className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {exhibits.map((exhibit) => <ExhibitCard key={exhibit.id} exhibit={exhibit} />)}
      </section>
    </main>
  );
}
