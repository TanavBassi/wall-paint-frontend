import { Eye, EyeOff, type LucideIcon } from 'lucide-react';
import {
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useId,
  useState,
} from 'react';
import { cx } from '../lib/cx';

interface WrapProps {
  label: string;
  hint?: string;
  /** Keeps the label for screen readers only, when the icon and placeholder say enough. */
  hideLabel?: boolean;
  className?: string;
}

function Wrap({
  id,
  label,
  hint,
  hideLabel,
  className,
  children,
}: WrapProps & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className={cx(
          'mb-1.5 block text-sm font-medium',
          hideLabel && 'sr-only',
        )}
      >
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-muted mt-1.5 text-sm">
          {hint}
        </p>
      )}
    </div>
  );
}

type FieldProps = WrapProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
    icon?: LucideIcon;
    end?: ReactNode;
  };

export function Field({
  label,
  hint,
  hideLabel,
  className,
  icon: Icon,
  end,
  ...input
}: FieldProps) {
  const id = useId();
  return (
    <Wrap {...{ id, label, hint, hideLabel, className }}>
      <div className="relative">
        {Icon && (
          <Icon
            size={20}
            aria-hidden
            className="text-muted pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
          />
        )}
        <input
          id={id}
          aria-describedby={hint && `${id}-hint`}
          className={cx('control', !!Icon && 'pl-11', !!end && 'pr-12')}
          {...input}
        />
        {end && (
          <div className="absolute top-1/2 right-1.5 -translate-y-1/2">
            {end}
          </div>
        )}
      </div>
    </Wrap>
  );
}

export function PasswordField(props: Omit<FieldProps, 'type' | 'end'>) {
  const [shown, setShown] = useState(false);
  return (
    <Field
      {...props}
      type={shown ? 'text' : 'password'}
      end={
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? 'Hide password' : 'Show password'}
          className="text-muted hover:text-ink grid size-9 place-items-center rounded-lg"
        >
          {shown ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      }
    />
  );
}

export function TextArea({
  label,
  hint,
  hideLabel,
  className,
  ...input
}: WrapProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>) {
  const id = useId();
  return (
    <Wrap {...{ id, label, hint, hideLabel, className }}>
      <textarea
        id={id}
        rows={3}
        aria-describedby={hint && `${id}-hint`}
        className="control"
        {...input}
      />
    </Wrap>
  );
}

export function SelectField({
  label,
  hint,
  hideLabel,
  className,
  ...input
}: WrapProps & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'>) {
  const id = useId();
  return (
    <Wrap {...{ id, label, hint, hideLabel, className }}>
      <select
        id={id}
        aria-describedby={hint && `${id}-hint`}
        className="control"
        {...input}
      />
    </Wrap>
  );
}

export function Checkbox({
  label,
  className,
  ...input
}: { label: ReactNode; className?: string } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'className'
>) {
  return (
    <label className={cx('flex items-start gap-2.5', className)}>
      <input
        type="checkbox"
        className="accent-brand-600 mt-0.5 size-4.5 shrink-0"
        {...input}
      />
      <span>{label}</span>
    </label>
  );
}

export function Slider({
  label,
  shown,
  value,
  onChange,
  ...input
}: {
  label: string;
  /** The value as the user reads it, for example "80%". */
  shown: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex justify-between text-sm">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <span className="text-muted tabular-nums">{shown}</span>
      </div>
      <input
        id={id}
        type="range"
        value={value}
        aria-valuetext={shown}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-brand-600 h-7 w-full"
        {...input}
      />
    </div>
  );
}

/** A row of choices where one is active. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="rounded-control bg-brand-600/10 flex gap-1 p-1"
    >
      {options.map(({ value: option, label: text, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="text-muted hover:text-ink aria-pressed:text-brand-700 flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold whitespace-nowrap transition aria-pressed:bg-white aria-pressed:shadow-sm"
        >
          {Icon && <Icon size={16} aria-hidden />}
          {text}
        </button>
      ))}
    </div>
  );
}
