import { Layers, Plus } from 'lucide-react';
import { ButtonLink } from '../components/Button';
import { PageHeader } from '../components/PageHeader';
import { ProjectCard } from '../components/ProjectCard';
import { QueryView } from '../components/QueryView';
import { CardGridSkeleton } from '../components/Skeleton';
import { EmptyState } from '../components/States';
import { useProjects } from '../queries';

export default function ProjectsPage() {
  const projects = useProjects();
  return (
    <>
      <PageHeader
        title="My Projects"
        text="Open a design to change it, compare it or download it."
        action={
          <ButtonLink to="/app/new">
            <Plus size={18} /> New design
          </ButtonLink>
        }
      />
      <QueryView query={projects} skeleton={<CardGridSkeleton />}>
        {(all) =>
          all.length ? (
            <div className="card-grid">
              {all.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Layers}
              title="No designs yet"
              text="Choose a room photo, mark a wall and press Save."
              action={<ButtonLink to="/app/new">Start a design</ButtonLink>}
            />
          )
        }
      </QueryView>
    </>
  );
}
