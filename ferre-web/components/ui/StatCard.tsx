import { classNames } from "@/utils/classNames";
import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}

export default function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "light",
  className
}: StatCardProps) {
  const dark = tone === "dark";

  return (
    <div
      className={classNames(
        "relative overflow-hidden border p-5",
        dark
          ? "border-ink-900 bg-ink-900 text-white"
          : "border-ink-200 bg-white text-ink-900",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={classNames(
            "text-[10px] font-semibold uppercase tracking-[0.18em]",
            dark ? "text-ink-300" : "text-ink-400"
          )}
        >
          {label}
        </p>
        {icon && (
          <span className={classNames(dark ? "text-ink-400" : "text-ink-300")}>
            {icon}
          </span>
        )}
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight sm:text-[26px]">
        {value}
      </p>
      {hint && (
        <p
          className={classNames(
            "mt-1.5 text-xs",
            dark ? "text-ink-400" : "text-ink-500"
          )}
        >
          {hint}
        </p>
      )}
      {dark && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-4 text-[92px] font-bold leading-none text-white/[0.04]"
        >
          #
        </span>
      )}
    </div>
  );
}
