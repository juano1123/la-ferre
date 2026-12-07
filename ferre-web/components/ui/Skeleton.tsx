import { classNames } from "@/utils/classNames";

export default function Skeleton({ className }: { className?: string }) {
  return <div className={classNames("animate-pulse bg-ink-100", className)} />;
}
