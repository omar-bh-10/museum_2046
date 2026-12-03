import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './Layout';
import NotFound from '../pages/NotFound';

/** Chaque page est chargée à la demande (code-splitting → page d'accueil plus légère). */
const page = (load: () => Promise<{ default: React.ComponentType }>) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <NotFound />,
    hydrateFallbackElement: <p className="p-12 text-center text-muted">Chargement…</p>,
    children: [
      { path: '/', lazy: page(() => import('../pages/Home')) },
      { path: '/museum', lazy: page(() => import('../pages/Museum')) },
      { path: '/museum/:roomId', lazy: page(() => import('../pages/Museum')) },
      { path: '/exhibit/:id', lazy: page(() => import('../pages/ExhibitDetail')) },
      { path: '/popular', lazy: page(() => import('../pages/PopularInnovations')) },
      { path: '/verification', lazy: page(() => import('../pages/DataVerification')) },
      { path: '/assistant', lazy: page(() => import('../pages/AIAssistant')) },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
