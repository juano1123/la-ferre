import { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({
  icon,
  title,
  description,
  action
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center border border-ink-200 bg-ink-50 text-ink-400">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-900">
        {title}
      </h3>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-ink-500">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
