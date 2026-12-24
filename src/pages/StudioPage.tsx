import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { ButtonLink } from '../components/Button';
import { StudioSkeleton } from '../components/Skeleton';
import { ErrorState } from '../components/States';
import { useMe, usePhotoFile, usePhotos, useProject } from '../queries';
import { Editor } from '../studio/Editor';
import { type Design, MAX_NAME, newWall } from '../studio/types';

/**
 * Loads what the editor needs. The address says what to open:
 *   /app/studio?photo=…   a new design on this photo
 *   /app/studio?design=…  a saved design
 */
export default function StudioPage() {
  const [params, setParams] = useSearchParams();
  // Saving a new design changes the address. The open editor must not start again because of it.
  const [{ designId, newPhotoId }] = useState({
    designId: params.get('design') ?? undefined,
    newPhotoId: params.get('photo') ?? undefined,
  });

  const { data: me } = useMe();
  const project = useProject(designId);
  const photos = usePhotos();
  const photoId = newPhotoId ?? project.data?.photoId;
  const file = usePhotoFile(photoId ?? '', photoId !== undefined);
  const [opened, setOpened] = useState<{
    photo: ImageBitmap;
    initial: Design;
  }>();
  const [broken, setBroken] = useState(false);

  const photoName = photos.data?.find((p) => p.id === newPhotoId)?.name;
  const ready = designId ? project.isSuccess : !photos.isPending;

  useEffect(() => {
    if (opened || !file.data || !ready) return;
    let current = true;
    createImageBitmap(file.data).then(
      (photo) => {
        if (!current) return;
        setOpened({
          photo,
          initial: project.data
            ? { name: project.data.name, walls: project.data.walls }
            : {
                name: (photoName ?? 'My room').slice(0, MAX_NAME),
                walls: [newWall(0)],
              },
        });
      },
      () => current && setBroken(true),
    );
    return () => void (current = false);
  }, [opened, file.data, ready, project.data, photoName]);

  if (!designId && !newPhotoId) return <Navigate to="/app/new" replace />;

  const error = project.error ?? file.error;
  if (!opened && (error || broken))
    return (
      <div className="mx-auto grid min-h-dvh max-w-lg content-center gap-4 p-4">
        <ErrorState
          message={error?.message ?? 'This photo could not be opened.'}
          onRetry={() => window.location.reload()}
        />
        <ButtonLink to="/app" variant="ghost">
          Back to the dashboard
        </ButtonLink>
      </div>
    );
  if (!opened || !me || !photoId) return <StudioSkeleton />;

  return (
    <Editor
      photo={opened.photo}
      initial={opened.initial}
      photoId={photoId}
      userId={me.id}
      designId={designId}
      onSaved={({ id }) => setParams({ design: id }, { replace: true })}
    />
  );
}
