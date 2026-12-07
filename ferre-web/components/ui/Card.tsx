import { classNames } from "@/utils/classNames";
import { HTMLAttributes, ReactNode } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  flush?: boolean;
}

export function Card({ className, children, flush, ...props }: CardProps) {
  return (
    <div className={classNames("panel", !flush && "p-5", className)} {...props}>
      {children}
    </div>
  );
}

interface CardHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function CardHeader({
  title,
  description,
  action,
  className
}: CardHeaderProps) {
  return (
    <div
      className={classNames(
        "flex items-start justify-between gap-4",
        className
      )}
    >
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-ink-900">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs text-ink-500">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export default Card;
