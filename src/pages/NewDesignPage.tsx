import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Photo } from '../api/types';
import { Button, ButtonLink } from '../components/Button';
import { Glass } from '../components/Glass';
import { ConfirmDialog } from '../components/Modal';
import { PageHeader } from '../components/PageHeader';
import { PhotoImage } from '../components/PhotoImage';
import { QueryView } from '../components/QueryView';
import { CardGridSkeleton } from '../components/Skeleton';
import { UploadForm } from '../components/UploadForm';
import { plural } from '../lib/format';
import { useDeletePhoto, usePhotos } from '../queries';

const studio = (photoId: string) => `/app/studio?photo=${photoId}`;

function PhotoCard({ photo }: { photo: Photo }) {
  const [asking, setAsking] = useState(false);
  const remove = useDeletePhoto();
  return (
    <Glass className="p-3">
      <PhotoImage
        id={photo.id}
        alt={photo.name}
        className="aspect-4/3 rounded-xl"
      />
      <h3 className="mt-3 truncate">{photo.name}</h3>
      <p className="text-muted text-sm">
        {plural(photo.projectCount, 'saved design')}
      </p>
      <div className="mt-3 flex gap-2">
        <ButtonLink to={studio(photo.id)} size="sm" className="flex-1">
          New design
        </ButtonLink>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Delete ${photo.name}`}
          onClick={() => setAsking(true)}
        >
          <Trash2 size={16} />
        </Button>
      </div>
      {asking && (
        <ConfirmDialog
          title="Delete this photo?"
          text={
            photo.projectCount
              ? `"${photo.name}" and its ${plural(photo.projectCount, 'saved design')} will be deleted for good.`
              : `"${photo.name}" will be deleted for good.`
          }
          action="Delete photo"
          loading={remove.isPending}
          onClose={() => setAsking(false)}
          onConfirm={() =>
            remove.mutate(photo.id, { onSuccess: () => setAsking(false) })
          }
        />
      )}
    </Glass>
  );
}

export default function NewDesignPage() {
  const navigate = useNavigate();
  const photos = usePhotos();
  return (
    <>
      <PageHeader
        title="Create a new design"
        text="Upload a room photo, or use one you uploaded before. You can make many designs for one photo."
      />
      <Glass className="max-w-2xl">
        <UploadForm onUploaded={({ id }) => void navigate(studio(id))} />
      </Glass>
      <h2 className="mt-10 mb-4 text-xl">Your room photos</h2>
      <QueryView query={photos} skeleton={<CardGridSkeleton count={3} />}>
        {(all) =>
          all.length ? (
            <div className="card-grid">
              {all.map((photo) => (
                <PhotoCard key={photo.id} photo={photo} />
              ))}
            </div>
          ) : (
            <p className="text-muted">
              Photos you upload stay here, so you only upload each room once.
            </p>
          )
        }
      </QueryView>
    </>
  );
}
