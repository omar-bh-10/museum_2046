import { NavLink, Outlet, ScrollRestoration, Link } from 'react-router-dom';
import { BRANDAK } from '../components/brand/brandak.config';
import { BrandakSlot } from '../components/brand/BrandakSlot';
import { cn } from '../lib/cn';

const NAV = [
  { to: '/museum', label: 'Le musée' },
  { to: '/popular', label: 'Populaires' },
  { to: '/verification', label: 'Vérification' },
  { to: '/assistant', label: 'Assistant' },
];

export function Layout() {
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-navy focus:px-5 focus:py-3 focus:text-white">
        Aller au contenu
      </a>

      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
          <Link to="/" className="flex items-center gap-3 font-display text-lg font-extrabold">
            <img src={BRANDAK.logo} alt="" className="h-9 w-9 rounded-xl shadow-soft" width={36} height={36} />
            Museum <span className="text-blue">2046</span>
          </Link>
          <nav aria-label="Navigation principale" className="-mx-2 ml-auto flex gap-1 overflow-x-auto">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn('whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition',
                    isActive ? 'bg-navy text-white' : 'text-navy/70 hover:bg-white hover:text-navy')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <div id="contenu" className="flex-1">
        <Outlet />
      </div>

      <footer className="mt-16 border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
          <div>
            <p className="font-display font-extrabold">Museum 2046</p>
            <p className="mt-1 text-sm text-muted">Les réussites de l'Humanité, 2006 → 2046. Projet sous licence libre.</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="font-mono">Organisé par</span>
            <BrandakSlot name="footer-badge" className="h-12 w-32" />
          </div>
        </div>
      </footer>
      <ScrollRestoration />
    </div>
  );
}
