import { LogOut, type LucideIcon } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';
import { Logo } from '../components/Logo';
import { useLogout, useMe } from '../queries';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const item =
  'rounded-control flex min-h-11 items-center gap-3 px-3.5 font-medium whitespace-nowrap transition hover:bg-brand-600/8 aria-[current=page]:bg-brand-200/70 aria-[current=page]:text-brand-800';

/** The menu and the page next to it. The user area and the admin area both use it. */
export function AppShell({ items, area }: { items: NavItem[]; area?: string }) {
  const { data: me } = useMe();
  const logout = useLogout();
  return (
    <div className="mx-auto flex min-h-dvh max-w-[96rem] flex-col gap-4 p-3 lg:flex-row lg:gap-8 lg:p-4">
      <aside className="glass rounded-card flex flex-col p-4 lg:sticky lg:top-4 lg:h-[calc(100dvh-2rem)] lg:w-64 lg:shrink-0">
        <div className="flex items-center justify-between gap-3 lg:mb-6 lg:block lg:px-2 lg:pt-2">
          <Logo />
          {area && (
            <p className="bg-brand-800 rounded-lg px-2.5 py-1 text-sm font-semibold text-white lg:mt-4 lg:w-fit">
              {area}
            </p>
          )}
        </div>
        <nav
          aria-label={area ?? 'Main menu'}
          className="-mx-1 mt-3 flex gap-1 overflow-x-auto p-1 lg:mt-0 lg:flex-1 lg:flex-col lg:overflow-y-auto"
        >
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end className={item}>
              <Icon size={20} aria-hidden className="shrink-0" />
              {label}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={logout}
            className={`${item} lg:hidden`}
          >
            <LogOut size={20} aria-hidden /> Logout
          </button>
        </nav>
        <div className="border-line hidden border-t pt-3 lg:block">
          {me && (
            <div className="mb-2 flex items-center gap-3 px-2">
              <span
                aria-hidden
                className="bg-brand-400 grid size-10 shrink-0 place-items-center rounded-full font-semibold text-white"
              >
                {me.name[0]?.toUpperCase()}
              </span>
              <div className="min-w-0 text-sm">
                <p className="truncate font-semibold">{me.name}</p>
                <p className="text-muted truncate">{me.email}</p>
              </div>
            </div>
          )}
          <button type="button" onClick={logout} className={`${item} w-full`}>
            <LogOut size={20} aria-hidden /> Logout
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-1 py-3 lg:py-6 lg:pr-4">
        <Outlet />
      </main>
    </div>
  );
}
