import { cn } from "@/utils/cn";

interface RadioOption<T> {
  value: T;
  label: string;
}

interface RadioGroupProps<T extends string> {
  /** Form name shared by the radios (not shown or announced) */
  name: string;
  /** Accessible name of the group, announced by screen readers */
  label: string;
  value: T;
  options: RadioOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/**
 * Radio button group on Forest tokens
 */
export function RadioGroup<T extends string>({
  name,
  label,
  value,
  options,
  onChange,
  className = "",
}: RadioGroupProps<T>) {
  return (
    <fieldset className={cn("flex gap-4 mt-2", className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="flex min-h-target items-center gap-2 cursor-pointer">
          <input
            type="radio"
            name={name}
            className="h-4 w-4 border-line-strong bg-surface-sunken accent-primary"
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span className="text-text-muted">{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
