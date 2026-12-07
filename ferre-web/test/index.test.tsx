import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { CurrencyProvider } from "@/context/CurrencyContext";
import store from "@/store/store";
import Home from "../pages/index";

jest.mock("@/store/services/ArticleService", () => ({
  useGetStockBalanceQuery: () => ({
    data: {
      totalArticles: 0,
      totalUnits: 0,
      totalValue: 0,
      byCategory: []
    },
    isLoading: false,
    error: undefined,
    refetch: jest.fn()
  }),
  useGetLowStockArticlesQuery: () => ({
    data: { items: [], count: 0 },
    isLoading: false,
    error: undefined
  })
}));

jest.mock("@/store/services/CategoryService", () => ({
  useGetCategoryTreeQuery: () => ({
    data: [],
    isLoading: false,
    error: undefined
  })
}));

jest.mock("@/store/services/StockMovementService", () => ({
  useGetStockMovementsQuery: () => ({
    data: { items: [], count: 0 },
    isLoading: false,
    error: undefined
  })
}));

describe("index home page test", () => {
  it("renders the inventory dashboard", () => {
    render(
      <Provider store={store}>
        <CurrencyProvider>
          <Home />
        </CurrencyProvider>
      </Provider>
    );

    expect(
      screen.getByRole("heading", { name: "Resumen del inventario" })
    ).toBeInTheDocument();
    expect(screen.getByText("Valor del stock")).toBeInTheDocument();
    expect(screen.getByText("Sin categorías con stock")).toBeInTheDocument();
    expect(screen.getByText("Sin movimientos")).toBeInTheDocument();
    expect(screen.getByText("Todo el stock está en orden")).toBeInTheDocument();
  });
});
