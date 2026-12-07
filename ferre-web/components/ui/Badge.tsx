import { BadgeTone } from "@/utils/format";
import { classNames } from "@/utils/classNames";
import { HTMLAttributes, ReactNode } from "react";

const TONES: Record<BadgeTone, string> = {
  neutral: "border-ink-200 bg-ink-50 text-ink-600",
  dark: "border-ink-900 bg-ink-900 text-white",
  success: "border-success-200/30 bg-success-50 text-success-200",
  warning: "border-warning-200/30 bg-warning-50 text-warning-200",
  danger: "border-error-200/30 bg-error-50 text-error-200",
  outline: "border-ink-300 bg-transparent text-ink-700"
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

export default function Badge({
  tone = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={classNames(
        "inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em]",
        TONES[tone],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
