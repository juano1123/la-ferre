import ArticleAutocomplete from "@/components/articles/ArticleAutocomplete";
import CategoryAutocomplete from "@/components/categories/CategoryAutocomplete";
import Autocomplete from "@/components/ui/Autocomplete";
import { useGetArticlesQuery } from "@/store/services/ArticleService";
import { Article, CategoryTreeNode } from "@/types/api";
import { flattenCategoryTree } from "@/utils/categories";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";

jest.mock("@/store/services/ArticleService", () => ({
  useGetArticlesQuery: jest.fn()
}));

const mockedUseGetArticlesQuery = useGetArticlesQuery as jest.Mock;

const OPTIONS = [
  {
    value: "1",
    label: "Mártillo de acero",
    hint: "Herramientas"
  },
  {
    value: "2",
    label: "Destornillador",
    hint: "Herramientas"
  },
  {
    value: "3",
    label: "Cemento",
    hint: "Construcción"
  }
];

const ARTICLE: Article = {
  id: "article-1",
  sku: "HAM-001",
  name: "Martillo de acero",
  unitOfMeasure: "Unit",
  costPrice: 100,
  salePrice: 150,
  minStock: 2,
  currentStock: 5
};

const CATEGORY_TREE: CategoryTreeNode[] = [
  {
    id: "category-1",
    name: "Herramientas",
    children: [
      {
        id: "category-2",
        name: "Manuales",
        children: []
      }
    ]
  }
];

function LocalHarness({ initialValue = "" }: { initialValue?: string }) {
  const [value, setValue] = useState(initialValue);

  return (
    <div>
      <Autocomplete
        value={value}
        options={OPTIONS}
        onChange={setValue}
        placeholder="Elegí un artículo"
        searchPlaceholder="Buscar artículo..."
        ariaLabel="Artículo"
      />
      <p data-testid="value">{value || "sin valor"}</p>
    </div>
  );
}

function EmptyOptionHarness() {
  const [value, setValue] = useState("1");

  return (
    <div>
      <Autocomplete
        value={value}
        options={OPTIONS}
        onChange={setValue}
        placeholder="Elegí una categoría"
        searchPlaceholder="Buscar categoría..."
        emptyOptionLabel="Sin categoría"
        ariaLabel="Categoría"
      />
      <p data-testid="value">{value || "sin valor"}</p>
    </div>
  );
}

describe("Autocomplete", () => {
  it("filters options without accents and selects one", () => {
    render(<LocalHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Artículo" }));

    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole("combobox", { name: "Buscar artículo..." }),
      { target: { value: "martillo" } }
    );

    expect(
      screen.getByRole("option", { name: /Mártillo de acero/ })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: /Destornillador/ })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: /Mártillo de acero/ }));

    expect(screen.getByTestId("value")).toHaveTextContent("1");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Artículo" })).toHaveTextContent(
      "Mártillo de acero"
    );
  });

  it("shows an empty state when there are no matches", () => {
    render(<LocalHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Artículo" }));
    fireEvent.change(
      screen.getByRole("combobox", { name: "Buscar artículo..." }),
      { target: { value: "zzz" } }
    );

    expect(screen.getByText("Sin resultados.")).toBeInTheDocument();
  });

  it("clears the selected value", () => {
    render(<LocalHarness initialValue="1" />);

    expect(screen.getByRole("button", { name: "Artículo" })).toHaveTextContent(
      "Mártillo de acero"
    );

    fireEvent.click(screen.getByRole("button", { name: "Limpiar selección" }));

    expect(screen.getByTestId("value")).toHaveTextContent("sin valor");
    expect(screen.getByRole("button", { name: "Artículo" })).toHaveTextContent(
      "Elegí un artículo"
    );
  });

  it("selects the empty option when searching is cleared", () => {
    render(<EmptyOptionHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Categoría" }));

    const emptyOption = screen.getByRole("option", { name: "Sin categoría" });
    expect(emptyOption).toHaveAttribute("aria-selected", "false");

    fireEvent.click(emptyOption);

    expect(screen.getByTestId("value")).toHaveTextContent("sin valor");
  });

  it("supports keyboard selection and stops Escape propagation while open", () => {
    const documentKeyDown = jest.fn();
    document.addEventListener("keydown", documentKeyDown);

    render(<LocalHarness />);

    const trigger = screen.getByRole("button", { name: "Artículo" });
    fireEvent.click(trigger);

    let search = screen.getByRole("combobox", {
      name: "Buscar artículo..."
    });
    fireEvent.keyDown(search, { key: "ArrowDown" });
    fireEvent.keyDown(search, { key: "Enter" });

    expect(screen.getByTestId("value")).toHaveTextContent("1");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    documentKeyDown.mockClear();
    fireEvent.click(trigger);
    search = screen.getByRole("combobox", { name: "Buscar artículo..." });
    fireEvent.keyDown(search, { key: "Escape" });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(documentKeyDown).not.toHaveBeenCalled();

    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(documentKeyDown).toHaveBeenCalledTimes(1);

    document.removeEventListener("keydown", documentKeyDown);
  });

  it("shows loading and error states and retries", () => {
    const retry = jest.fn();

    const { rerender } = render(
      <Autocomplete
        value=""
        options={[]}
        onChange={jest.fn()}
        ariaLabel="Artículo"
        loading
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Artículo" }));
    expect(screen.getByText("Buscando…")).toBeInTheDocument();

    rerender(
      <Autocomplete
        value=""
        options={[]}
        onChange={jest.fn()}
        ariaLabel="Artículo"
        error="No pudimos buscar los artículos."
        onRetry={retry}
      />
    );

    expect(
      screen.getByText("No pudimos buscar los artículos.")
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
});

describe("CategoryAutocomplete", () => {
  it("flattens categories with their full path", () => {
    expect(flattenCategoryTree(CATEGORY_TREE)).toEqual([
      {
        id: "category-1",
        name: "Herramientas",
        depth: 0,
        path: ["Herramientas"]
      },
      {
        id: "category-2",
        name: "Manuales",
        depth: 1,
        path: ["Herramientas", "Manuales"]
      }
    ]);
  });

  it("shows the selected category path and searches by ancestor name", () => {
    render(
      <CategoryAutocomplete
        value="category-2"
        options={flattenCategoryTree(CATEGORY_TREE)}
        onChange={jest.fn()}
        ariaLabel="Categoría"
      />
    );

    expect(screen.getByRole("button", { name: "Categoría" })).toHaveTextContent(
      "Herramientas › Manuales"
    );

    fireEvent.click(screen.getByRole("button", { name: "Categoría" }));
    fireEvent.change(
      screen.getByRole("combobox", { name: "Buscar categoría..." }),
      { target: { value: "herramientas" } }
    );

    expect(
      screen.getByRole("option", { name: /Manuales/ })
    ).toBeInTheDocument();
  });
});

describe("ArticleAutocomplete", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockedUseGetArticlesQuery.mockReturnValue({
      data: { items: [ARTICLE], count: 1 },
      isFetching: false,
      error: undefined,
      refetch: jest.fn()
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("searches articles on the server after debouncing", () => {
    const onChange = jest.fn();

    render(
      <ArticleAutocomplete
        value={null}
        onChange={onChange}
        ariaLabel="Artículo"
      />
    );

    expect(mockedUseGetArticlesQuery).toHaveBeenCalledWith({
      search: undefined,
      currentPage: 0,
      pageSize: 20
    });

    fireEvent.click(screen.getByRole("button", { name: "Artículo" }));
    expect(
      screen.getByRole("option", { name: /Martillo de acero/ })
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole("combobox", { name: /Buscar artículo/ }),
      { target: { value: "mart" } }
    );

    expect(mockedUseGetArticlesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: undefined })
    );

    act(() => {
      jest.advanceTimersByTime(300);
    });

    expect(mockedUseGetArticlesQuery).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: "mart" })
    );

    fireEvent.click(screen.getByRole("option", { name: /Martillo de acero/ }));
    expect(onChange).toHaveBeenCalledWith(ARTICLE);
  });
});
