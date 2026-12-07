import { Currency } from "@/types/api";
import { formatMoney } from "@/utils/format";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

const CURRENCY_STORAGE_KEY = "laferre.currency";
const DEFAULT_RATE = 40;

interface CurrencyContextValue {
  currency: Currency;
  rate: number;
  setCurrency: (currency: Currency) => void;
  toggleCurrency: () => void;
  format: (valueInUyu: number) => string;
  fromBase: (valueInUyu: number, target?: Currency) => number;
  toBase: (value: number, source?: Currency) => number;
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined
);

function readRate(): number {
  const parsed = Number(process.env.NEXT_PUBLIC_USD_RATE);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_RATE;
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<Currency>("UYU");
  const rate = readRate();

  useEffect(() => {
    const stored = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (stored === "UYU" || stored === "USD") setCurrencyState(stored);
  }, []);

  const setCurrency = useCallback((nextCurrency: Currency) => {
    setCurrencyState(nextCurrency);
    window.localStorage.setItem(CURRENCY_STORAGE_KEY, nextCurrency);
  }, []);

  const toggleCurrency = useCallback(() => {
    setCurrencyState((current) => {
      const next = current === "UYU" ? "USD" : "UYU";
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const fromBase = useCallback(
    (valueInUyu: number, target: Currency = currency) =>
      target === "USD" ? valueInUyu / rate : valueInUyu,
    [currency, rate]
  );

  const toBase = useCallback(
    (value: number, source: Currency = currency) =>
      source === "USD" ? value * rate : value,
    [currency, rate]
  );

  const format = useCallback(
    (valueInUyu: number) => formatMoney(fromBase(valueInUyu), currency),
    [currency, fromBase]
  );

  const value = useMemo(
    () => ({
      currency,
      rate,
      setCurrency,
      toggleCurrency,
      format,
      fromBase,
      toBase
    }),
    [currency, rate, setCurrency, toggleCurrency, format, fromBase, toBase]
  );

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  const context = useContext(CurrencyContext);
  if (!context)
    throw new Error("useCurrency must be used inside a CurrencyProvider");
  return context;
}
