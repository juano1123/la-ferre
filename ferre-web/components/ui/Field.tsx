import { classNames } from "@/utils/classNames";
import { ReactNode } from "react";

interface FieldProps {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
}

export default function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children
}: FieldProps) {
  return (
    <div className={classNames("space-y-1.5", className)}>
      <label className="field-label flex items-center gap-1" htmlFor={htmlFor}>
        {label}
        {required && <span aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-error-200">{error}</p>
      ) : hint ? (
        <p className="text-xs text-ink-500">{hint}</p>
      ) : null}
    </div>
  );
}
