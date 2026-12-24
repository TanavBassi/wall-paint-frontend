import { Layers, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { AdminProject } from '../../api/types';
import { Button } from '../../components/Button';
import { Glass } from '../../components/Glass';
import { ConfirmDialog } from '../../components/Modal';
import { PageHeader } from '../../components/PageHeader';
import { Pager } from '../../components/Pager';
import { QueryView } from '../../components/QueryView';
import { CardGridSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/States';
import { timeAgo } from '../../lib/format';
import { useAdminProjects, useDeleteAnyProject } from '../../queries';

export default function AdminProjectsPage() {
  const [page, setPage] = useState(1);
  const projects = useAdminProjects(page);
  const remove = useDeleteAnyProject();
  const [deleting, setDeleting] = useState<AdminProject>();
  return (
    <>
      <PageHeader
        title="Saved designs"
        text="Everything users have saved, newest first."
      />
      <QueryView query={projects} skeleton={<CardGridSkeleton />}>
        {({ items, total, pageSize }) =>
          total ? (
            <>
              <div className="card-grid">
                {items.map((project) => (
                  <Glass key={project.id} className="overflow-hidden p-0">
                    <img
                      src={project.thumbnail}
                      alt={project.name}
                      className="aspect-4/3 w-full object-cover"
                    />
                    <div className="flex items-start gap-2 p-3 pl-4">
                      <div className="min-w-0 flex-1 text-sm">
                        <h2 className="truncate text-base">{project.name}</h2>
                        <p className="truncate">
                          {project.owner?.name ?? 'Deleted user'}
                        </p>
                        <p className="text-muted">
                          {timeAgo(project.updatedAt)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${project.name}`}
                        onClick={() => setDeleting(project)}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </div>
                  </Glass>
                ))}
              </div>
              <Pager {...{ page, total, pageSize }} onChange={setPage} />
            </>
          ) : (
            <EmptyState
              icon={Layers}
              title="No saved designs yet"
              text="Designs show up here as soon as users save them."
            />
          )
        }
      </QueryView>
      {deleting && (
        <ConfirmDialog
          title="Delete this design?"
          text={`"${deleting.name}" by ${deleting.owner?.name ?? 'a deleted user'} will be deleted for good.`}
          action="Delete design"
          loading={remove.isPending}
          onClose={() => setDeleting(undefined)}
          onConfirm={() =>
            remove.mutate(deleting.id, {
              onSuccess: () => {
                setDeleting(undefined);
                // The last design of the last page is gone, and so is the page.
                if (projects.data?.items.length === 1 && page > 1)
                  setPage(page - 1);
              },
            })
          }
        />
      )}
    </>
  );
}
