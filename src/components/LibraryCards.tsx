import type { Color, Pattern } from '../api/types';
import { FavoriteButton } from './FavoriteButton';
import { Glass } from './Glass';
import { PatternSwatch } from './PatternSwatch';

const FINISH_NAMES = { matte: 'Matte', satin: 'Satin', glossy: 'Glossy' };

export const ColorCard = ({ color }: { color: Color }) => (
  <Glass className="relative p-3">
    <div className="absolute top-5 right-5">
      <FavoriteButton kind="colors" id={color.id} name={color.name} />
    </div>
    <div
      className="flex h-32 items-end overflow-hidden rounded-xl"
      style={{ background: color.hex }}
    >
      {color.shades.map((shade) => (
        <div
          key={shade.name}
          title={`${shade.name} ${shade.hex}`}
          className="h-8 flex-1"
          style={{ background: shade.hex }}
        />
      ))}
    </div>
    <h3 className="mt-3">{color.name}</h3>
    <p className="text-muted text-sm">
      {[color.hex.toUpperCase(), color.brand].filter(Boolean).join(', ')}
    </p>
    <p className="text-muted mt-1 text-sm">
      {color.finishes.map((f) => FINISH_NAMES[f]).join(', ')}
    </p>
  </Glass>
);

export const PatternCard = ({ pattern }: { pattern: Pattern }) => (
  <Glass className="relative p-3">
    <div className="absolute top-5 right-5">
      <FavoriteButton kind="patterns" id={pattern.id} name={pattern.name} />
    </div>
    <PatternSwatch pattern={pattern} className="h-32 w-full rounded-xl" />
    <h3 className="mt-3">{pattern.name}</h3>
    <p className="text-muted text-sm">
      {pattern.description || pattern.category}
    </p>
  </Glass>
);
