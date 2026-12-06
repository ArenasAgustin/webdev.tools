import { type ChangeEvent, memo } from "react";
import { cn } from "@/utils/cn";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  containerClassName?: string;
}

export const Checkbox = memo(function Checkbox({
  checked,
  onChange,
  label,
  containerClassName = "",
}: CheckboxProps) {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange(event.target.checked);
  };

  return (
    <label
      className={cn("flex min-h-target items-center gap-2 cursor-pointer", containerClassName)}
    >
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-line-strong bg-surface-sunken accent-primary"
        checked={checked}
        onChange={handleChange}
      />
      <span className="text-text-muted">{label}</span>
    </label>
  );
});
