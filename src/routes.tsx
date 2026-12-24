import {
  Activity,
  BookOpen,
  ChartNoAxesColumn,
  CirclePlus,
  Grid2x2,
  Heart,
  House,
  Layers,
  MessageSquareHeart,
  Palette,
  Settings,
  Users,
} from 'lucide-react';
import { type ComponentType, lazy, type ReactNode, Suspense } from 'react';
import type { RouteObject } from 'react-router';
import {
  AnalyticsSkeleton,
  AuthSkeleton,
  CardGridSkeleton,
  DashboardSkeleton,
  FormSkeleton,
  PageSkeleton,
  Skeleton,
  StudioSkeleton,
  TableSkeleton,
} from './components/Skeleton';
import { AppShell, type NavItem } from './layouts/AppShell';
import { RequireLogin } from './layouts/RequireLogin';
import { CrashPage, NotFoundPage } from './pages/MessagePages';

/** A page whose code is only downloaded when it is opened. The skeleton shows until then. */
function page(
  load: () => Promise<{ default: ComponentType }>,
  skeleton: ReactNode,
) {
  const Page = lazy(load);
  return (
    <Suspense fallback={skeleton}>
      <Page />
    </Suspense>
  );
}

const USER_MENU: NavItem[] = [
  { to: '/app', label: 'Dashboard', icon: House },
  { to: '/app/projects', label: 'My Projects', icon: Layers },
  { to: '/app/new', label: 'Create New', icon: CirclePlus },
  { to: '/app/colors', label: 'Colour Library', icon: Palette },
  { to: '/app/patterns', label: 'Designs & Patterns', icon: Grid2x2 },
  { to: '/app/favorites', label: 'Favourites', icon: Heart },
  { to: '/app/how-to-use', label: 'How to use', icon: BookOpen },
  { to: '/app/feedback', label: 'Feedback', icon: MessageSquareHeart },
];

const ADMIN_MENU: NavItem[] = [
  { to: '/admin', label: 'Analytics', icon: ChartNoAxesColumn },
  { to: '/admin/colors', label: 'Colours', icon: Palette },
  { to: '/admin/patterns', label: 'Patterns', icon: Grid2x2 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/projects', label: 'Saved designs', icon: Layers },
  { to: '/admin/activity', label: 'Activity', icon: Activity },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const cards = (
  <PageSkeleton>
    <CardGridSkeleton />
  </PageSkeleton>
);
const flatCards = (
  <PageSkeleton>
    <CardGridSkeleton tall={false} count={8} />
  </PageSkeleton>
);
const table = (
  <PageSkeleton>
    <TableSkeleton />
  </PageSkeleton>
);
const form = (
  <PageSkeleton>
    <FormSkeleton />
  </PageSkeleton>
);

export const routes: RouteObject[] = [
  {
    errorElement: <CrashPage />,
    children: [
      {
        path: '/',
        element: page(
          () => import('./pages/LandingPage'),
          <Skeleton className="m-4 h-[80dvh] rounded-card" />,
        ),
      },
      {
        path: '/login',
        element: page(() => import('./pages/LoginPage'), <AuthSkeleton />),
      },
      {
        path: '/register',
        element: page(() => import('./pages/RegisterPage'), <AuthSkeleton />),
      },
      {
        path: '/admin/login',
        element: page(
          () => import('./pages/admin/AdminLoginPage'),
          <AuthSkeleton />,
        ),
      },
      {
        path: '/app',
        element: <RequireLogin />,
        children: [
          {
            path: 'studio',
            element: page(
              () => import('./pages/StudioPage'),
              <StudioSkeleton />,
            ),
          },
          {
            element: <AppShell items={USER_MENU} />,
            children: [
              {
                index: true,
                element: page(
                  () => import('./pages/DashboardPage'),
                  <DashboardSkeleton />,
                ),
              },
              {
                path: 'projects',
                element: page(() => import('./pages/ProjectsPage'), cards),
              },
              {
                path: 'new',
                element: page(() => import('./pages/NewDesignPage'), cards),
              },
              {
                path: 'colors',
                element: page(() => import('./pages/ColorsPage'), flatCards),
              },
              {
                path: 'patterns',
                element: page(() => import('./pages/PatternsPage'), flatCards),
              },
              {
                path: 'favorites',
                element: page(() => import('./pages/FavoritesPage'), flatCards),
              },
              {
                path: 'how-to-use',
                element: page(() => import('./pages/HowToUsePage'), form),
              },
              {
                path: 'feedback',
                element: page(() => import('./pages/FeedbackPage'), form),
              },
            ],
          },
        ],
      },
      {
        path: '/admin',
        element: <RequireLogin admin />,
        children: [
          {
            element: <AppShell items={ADMIN_MENU} area="Admin" />,
            children: [
              {
                index: true,
                element: page(
                  () => import('./pages/admin/AnalyticsPage'),
                  <PageSkeleton>
                    <AnalyticsSkeleton />
                  </PageSkeleton>,
                ),
              },
              {
                path: 'colors',
                element: page(
                  () => import('./pages/admin/AdminColorsPage'),
                  table,
                ),
              },
              {
                path: 'patterns',
                element: page(
                  () => import('./pages/admin/AdminPatternsPage'),
                  table,
                ),
              },
              {
                path: 'users',
                element: page(() => import('./pages/admin/UsersPage'), table),
              },
              {
                path: 'projects',
                element: page(
                  () => import('./pages/admin/AdminProjectsPage'),
                  cards,
                ),
              },
              {
                path: 'activity',
                element: page(
                  () => import('./pages/admin/ActivityPage'),
                  table,
                ),
              },
              {
                path: 'settings',
                element: page(() => import('./pages/admin/SettingsPage'), form),
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
