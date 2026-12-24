import { Heart } from 'lucide-react';
import { cx } from '../lib/cx';
import { useMe, useToggleFavorite } from '../queries';

export function FavoriteButton({
  kind,
  id,
  name,
}: {
  kind: 'colors' | 'patterns';
  id: string;
  name: string;
}) {
  const { data: me } = useMe();
  const toggle = useToggleFavorite(kind);
  const active =
    me?.[kind === 'colors' ? 'favoriteColors' : 'favoritePatterns'].includes(
      id,
    ) ?? false;
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${name}: favourite`}
      disabled={toggle.isPending}
      onClick={() => toggle.mutate({ id, wanted: !active })}
      className="glass grid size-10 place-items-center rounded-full transition hover:bg-white"
    >
      <Heart
        size={19}
        className={cx(active ? 'fill-pink-600 text-pink-600' : 'text-muted')}
      />
    </button>
  );
}
