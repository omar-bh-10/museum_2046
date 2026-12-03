import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';

export default function NotFound() {
  const error = useRouteError();
  const is404 = !error || (isRouteErrorResponse(error) && error.status === 404);
  return (
    <main className="mx-auto grid min-h-[60vh] max-w-xl place-items-center px-6 text-center">
      <div>
        <p className="eyebrow">{is404 ? 'Erreur 404' : 'Erreur'}</p>
        <h1 className="mt-3 text-4xl font-bold">{is404 ? 'Cette salle n’existe pas (encore).' : 'Une anomalie temporelle est survenue.'}</h1>
        <p className="mt-4 text-muted">Même en 2046, on se perd parfois dans un musée.</p>
        <Link to="/" className="btn-primary mt-8">Retour à l'accueil</Link>
      </div>
    </main>
  );
}
