import { useCurrency } from "@/context/CurrencyContext";
import { classNames } from "@/utils/classNames";
import { Currency } from "@/types/api";

const OPTIONS: Currency[] = ["UYU", "USD"];

export default function CurrencySwitch({ className }: { className?: string }) {
  const { currency, setCurrency } = useCurrency();

  return (
    <div
      role="group"
      aria-label="Moneda"
      className={classNames(
        "flex border border-ink-300 bg-white p-0.5",
        className
      )}
    >
      {OPTIONS.map((option) => {
        const active = currency === option;
        return (
          <button
            key={option}
            type="button"
            onClick={() => setCurrency(option)}
            aria-pressed={active}
            className={classNames(
              "px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
              active
                ? "bg-ink-900 text-white"
                : "text-ink-500 hover:text-ink-900"
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
