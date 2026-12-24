import { useState } from 'react';
import { Field } from '../../components/Field';
import { HEX } from '../../lib/color';

/** A colour code to type, with the browser's colour window next to it. */
export function ColorField({
  label,
  name,
  defaultValue,
  className,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue: string;
  className?: string;
  onChange?: (hex: string) => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const valid = HEX.test(value.trim());
  const change = (next: string) => {
    setValue(next);
    if (HEX.test(next.trim())) onChange?.(next.trim());
  };
  return (
    <Field
      className={className}
      label={label}
      name={name}
      value={value}
      onChange={(e) => change(e.target.value)}
      pattern="\s*#[0-9a-fA-F]{6}\s*"
      title="A colour code like #a1b2c3"
      aria-invalid={!valid}
      required
      end={
        <input
          type="color"
          aria-label={`${label}: open the colour window`}
          value={valid ? value.trim() : '#ffffff'}
          onChange={(e) => change(e.target.value)}
          className="size-9 cursor-pointer rounded-lg"
        />
      }
    />
  );
}
