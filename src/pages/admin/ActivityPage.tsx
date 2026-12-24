import { Activity as ActivityIcon } from 'lucide-react';
import { useState } from 'react';
import type { Activity } from '../../api/types';
import { DataTable } from '../../components/DataTable';
import { PageHeader } from '../../components/PageHeader';
import { Pager } from '../../components/Pager';
import { QueryView } from '../../components/QueryView';
import { TableSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/States';
import { formatDateTime } from '../../lib/format';
import { useActivity } from '../../queries';

const ACTIONS: Record<Activity['type'], string> = {
  register: 'Signed up',
  login: 'Logged in',
  photo_uploaded: 'Uploaded a photo',
  photo_deleted: 'Deleted a photo',
  project_saved: 'Saved a design',
  project_updated: 'Changed a design',
  project_deleted: 'Deleted a design',
  feedback_sent: 'Sent feedback',
};

export default function ActivityPage() {
  const [page, setPage] = useState(1);
  const activity = useActivity(page);
  return (
    <>
      <PageHeader title="Activity" text="What users did, newest first." />
      <QueryView query={activity} skeleton={<TableSkeleton />}>
        {({ items, total, pageSize }) =>
          total ? (
            <>
              <DataTable
                label="Activity"
                rows={items}
                columns={[
                  {
                    title: 'User',
                    cell: (a) => (
                      <>
                        <p className="font-semibold">
                          {a.user?.name ?? 'Deleted user'}
                        </p>
                        <p className="text-muted">{a.user?.email}</p>
                      </>
                    ),
                  },
                  { title: 'Action', cell: (a) => ACTIONS[a.type] },
                  { title: 'Detail', cell: (a) => a.detail || '–' },
                  { title: 'Time', cell: (a) => formatDateTime(a.createdAt) },
                ]}
              />
              <Pager {...{ page, total, pageSize }} onChange={setPage} />
            </>
          ) : (
            <EmptyState
              icon={ActivityIcon}
              title="No activity yet"
              text="Logins, uploads and saved designs show up here."
            />
          )
        }
      </QueryView>
    </>
  );
}
