import { Palette, Pencil, Plus, Trash2, X } from 'lucide-react';
import { type SyntheticEvent, useState } from 'react';
import type { Color, Finish } from '../../api/types';
import { Button } from '../../components/Button';
import { DataTable } from '../../components/DataTable';
import { Checkbox, Field } from '../../components/Field';
import { ConfirmDialog, Modal } from '../../components/Modal';
import { PageHeader } from '../../components/PageHeader';
import { QueryView } from '../../components/QueryView';
import { TableSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/States';
import { useAdminColors, useDeleteColor, useSaveColor } from '../../queries';
import { ColorField } from './ColorField';

const FINISHES: { value: Finish; label: string }[] = [
  { value: 'matte', label: 'Matte' },
  { value: 'satin', label: 'Satin' },
  { value: 'glossy', label: 'Glossy' },
];
const MAX_SHADES = 12;

function ColorForm({ color, onClose }: { color?: Color; onClose: () => void }) {
  const save = useSaveColor();
  const [error, setError] = useState('');
  const [nextKey, setNextKey] = useState(color?.shades.length ?? 0);
  const [shades, setShades] = useState(
    color?.shades.map((shade, key) => ({ ...shade, key })) ?? [],
  );

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name)).trim();
    const finishes = form.getAll('finish') as Finish[];
    if (!finishes.length) return setError('Choose at least one finish.');
    setError('');
    save.mutate(
      {
        id: color?.id,
        data: {
          name: text('name'),
          hex: text('hex'),
          brand: text('brand'),
          finishes,
          tags: text('tags')
            .split(',')
            .map((tag) => tag.trim())
            .filter(Boolean),
          shades: shades.map(({ key }) => ({
            name: text(`shade-name-${key}`),
            hex: text(`shade-hex-${key}`),
          })),
          active: form.has('active'),
        },
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal
      title={color ? `Change ${color.name}` : 'Add a colour'}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Field
          label="Name"
          name="name"
          defaultValue={color?.name}
          maxLength={60}
          required
        />
        <ColorField
          label="Colour"
          name="hex"
          defaultValue={color?.hex ?? '#8b5cd6'}
        />
        <Field
          label="Brand (optional)"
          name="brand"
          defaultValue={color?.brand}
          maxLength={60}
        />
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium">Finishes</legend>
          <div className="flex gap-5">
            {FINISHES.map(({ value, label }) => (
              <Checkbox
                key={value}
                name="finish"
                value={value}
                label={label}
                defaultChecked={(color?.finishes ?? ['matte']).includes(value)}
              />
            ))}
          </div>
        </fieldset>
        <Field
          label="Tags"
          name="tags"
          hint="Separate them with commas, for example: Bedroom, Neutral"
          defaultValue={color?.tags.join(', ')}
        />
        <fieldset className="space-y-3">
          <legend className="mb-1.5 text-sm font-medium">Shades</legend>
          {shades.map((shade, i) => (
            <div key={shade.key} className="flex items-end gap-2">
              <Field
                className="flex-1"
                label={`Name of shade ${i + 1}`}
                name={`shade-name-${shade.key}`}
                defaultValue={shade.name}
                maxLength={60}
                required
              />
              <ColorField
                className="w-36"
                label="Colour"
                name={`shade-hex-${shade.key}`}
                defaultValue={shade.hex}
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove shade ${i + 1}`}
                onClick={() => setShades(shades.filter((s) => s !== shade))}
              >
                <X size={18} />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            size="sm"
            disabled={shades.length >= MAX_SHADES}
            onClick={() => {
              setShades([
                ...shades,
                { key: nextKey, name: '', hex: '#c7adfa' },
              ]);
              setNextKey(nextKey + 1);
            }}
          >
            <Plus size={16} /> Add shade
          </Button>
        </fieldset>
        <Checkbox
          name="active"
          label="Users can pick this colour"
          defaultChecked={color?.active ?? true}
        />
        {error && (
          <p role="alert" className="text-danger text-sm font-medium">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" loading={save.isPending}>
          Save colour
        </Button>
      </form>
    </Modal>
  );
}

export default function AdminColorsPage() {
  const colors = useAdminColors();
  const remove = useDeleteColor();
  const [editing, setEditing] = useState<Color | 'new'>();
  const [deleting, setDeleting] = useState<Color>();
  const add = (
    <Button onClick={() => setEditing('new')}>
      <Plus size={18} /> Add colour
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Colours"
        text="The paint colours users can choose from."
        action={add}
      />
      <QueryView query={colors} skeleton={<TableSkeleton />}>
        {(all) =>
          all.length ? (
            <DataTable
              label="Colours"
              rows={all}
              columns={[
                {
                  title: 'Colour',
                  cell: (c) => (
                    <span className="flex items-center gap-3 font-semibold whitespace-nowrap">
                      <span
                        className="size-9 rounded-lg border border-black/10"
                        style={{ background: c.hex }}
                      />
                      {c.name}
                    </span>
                  ),
                },
                { title: 'Code', cell: (c) => c.hex.toUpperCase() },
                { title: 'Brand', cell: (c) => c.brand || '–' },
                { title: 'Tags', cell: (c) => c.tags.join(', ') || '–' },
                { title: 'Shades', cell: (c) => c.shades.length },
                {
                  title: 'Shown',
                  cell: (c) => (c.active ? 'Visible' : 'Hidden'),
                },
                {
                  title: 'Actions',
                  cell: (c) => (
                    <span className="flex">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Change ${c.name}`}
                        onClick={() => setEditing(c)}
                      >
                        <Pencil size={18} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${c.name}`}
                        onClick={() => setDeleting(c)}
                      >
                        <Trash2 size={18} />
                      </Button>
                    </span>
                  ),
                },
              ]}
            />
          ) : (
            <EmptyState
              icon={Palette}
              title="No colours yet"
              text="Add the first colour, and users can paint with it."
              action={add}
            />
          )
        }
      </QueryView>
      {editing && (
        <ColorForm
          color={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(undefined)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this colour?"
          text={`${deleting.name} will be removed from the library. Designs that use it keep their look.`}
          action="Delete colour"
          loading={remove.isPending}
          onClose={() => setDeleting(undefined)}
          onConfirm={() =>
            remove.mutate(deleting.id, {
              onSuccess: () => setDeleting(undefined),
            })
          }
        />
      )}
    </>
  );
}
