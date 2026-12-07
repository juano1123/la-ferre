import { classNames } from "@/utils/classNames";
import { ChevronLeft, ChevronRight } from "react-feather";

interface PaginationProps {
  page: number;
  pageSize: number;
  count: number;
  onChange: (page: number) => void;
  className?: string;
}

export default function Pagination({
  page,
  pageSize,
  count,
  onChange,
  className
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  const from = count === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(count, (page + 1) * pageSize);
  const canGoBack = page > 0;
  const canGoForward = page + 1 < totalPages;

  return (
    <div
      className={classNames(
        "flex flex-col gap-3 border-t border-ink-200 px-4 py-3 text-xs text-ink-500 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <p>
        Mostrando <span className="font-semibold text-ink-900">{from}</span>–
        <span className="font-semibold text-ink-900">{to}</span> de{" "}
        <span className="font-semibold text-ink-900">{count}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(page - 1)}
          disabled={!canGoBack}
          aria-label="Página anterior"
          className="flex h-8 w-8 items-center justify-center border border-ink-300 bg-white text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900 disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronLeft size={14} />
        </button>
        <span className="px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-600">
          {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onChange(page + 1)}
          disabled={!canGoForward}
          aria-label="Página siguiente"
          className="flex h-8 w-8 items-center justify-center border border-ink-300 bg-white text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900 disabled:pointer-events-none disabled:opacity-30"
        >
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
