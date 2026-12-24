import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { api } from '../api';
import { useToken } from '../api/token';
import { Button } from '../components/Button';
import { ErrorState } from '../components/States';
import { ShellSkeleton } from '../components/Skeleton';
import { useLogout, useMe } from '../queries';

/** Tells the server once a minute that the page is open and visible. */
function useHeartbeat(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const beat = () => {
      if (document.visibilityState === 'visible')
        // Only a statistic, so a failure is not worth a message.
        api.visits.heartbeat().catch(() => undefined);
    };
    beat();
    const timer = setInterval(beat, 60_000);
    return () => clearInterval(timer);
  }, [active]);
}

/**
 * Stands in front of every private page. The server checks the login and the role again on
 * each call, so this only decides what to show.
 */
export function RequireLogin({ admin = false }: { admin?: boolean }) {
  const token = useToken();
  const me = useMe();
  const logout = useLogout();
  const { pathname, search } = useLocation();
  useHeartbeat(!!me.data && !admin);

  if (!token)
    return (
      <Navigate
        to={admin ? '/admin/login' : '/login'}
        state={{ from: pathname + search }}
        replace
      />
    );
  if (me.data) {
    if (admin && me.data.role !== 'admin')
      return <Navigate to="/admin/login" replace />;
    return <Outlet />;
  }
  if (me.isError)
    return (
      <div className="mx-auto grid min-h-dvh max-w-lg content-center gap-4 p-4">
        <ErrorState
          message={me.error.message}
          onRetry={() => void me.refetch()}
        />
        <Button variant="ghost" onClick={logout}>
          Log out
        </Button>
      </div>
    );
  return <ShellSkeleton />;
}
