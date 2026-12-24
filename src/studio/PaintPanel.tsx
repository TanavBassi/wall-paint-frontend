import { Check, Search } from 'lucide-react';
import { useState } from 'react';
import type { Color, Pattern } from '../api/types';
import { Slider, Segmented } from '../components/Field';
import { PatternSwatch } from '../components/PatternSwatch';
import { QueryView } from '../components/QueryView';
import { Loading, Skeleton } from '../components/Skeleton';
import { isLight } from '../lib/color';
import { cx } from '../lib/cx';
import { useColors, useMe, usePatterns } from '../queries';
import type { Paint } from './types';

const percent = (value: number) => `${Math.round(value * 100)}%`;

const SwatchSkeleton = () => (
  <Loading>
    <div className="grid grid-cols-6 gap-2">
      {Array.from({ length: 18 }, (_, i) => (
        <Skeleton key={i} className="aspect-square" />
      ))}
    </div>
  </Loading>
);

/** Favourites first, the rest in the order the server gave. */
const favoritesFirst = <T extends { id: string }>(
  items: T[],
  ids: string[],
) => [
  ...items.filter((x) => ids.includes(x.id)),
  ...items.filter((x) => !ids.includes(x.id)),
];

function Swatch({
  hex,
  name,
  active,
  onPick,
}: {
  hex: string;
  name: string;
  active: boolean;
  onPick: () => void;
}) {
  return (
    <button
      type="button"
      title={`${name} ${hex}`}
      aria-label={name}
      aria-pressed={active}
      onClick={onPick}
      style={{ background: hex }}
      className={cx(
        'grid aspect-square place-items-center rounded-lg border border-black/10 transition hover:scale-108',
        active && 'ring-brand-600 ring-2 ring-offset-2',
      )}
    >
      {active && (
        <Check size={16} className={isLight(hex) ? 'text-ink' : 'text-white'} />
      )}
    </button>
  );
}

function ColorPicker({
  hex,
  onPick,
}: {
  hex: string;
  onPick: (hex: string, color?: Color) => void;
}) {
  const colors = useColors();
  const { data: me } = useMe();
  const [search, setSearch] = useState('');
  const word = search.trim().toLowerCase();
  const selected = colors.data?.find(
    (c) => c.hex === hex || c.shades.some((s) => s.hex === hex),
  );
  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={16}
            aria-hidden
            className="text-muted absolute top-1/2 left-3 -translate-y-1/2"
          />
          <input
            type="search"
            aria-label="Search colours"
            placeholder="Name or room"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="control min-h-10 py-1.5 pl-9 text-sm"
          />
        </div>
        <label className="control relative flex min-h-10 w-auto items-center gap-2 py-1.5 text-sm font-medium has-focus-visible:outline-3">
          <span
            className="size-5 rounded border border-black/10"
            style={{ background: hex }}
          />
          Own colour
          <input
            type="color"
            value={hex}
            onChange={(e) => onPick(e.target.value.toLowerCase())}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
      <QueryView query={colors} skeleton={<SwatchSkeleton />}>
        {(all) => {
          const found = favoritesFirst(all, me?.favoriteColors ?? []).filter(
            (c) =>
              [c.name, c.brand, ...c.tags].some((text) =>
                text.toLowerCase().includes(word),
              ),
          );
          return found.length ? (
            <div className="grid grid-cols-6 gap-2">
              {found.map((color) => (
                <Swatch
                  key={color.id}
                  hex={color.hex}
                  name={color.name}
                  active={color.id === selected?.id}
                  onPick={() => onPick(color.hex, color)}
                />
              ))}
            </div>
          ) : (
            <p className="text-muted text-sm">
              {all.length
                ? 'No colour has this name. Try another word.'
                : 'The colour library is still empty. Use "Own colour" for now.'}
            </p>
          );
        }}
      </QueryView>
      {selected && (
        <div>
          <p className="text-sm font-medium">{selected.name}</p>
          {selected.shades.length > 0 && (
            <div className="mt-2 grid grid-cols-6 gap-2">
              {[
                { name: selected.name, hex: selected.hex },
                ...selected.shades,
              ].map((shade) => (
                <Swatch
                  key={shade.name}
                  hex={shade.hex}
                  name={shade.name}
                  active={shade.hex === hex}
                  onPick={() => onPick(shade.hex, selected)}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PatternPicker({
  selected,
  onPick,
}: {
  selected?: string;
  onPick: (pattern: Pattern) => void;
}) {
  const patterns = usePatterns();
  const { data: me } = useMe();
  return (
    <QueryView query={patterns} skeleton={<SwatchSkeleton />}>
      {(all) =>
        all.length ? (
          <div className="grid grid-cols-3 gap-2">
            {favoritesFirst(all, me?.favoritePatterns ?? []).map((pattern) => (
              <button
                key={pattern.id}
                type="button"
                aria-pressed={pattern.id === selected}
                onClick={() => onPick(pattern)}
                className="aria-pressed:ring-brand-600 overflow-hidden rounded-lg border border-black/10 text-left aria-pressed:ring-2 aria-pressed:ring-offset-2"
              >
                <PatternSwatch pattern={pattern} className="h-16 w-full" />
                <span className="block truncate bg-white/80 px-2 py-1 text-xs font-medium">
                  {pattern.name}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-muted text-sm">
            There are no patterns in the library yet.
          </p>
        )
      }
    </QueryView>
  );
}

/** Everything about the paint on one wall. `key` groups changes into one undo step. */
export function PaintPanel({
  paint,
  onChange,
}: {
  paint: Paint;
  onChange: (change: Partial<Paint>, key?: string) => void;
}) {
  const patterns = usePatterns();
  const [slot, setSlot] = useState<'color1' | 'color2'>('color1');
  const isPicture = paint.type === 'pattern' && paint.shape === 'image';
  // A plain wall has only one colour.
  const active = paint.type === 'solid' ? 'color1' : slot;

  const setType = (type: Paint['type']) => {
    const first = patterns.data?.[0];
    if (type === 'pattern' && !paint.patternId && first) pickPattern(first);
    else onChange({ type });
  };
  const pickPattern = (pattern: Pattern) =>
    onChange({
      type: 'pattern',
      patternId: pattern.id,
      shape: pattern.shape,
      color1: pattern.color1,
      color2: pattern.color2,
      colorId: undefined,
      scale: pattern.scale,
    });

  return (
    <div className="space-y-5">
      <Segmented
        label="Kind of paint"
        value={paint.type}
        onChange={setType}
        options={[
          { value: 'solid', label: 'Plain' },
          { value: 'dual', label: 'Two-tone' },
          { value: 'pattern', label: 'Pattern' },
        ]}
      />

      {paint.type === 'pattern' && (
        <PatternPicker selected={paint.patternId} onPick={pickPattern} />
      )}

      {!isPicture && (
        <>
          {paint.type !== 'solid' && (
            <Segmented
              label="Colour to change"
              value={active}
              onChange={setSlot}
              options={
                paint.type === 'dual'
                  ? [
                      { value: 'color1', label: 'Top colour' },
                      { value: 'color2', label: 'Bottom colour' },
                    ]
                  : [
                      { value: 'color1', label: 'Background' },
                      { value: 'color2', label: 'Shapes' },
                    ]
              }
            />
          )}
          <ColorPicker
            hex={paint[active]}
            onPick={(hex, color) =>
              onChange(
                {
                  [active]: hex,
                  // Only the main colour is remembered as a library colour.
                  ...(active === 'color1' && { colorId: color?.id }),
                },
                // The browser's colour window sends every colour on the way.
                color ? undefined : `own-${active}`,
              )
            }
          />
        </>
      )}

      <Segmented
        label="Finish"
        value={paint.finish}
        onChange={(finish) => onChange({ finish })}
        options={[
          { value: 'matte', label: 'Matte' },
          { value: 'satin', label: 'Satin' },
          { value: 'glossy', label: 'Glossy' },
        ]}
      />

      <div className="space-y-2">
        <Slider
          label="Opacity"
          shown={percent(paint.opacity)}
          min={0}
          max={1}
          step={0.01}
          value={paint.opacity}
          onChange={(opacity) => onChange({ opacity }, 'opacity')}
        />
        <Slider
          label="Brightness"
          shown={percent(paint.brightness)}
          min={0.5}
          max={1.5}
          step={0.01}
          value={paint.brightness}
          onChange={(brightness) => onChange({ brightness }, 'brightness')}
        />
        {paint.type === 'dual' && (
          <Slider
            label="Where the second colour starts"
            shown={percent(paint.split)}
            min={0}
            max={1}
            step={0.01}
            value={paint.split}
            onChange={(split) => onChange({ split }, 'split')}
          />
        )}
        {paint.type === 'pattern' && (
          <Slider
            label="Pattern size"
            shown={percent(paint.scale)}
            min={0.2}
            max={5}
            step={0.05}
            value={paint.scale}
            onChange={(scale) => onChange({ scale }, 'scale')}
          />
        )}
        {paint.type !== 'solid' && (
          <Slider
            label="Angle"
            shown={`${paint.angle}°`}
            min={-90}
            max={90}
            step={1}
            value={paint.angle}
            onChange={(angle) => onChange({ angle }, 'angle')}
          />
        )}
      </div>
    </div>
  );
}
