import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { learnerSessionUrl } from '../lib/learnerSession';
import { useAuth } from '../contexts/AuthContext';

export function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-[3px] border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-500 text-sm">Chargement…</p>
      </div>
    </div>
  );
}

/** Routes réservées aux utilisateurs connectés (redirige vers /login en gardant la destination) */
export function RequireAuth() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  const lockedUrl = learnerSessionUrl(user.id);
  if (lockedUrl && location.pathname + location.search !== lockedUrl) {
    return <Navigate to={lockedUrl} replace state={{ requestSessionExit: true }} />;
  }

  return <Outlet />;
}

/** Routes réservées aux cadres (et administrateurs nationaux), aux seuls administrateurs, ou à la gestion des contenus (comptes internes) */
export function RequireRole({ level }: { level: 'cadre' | 'admin' | 'content' }) {
  const { isCadre, isAdmin, isInternalTestAccount } = useAuth();
  const allowed = level === 'content' ? isAdmin && isInternalTestAccount : level === 'admin' ? isAdmin : isCadre;

  return allowed ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
