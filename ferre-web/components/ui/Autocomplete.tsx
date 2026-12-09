import Spinner from "@/components/ui/Spinner";
import { classNames } from "@/utils/classNames";
import { normalizeSearch } from "@/utils/search";
import {
  CSSProperties,
  KeyboardEvent as ReactKeyboardEvent,
  MouseEvent as ReactMouseEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "react-feather";

export interface AutocompleteOption {
  value: string;
  label: string;
  hint?: string;
  keywords?: string;
  indent?: number;
  disabled?: boolean;
}

interface AutocompleteProps {
  id?: string;
  value: string;
  options: AutocompleteOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyOptionLabel?: string;
  allowClear?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  onSearchChange?: (search: string) => void;
  selectedLabel?: string;
  noResultsText?: string;
  className?: string;
  ariaLabel?: string;
}

interface PanelPosition {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
}

export default function Autocomplete({
  id,
  value,
  options,
  onChange,
  placeholder,
  searchPlaceholder,
  emptyOptionLabel,
  allowClear = true,
  disabled = false,
  invalid = false,
  loading = false,
  error,
  onRetry,
  onSearchChange,
  selectedLabel,
  noResultsText = "Sin resultados.",
  className,
  ariaLabel
}: AutocompleteProps) {
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<PanelPosition | null>(null);

  const selectedOption = useMemo(
    () => options.find((option) => option.value === value),
    [options, value]
  );
  const resolvedSelectedLabel =
    selectedLabel !== undefined ? selectedLabel : (selectedOption?.label ?? "");

  const filteredOptions = useMemo(() => {
    if (onSearchChange) return options;

    const term = normalizeSearch(query);
    if (!term) return options;

    return options.filter((option) => {
      const haystack = normalizeSearch(
        [option.label, option.hint, option.keywords].filter(Boolean).join(" ")
      );
      return haystack.includes(term);
    });
  }, [onSearchChange, options, query]);

  const visibleOptions = useMemo(() => {
    const optionsWithoutDisabled = filteredOptions.filter(
      (option) => !option.disabled
    );

    if (!query.trim() && emptyOptionLabel !== undefined) {
      return [
        { value: "", label: emptyOptionLabel },
        ...optionsWithoutDisabled
      ];
    }

    return optionsWithoutDisabled;
  }, [emptyOptionLabel, filteredOptions, query]);

  const closeMenu = useCallback(
    (returnFocus = false) => {
      setOpen(false);
      setQuery("");
      setActiveIndex(-1);
      onSearchChange?.("");
      if (returnFocus) triggerRef.current?.focus();
    },
    [onSearchChange]
  );

  const openMenu = useCallback(() => {
    if (disabled) return;
    setOpen(true);
    setQuery("");
    setActiveIndex(-1);
    onSearchChange?.("");
  }, [disabled, onSearchChange]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const margin = 8;
    const width = Math.min(
      Math.max(rect.width, 320),
      window.innerWidth - margin * 2
    );
    const left = Math.min(
      Math.max(rect.left, margin),
      window.innerWidth - width - margin
    );
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openAbove = spaceBelow < 200 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      160,
      Math.min(320, openAbove ? spaceAbove : spaceBelow)
    );

    setPosition({
      left,
      width,
      maxHeight,
      ...(openAbove
        ? { bottom: window.innerHeight - rect.top + 4 }
        : { top: rect.bottom + 4 })
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;

    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  useEffect(() => {
    if (open) searchRef.current?.focus();
  }, [open]);

  useEffect(() => {
    setActiveIndex((current) =>
      current >= visibleOptions.length ? -1 : current
    );
  }, [visibleOptions.length]);

  useEffect(() => {
    if (activeIndex < 0) return;
    const option = panelRef.current?.querySelector<HTMLElement>(
      `[data-option-index="${activeIndex}"]`
    );
    option?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        rootRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
    };
  }, [closeMenu, open]);

  const moveActive = (delta: number) => {
    if (visibleOptions.length === 0) return;

    setActiveIndex((current) => {
      if (current < 0) return delta > 0 ? 0 : visibleOptions.length - 1;
      return (current + delta + visibleOptions.length) % visibleOptions.length;
    });
  };

  const handleSelect = (option: AutocompleteOption) => {
    onChange(option.value);
    closeMenu(true);
  };

  const handleClear = (event: ReactMouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onChange("");
    closeMenu();
    triggerRef.current?.focus();
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);
    setActiveIndex(-1);
    onSearchChange?.(nextQuery);
  };

  const handleTriggerKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>
  ) => {
    if (
      event.key === "Enter" ||
      event.key === " " ||
      event.key === "ArrowDown" ||
      event.key === "ArrowUp"
    ) {
      event.preventDefault();
      openMenu();
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
    }
  };

  const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(-1);
    } else if (event.key === "Enter") {
      const option = visibleOptions[activeIndex];
      if (option) {
        event.preventDefault();
        handleSelect(option);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
    } else if (event.key === "Tab") {
      closeMenu(true);
    }
  };

  const panelStyle: CSSProperties = position
    ? {
        position: "fixed",
        left: position.left,
        width: position.width,
        maxHeight: position.maxHeight,
        ...(position.top !== undefined
          ? { top: position.top }
          : { bottom: position.bottom })
      }
    : {
        position: "fixed",
        left: 0,
        top: 0,
        width: 0,
        visibility: "hidden"
      };

  return (
    <div ref={rootRef} className={classNames("relative", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        title={resolvedSelectedLabel || placeholder}
        className={classNames(
          "input-base flex cursor-pointer items-center justify-between text-left",
          "pr-14",
          invalid && "input-error",
          disabled && "cursor-not-allowed"
        )}
      >
        <span
          className={classNames(
            "truncate",
            resolvedSelectedLabel ? "text-ink-900" : "text-ink-400"
          )}
        >
          {resolvedSelectedLabel || placeholder || ""}
        </span>
      </button>

      <ChevronDown
        size={14}
        aria-hidden="true"
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500"
      />

      {allowClear && Boolean(value) && !disabled && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Limpiar selección"
          title="Limpiar selección"
          className="absolute right-8 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center text-ink-400 transition-colors hover:text-ink-900"
        >
          <X size={13} />
        </button>
      )}

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={panelRef}
            style={panelStyle}
            className="z-[130] flex flex-col border border-ink-900 bg-white shadow-lift"
          >
            <div className="relative shrink-0 border-b border-ink-200">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
                <Search size={14} />
              </span>
              <input
                ref={searchRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={listboxId}
                aria-autocomplete="list"
                aria-activedescendant={
                  activeIndex >= 0
                    ? `${listboxId}-option-${activeIndex}`
                    : undefined
                }
                aria-label={searchPlaceholder ?? "Buscar"}
                className="h-10 w-full border-0 bg-white pl-9 pr-9 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-0"
                placeholder={searchPlaceholder ?? "Buscar..."}
                value={query}
                onChange={(event) => handleQueryChange(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                spellCheck={false}
              />
              {loading && (
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-400">
                  <Spinner />
                </span>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {error ? (
                <div className="px-3 py-4 text-xs text-error-200">
                  {error}
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="ml-2 font-semibold underline underline-offset-2"
                    >
                      Reintentar
                    </button>
                  )}
                </div>
              ) : loading && visibleOptions.length === 0 ? (
                <div className="flex items-center gap-2 px-3 py-4 text-sm text-ink-500">
                  <Spinner />
                  Buscando…
                </div>
              ) : visibleOptions.length === 0 ? (
                <p className="px-3 py-4 text-sm text-ink-500">
                  {noResultsText}
                </p>
              ) : (
                <div id={listboxId} role="listbox" className="py-1">
                  {visibleOptions.map((option, index) => {
                    const isSelected = option.value === value;
                    const isActive = index === activeIndex;

                    return (
                      <div key={option.value || "__empty"} role="presentation">
                        <button
                          type="button"
                          id={`${listboxId}-option-${index}`}
                          data-option-index={index}
                          role="option"
                          aria-selected={isSelected}
                          tabIndex={-1}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => handleSelect(option)}
                          style={{
                            paddingLeft: 12 + (option.indent ?? 0) * 14
                          }}
                          className={classNames(
                            "flex w-full cursor-pointer items-start justify-between gap-3 py-2.5 pr-3 text-left text-sm transition-colors",
                            isActive ? "bg-ink-100" : "hover:bg-ink-50"
                          )}
                        >
                          <span className="min-w-0">
                            <span
                              className={classNames(
                                "block truncate",
                                !option.value
                                  ? "text-ink-500"
                                  : isSelected
                                    ? "font-semibold text-ink-900"
                                    : "text-ink-800"
                              )}
                            >
                              {option.label}
                            </span>
                            {option.hint && (
                              <span className="mt-0.5 block truncate text-[11px] text-ink-400">
                                {option.hint}
                              </span>
                            )}
                          </span>
                          {isSelected && (
                            <Check
                              size={14}
                              aria-hidden="true"
                              className="mt-0.5 shrink-0 text-ink-900"
                            />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
