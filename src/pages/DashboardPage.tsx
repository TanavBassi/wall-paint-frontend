import {
  ArrowRight,
  Bookmark,
  Heart,
  Image,
  Layers,
  Palette,
} from 'lucide-react';
import { Link } from 'react-router';
import { ButtonLink } from '../components/Button';
import { CompareSlider } from '../components/CompareSlider';
import { PageHeader } from '../components/PageHeader';
import { ProjectCard } from '../components/ProjectCard';
import { QueryView } from '../components/QueryView';
import { RoomScene } from '../components/RoomScene';
import { CardGridSkeleton } from '../components/Skeleton';
import { StatCard } from '../components/StatCard';
import { EmptyState } from '../components/States';
import { greeting } from '../lib/format';
import { useMe, usePhotos, useProjects } from '../queries';

export default function DashboardPage() {
  const { data: me } = useMe();
  const photos = usePhotos();
  const projects = useProjects();
  // A dash until the number is known, so it never says 0 by mistake.
  const count = (list?: unknown[]) => list?.length ?? '–';

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${me?.name.split(' ')[0]}`}
        text="Turn your room ideas into reality"
      />

      <section className="rounded-card from-brand-700 to-brand-500 relative grid overflow-hidden bg-linear-to-r text-white shadow-lg md:grid-cols-[1fr_1.1fr]">
        <div className="self-center p-7 sm:p-9">
          <h2 className="text-3xl leading-tight">Start a New Room Design</h2>
          <p className="mt-3 max-w-sm">
            Upload a room photo, select the wall, apply colours and see the
            transformation.
          </p>
          <ButtonLink to="/app/new" variant="light" className="mt-6">
            Create New Project <ArrowRight size={18} />
          </ButtonLink>
        </div>
        <CompareSlider
          className="min-h-56 md:[mask-image:linear-gradient(90deg,transparent,black_22%)]"
          start={58}
          before={<RoomScene wall="#cfcbd3" className="size-full" />}
          after={<RoomScene wall="#7a4bc4" className="size-full" />}
        />
      </section>

      <section
        aria-label="Your numbers"
        className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <StatCard
          icon={Image}
          tone="purple"
          value={count(photos.data)}
          label="Room photos"
          to="/app/new"
        />
        <StatCard
          icon={Bookmark}
          tone="orange"
          value={count(projects.data)}
          label="Saved designs"
          to="/app/projects"
        />
        <StatCard
          icon={Heart}
          tone="pink"
          value={count(me?.favoriteColors)}
          label="Favourite colours"
          to="/app/favorites"
        />
        <StatCard
          icon={Palette}
          tone="green"
          value={count(me?.favoritePatterns)}
          label="Favourite patterns"
          to="/app/favorites"
        />
      </section>

      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl">Recent Projects</h2>
          <Link
            to="/app/projects"
            className="text-brand-700 flex items-center gap-1.5 font-semibold"
          >
            View All <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <QueryView query={projects} skeleton={<CardGridSkeleton count={3} />}>
          {(all) =>
            all.length ? (
              <div className="card-grid">
                {all.slice(0, 4).map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Layers}
                title="No designs yet"
                text="Upload a photo of your room and paint its first wall. Your saved designs show up here."
                action={
                  <ButtonLink to="/app/new">Upload a room photo</ButtonLink>
                }
              />
            )
          }
        </QueryView>
      </section>
    </>
  );
}
