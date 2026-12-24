import { ImageUp } from 'lucide-react';
import { type DragEvent, type SyntheticEvent, useEffect, useState } from 'react';
import type { Photo } from '../api/types';
import { cx } from '../lib/cx';
import { isSupportedImage, shrinkPhoto } from '../lib/image';
import { useSettings, useUploadPhoto } from '../queries';
import { Button } from './Button';
import { Checkbox, Field } from './Field';

const MB = 1024 * 1024;

/** Choose a photo, confirm it is your own, upload. */
export function UploadForm({
  onUploaded,
}: {
  onUploaded: (photo: Photo) => void;
}) {
  const settings = useSettings();
  const upload = useUploadPhoto();
  const [file, setFile] = useState<File>();
  const [preview, setPreview] = useState<string>();
  const [error, setError] = useState('');
  const [preparing, setPreparing] = useState(false);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (!file) return;
    const address = URL.createObjectURL(file);
    setPreview(address);
    return () => {
      URL.revokeObjectURL(address);
      setPreview(undefined);
    };
  }, [file]);

  const choose = (chosen?: File) => {
    if (!chosen) return;
    const supported = isSupportedImage(chosen);
    setError(supported ? '' : 'Choose a JPG or PNG photo.');
    setFile(supported ? chosen : undefined);
  };

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    choose(event.dataTransfer.files[0]);
  };

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file) return setError('Choose a photo first.');
    const name = String(new FormData(event.currentTarget).get('name')).trim();
    setPreparing(true);
    try {
      const small = await shrinkPhoto(file);
      const limit = settings.data?.maxUploadMb ?? 10;
      if (small.size > limit * MB)
        return setError(`Photos can be up to ${limit} MB.`);
      upload.mutate(
        { file: small, name: name || 'My room' },
        { onSuccess: onUploaded },
      );
    } catch (problem) {
      setError((problem as Error).message);
    } finally {
      setPreparing(false);
    }
  };

  return (
    <form onSubmit={(e) => void onSubmit(e)} className="space-y-4">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cx(
          'border-brand-300 rounded-card has-focus-visible:outline-brand-400 relative grid min-h-52 cursor-pointer place-items-center overflow-hidden border-2 border-dashed text-center transition has-focus-visible:outline-3',
          over ? 'bg-brand-100' : 'hover:bg-brand-50 bg-white/50',
        )}
      >
        <input
          type="file"
          accept="image/jpeg,image/png"
          aria-label="Room photo"
          className="sr-only"
          onChange={(e) => choose(e.target.files?.[0])}
        />
        {preview ? (
          <>
            <img
              src={preview}
              alt="The photo you chose"
              className="max-h-72 w-full object-contain"
            />
            <span className="glass absolute right-3 bottom-3 rounded-lg px-3 py-1.5 text-sm font-semibold">
              Change photo
            </span>
          </>
        ) : (
          <span className="p-6">
            <ImageUp size={34} aria-hidden className="text-brand-600 mx-auto" />
            <span className="mt-3 block font-semibold">
              Drop a room photo here, or click to choose
            </span>
            <span className="text-muted mt-1 block text-sm">
              JPG or PNG. Daylight and an empty wall work best.
            </span>
          </span>
        )}
      </label>
      {error && (
        <p role="alert" className="text-danger text-sm font-medium">
          {error}
        </p>
      )}
      <Field
        key={file?.name}
        label="Name of the room"
        name="name"
        maxLength={120}
        defaultValue={file?.name.replace(/\.[^.]+$/, '').slice(0, 120)}
        placeholder="Living room"
      />
      <Checkbox
        required
        label="This photo is my own, or I have permission to use it."
      />
      <Button
        type="submit"
        className="w-full"
        loading={preparing || upload.isPending}
      >
        Upload and start painting
      </Button>
    </form>
  );
}
