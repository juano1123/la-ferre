import Autocomplete from "@/components/ui/Autocomplete";
import { FlatCategory } from "@/utils/categories";
import { useMemo } from "react";

interface CategoryAutocompleteProps {
  id?: string;
  value: string;
  options: FlatCategory[];
  onChange: (categoryId: string) => void;
  placeholder?: string;
  emptyOptionLabel?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  ariaLabel?: string;
}

const PATH_SEPARATOR = " › ";

export default function CategoryAutocomplete({
  id,
  value,
  options,
  onChange,
  placeholder = "Buscar categoría...",
  emptyOptionLabel,
  disabled = false,
  invalid = false,
  className,
  ariaLabel
}: CategoryAutocompleteProps) {
  const selectedCategory = useMemo(
    () => options.find((category) => category.id === value),
    [options, value]
  );

  const autocompleteOptions = useMemo(
    () =>
      options.map((category) => ({
        value: category.id,
        label: category.name,
        hint:
          category.path.length > 1
            ? category.path.slice(0, -1).join(PATH_SEPARATOR)
            : undefined,
        keywords: category.path.join(" "),
        indent: category.depth
      })),
    [options]
  );

  return (
    <Autocomplete
      id={id}
      value={value}
      selectedLabel={selectedCategory?.path.join(PATH_SEPARATOR) ?? ""}
      options={autocompleteOptions}
      onChange={onChange}
      placeholder={placeholder}
      searchPlaceholder="Buscar categoría..."
      emptyOptionLabel={emptyOptionLabel}
      noResultsText="No encontramos categorías con esa búsqueda."
      disabled={disabled}
      invalid={invalid}
      className={className}
      ariaLabel={ariaLabel}
    />
  );
}
