import { Check } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface ChoiceChipsProps<T extends string | number> {
  options: { value: T; label: string }[];
  value: T[];
  onChange: (value: T[]) => void;
  ariaLabel?: string;
}

/** Multiple choice as toggle chips (work modes, employment types). */
export const ChoiceChips = <T extends string | number>({
  options,
  value,
  onChange,
  ariaLabel,
}: ChoiceChipsProps<T>) => (
  <div role="group" aria-label={ariaLabel} className="flex flex-wrap gap-2">
    {options.map((option) => {
      const selected = value.includes(option.value);
      return (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={selected}
          onClick={() =>
            onChange(selected ? value.filter((v) => v !== option.value) : [...value, option.value])
          }
          className={cn(
            'inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition',
            selected
              ? 'border-primary bg-primary-soft text-primary'
              : 'border-border bg-surface text-muted hover:border-border-strong hover:text-foreground',
          )}
        >
          {selected && <Check className="size-3.5" />}
          {option.label}
        </button>
      );
    })}
  </div>
);
