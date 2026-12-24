import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import type { ProjectSummary } from '../api/types';
import { timeAgo } from '../lib/format';
import { useDeleteProject } from '../queries';
import { Button } from './Button';
import { Glass } from './Glass';
import { ConfirmDialog } from './Modal';

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const [asking, setAsking] = useState(false);
  const remove = useDeleteProject();
  return (
    <Glass className="overflow-hidden p-0">
      <Link
        to={`/app/studio?design=${project.id}`}
        className="group block"
        aria-label={`Open ${project.name}`}
      >
        <img
          src={project.thumbnail}
          alt=""
          className="aspect-4/3 w-full object-cover transition group-hover:brightness-105"
        />
      </Link>
      <div className="flex items-center gap-2 p-3 pl-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate">{project.name}</h3>
          <p className="text-muted text-sm">
            Updated {timeAgo(project.updatedAt)}
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Delete ${project.name}`}
          onClick={() => setAsking(true)}
        >
          <Trash2 size={18} />
        </Button>
      </div>
      {asking && (
        <ConfirmDialog
          title="Delete this design?"
          text={`"${project.name}" will be deleted for good. The room photo stays.`}
          action="Delete design"
          loading={remove.isPending}
          onClose={() => setAsking(false)}
          onConfirm={() =>
            remove.mutate(project.id, { onSuccess: () => setAsking(false) })
          }
        />
      )}
    </Glass>
  );
}
