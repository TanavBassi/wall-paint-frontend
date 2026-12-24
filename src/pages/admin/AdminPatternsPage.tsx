import { Grid2x2, Pencil, Plus, Trash2 } from 'lucide-react';
import { type SyntheticEvent, useState } from 'react';
import type { Pattern, PatternShape } from '../../api/types';
import { Button } from '../../components/Button';
import { DataTable } from '../../components/DataTable';
import { Checkbox, Field, SelectField, Slider } from '../../components/Field';
import { ConfirmDialog, Modal } from '../../components/Modal';
import { PageHeader } from '../../components/PageHeader';
import { PatternSwatch } from '../../components/PatternSwatch';
import { QueryView } from '../../components/QueryView';
import { TableSkeleton } from '../../components/Skeleton';
import { EmptyState } from '../../components/States';
import { isSupportedImage } from '../../lib/image';
import { SHAPE_NAMES } from '../../lib/patterns';
import {
  useAdminPatterns,
  useDeletePattern,
  useSavePattern,
} from '../../queries';
import { ColorField } from './ColorField';

function PatternForm({
  pattern,
  onClose,
}: {
  pattern?: Pattern;
  onClose: () => void;
}) {
  const save = useSavePattern();
  // If the pattern is saved but its picture fails, the next try must not add a second pattern.
  const [id, setId] = useState(pattern?.id);
  const [error, setError] = useState('');
  const [look, setLook] = useState({
    shape: pattern?.shape ?? ('stripes' as PatternShape),
    color1: pattern?.color1 ?? '#f0e8fe',
    color2: pattern?.color2 ?? '#a77df3',
    scale: pattern?.scale ?? 1,
  });

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? '').trim();
    const chosen = form.get('image');
    const image = chosen instanceof File && chosen.size ? chosen : undefined;
    if (look.shape === 'image') {
      if (!image && !pattern?.imageUrl) return setError('Choose a picture.');
      if (image && !isSupportedImage(image))
        return setError('Choose a JPG or PNG picture.');
    }
    setError('');
    save.mutate(
      {
        id,
        data: {
          ...look,
          name: text('name'),
          description: text('description'),
          category: text('category'),
          active: form.has('active'),
        },
        image,
        onSaved: setId,
      },
      { onSuccess: onClose },
    );
  };

  return (
    <Modal
      title={pattern ? `Change ${pattern.name}` : 'Add a pattern'}
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <PatternSwatch
          pattern={{ ...look, imageUrl: pattern?.imageUrl }}
          className="h-28 w-full rounded-xl"
        />
        <Field
          label="Name"
          name="name"
          defaultValue={pattern?.name}
          maxLength={60}
          required
        />
        <Field
          label="Category"
          name="category"
          placeholder="Geometric"
          defaultValue={pattern?.category}
          maxLength={40}
          required
        />
        <Field
          label="Description (optional)"
          name="description"
          defaultValue={pattern?.description}
          maxLength={300}
        />
        <SelectField
          label="Shape"
          value={look.shape}
          onChange={(e) =>
            setLook({ ...look, shape: e.target.value as PatternShape })
          }
        >
          {Object.entries(SHAPE_NAMES).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </SelectField>
        {look.shape === 'image' ? (
          <Field
            label="Picture"
            name="image"
            type="file"
            accept="image/jpeg,image/png"
            hint="JPG or PNG. It repeats across the wall, so a picture without visible edges works best."
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <ColorField
              label="Background"
              name="color1"
              defaultValue={look.color1}
              onChange={(color1) => setLook({ ...look, color1 })}
            />
            <ColorField
              label="Shapes"
              name="color2"
              defaultValue={look.color2}
              onChange={(color2) => setLook({ ...look, color2 })}
            />
          </div>
        )}
        <Slider
          label="Starting size"
          shown={`${Math.round(look.scale * 100)}%`}
          min={0.2}
          max={5}
          step={0.05}
          value={look.scale}
          onChange={(scale) => setLook({ ...look, scale })}
        />
        <Checkbox
          name="active"
          label="Users can pick this pattern"
          defaultChecked={pattern?.active ?? true}
        />
        {error && (
          <p role="alert" className="text-danger text-sm font-medium">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" loading={save.isPending}>
          Save pattern
        </Button>
      </form>
    </Modal>
  );
}

export default function AdminPatternsPage() {
  const patterns = useAdminPatterns();
  const remove = useDeletePattern();
  const [editing, setEditing] = useState<Pattern | 'new'>();
  const [deleting, setDeleting] = useState<Pattern>();
  const add = (
    <Button onClick={() => setEditing('new')}>
      <Plus size={18} /> Add pattern
    </Button>
  );
  return (
    <>
      <PageHeader
        title="Patterns"
        text="The designs users can put on a wall."
        action={add}
      />
      <QueryView query={patterns} skeleton={<TableSkeleton />}>
        {(all) =>
          all.length ? (
            <DataTable
              label="Patterns"
              rows={all}
              columns={[
                {
                  title: 'Pattern',
                  cell: (p) => (
                    <span className="flex items-center gap-3 font-semibold whitespace-nowrap">
                      <PatternSwatch
                        pattern={p}
                        className="h-11 w-16 rounded-lg"
                      />
                      {p.name}
                    </span>
                  ),
                },
                { title: 'Category', cell: (p) => p.category },
                { title: 'Shape', cell: (p) => SHAPE_NAMES[p.shape] },
                {
                  title: 'Shown',
                  cell: (p) =>
                    !p.active
                      ? 'Hidden'
                      : p.shape === 'image' && !p.imageUrl
                        ? 'Needs a picture'
                        : 'Visible',
                },
                {
                  title: 'Actions',
                  cell: (p) => (
                    <span className="flex">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Change ${p.name}`}
                        onClick={() => setEditing(p)}
                      >
                        <Pencil size={18} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${p.name}`}
                        onClick={() => setDeleting(p)}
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
              icon={Grid2x2}
              title="No patterns yet"
              text="Add stripes, dots or your own picture for users to try."
              action={add}
            />
          )
        }
      </QueryView>
      {editing && (
        <PatternForm
          pattern={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(undefined)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title="Delete this pattern?"
          text={`${deleting.name} will be removed from the library.`}
          action="Delete pattern"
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
