import { Search } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { DataTable } from '../../components/DataTable';
import { Field } from '../../components/Field';
import { PageHeader } from '../../components/PageHeader';
import { QueryView } from '../../components/QueryView';
import { TableSkeleton } from '../../components/Skeleton';
import { formatDate, formatDuration, timeAgo } from '../../lib/format';
import { useAdminUsers, useMe, useUpdateUser } from '../../queries';

export default function UsersPage() {
  const { data: me } = useMe();
  const users = useAdminUsers();
  const update = useUpdateUser();
  const [search, setSearch] = useState('');
  const word = search.trim().toLowerCase();
  return (
    <>
      <PageHeader
        title="Users"
        text="Make somebody an administrator, or block an account."
        action={
          <Field
            label="Search users"
            hideLabel
            icon={Search}
            type="search"
            placeholder="Name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        }
      />
      <QueryView query={users} skeleton={<TableSkeleton />}>
        {(all) => (
          <DataTable
            label="Users"
            rows={all.filter((u) =>
              `${u.name} ${u.email}`.toLowerCase().includes(word),
            )}
            columns={[
              {
                title: 'User',
                cell: (u) => (
                  <>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-muted">{u.email}</p>
                  </>
                ),
              },
              { title: 'Joined', cell: (u) => formatDate(u.createdAt) },
              {
                title: 'Last login',
                cell: (u) => (u.lastLoginAt ? timeAgo(u.lastLoginAt) : 'Never'),
              },
              { title: 'Photos', cell: (u) => u.photoCount },
              { title: 'Designs', cell: (u) => u.projectCount },
              { title: 'Time', cell: (u) => formatDuration(u.activeSeconds) },
              {
                title: 'Role',
                cell: (u) => (
                  <select
                    aria-label={`Role of ${u.name}`}
                    value={u.role}
                    // The server refuses this too, so an admin cannot lock themselves out.
                    disabled={u.id === me?.id || update.isPending}
                    onChange={(e) =>
                      update.mutate({
                        id: u.id,
                        role: e.target.value as typeof u.role,
                      })
                    }
                    className="control w-auto py-1.5 text-sm"
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                ),
              },
              {
                title: 'Access',
                cell: (u) =>
                  u.id === me?.id ? (
                    'You'
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={update.isPending}
                      className={u.active ? 'text-danger' : undefined}
                      onClick={() =>
                        update.mutate({ id: u.id, active: !u.active })
                      }
                    >
                      {u.active ? 'Block' : 'Unblock'}
                    </Button>
                  ),
              },
            ]}
          />
        )}
      </QueryView>
    </>
  );
}
