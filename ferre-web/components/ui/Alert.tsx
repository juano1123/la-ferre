import { classNames } from "@/utils/classNames";
import { AlertCircle, CheckCircle, Info } from "react-feather";
import { ReactNode } from "react";

type AlertTone = "error" | "success" | "info" | "warning";

const TONES: Record<AlertTone, { wrap: string; icon: ReactNode }> = {
  error: {
    wrap: "border-error-200/30 bg-error-50 text-error-300",
    icon: <AlertCircle size={16} />
  },
  success: {
    wrap: "border-success-200/30 bg-success-50 text-success-300",
    icon: <CheckCircle size={16} />
  },
  info: {
    wrap: "border-ink-300 bg-ink-50 text-ink-700",
    icon: <Info size={16} />
  },
  warning: {
    wrap: "border-warning-200/30 bg-warning-50 text-warning-200",
    icon: <AlertCircle size={16} />
  }
};

interface AlertProps {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}

export default function Alert({
  tone = "error",
  children,
  className
}: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={classNames(
        "flex items-start gap-2 border px-3 py-2.5 text-xs font-medium leading-relaxed",
        TONES[tone].wrap,
        className
      )}
    >
      <span className="mt-0.5 shrink-0">{TONES[tone].icon}</span>
      <span>{children}</span>
    </div>
  );
}
