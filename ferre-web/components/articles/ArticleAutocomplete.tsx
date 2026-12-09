import Autocomplete from "@/components/ui/Autocomplete";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useGetArticlesQuery } from "@/store/services/ArticleService";
import { Article } from "@/types/api";
import { formatQuantity, getApiErrorMessage } from "@/utils/format";
import { useEffect, useMemo, useState } from "react";

interface ArticleAutocompleteProps {
  id?: string;
  value: Article | null;
  onChange: (article: Article | null) => void;
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  ariaLabel?: string;
}

export default function ArticleAutocomplete({
  id,
  value,
  onChange,
  placeholder = "Buscar artículo...",
  disabled = false,
  invalid = false,
  className,
  ariaLabel
}: ArticleAutocompleteProps) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const searchTerm = search.trim() ? debouncedSearch.trim() : "";

  const articlesQuery = useGetArticlesQuery({
    search: searchTerm || undefined,
    currentPage: 0,
    pageSize: 20
  });

  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    if (articlesQuery.data) setArticles(articlesQuery.data.items);
  }, [articlesQuery.data]);

  const options = useMemo(
    () =>
      articles.map((article) => ({
        value: article.id,
        label: article.name,
        hint: `${article.sku} · ${formatQuantity(
          article.currentStock,
          article.unitOfMeasure
        )}`,
        keywords: article.sku
      })),
    [articles]
  );

  const selectedLabel = value ? `${value.sku} · ${value.name}` : "";

  return (
    <Autocomplete
      id={id}
      value={value?.id ?? ""}
      selectedLabel={selectedLabel}
      options={options}
      onChange={(articleId) => {
        if (!articleId) {
          onChange(null);
          return;
        }

        const article = articles.find((item) => item.id === articleId);
        if (article) onChange(article);
      }}
      onSearchChange={setSearch}
      placeholder={placeholder}
      searchPlaceholder="Buscar artículo por nombre, SKU o descripción..."
      noResultsText="No encontramos artículos con esa búsqueda."
      loading={articlesQuery.isFetching}
      error={
        articlesQuery.error
          ? getApiErrorMessage(
              articlesQuery.error,
              "No pudimos buscar los artículos."
            )
          : undefined
      }
      onRetry={() => void articlesQuery.refetch()}
      disabled={disabled}
      invalid={invalid}
      className={className}
      ariaLabel={ariaLabel}
    />
  );
}
