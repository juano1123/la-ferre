import { render, screen } from "@testing-library/react";
import CustomerDetailPage from "../pages/clientes/[id]";

jest.mock("next/router", () => ({
  useRouter: () => ({
    isReady: true,
    query: { id: "customer-1" },
    push: jest.fn()
  })
}));

jest.mock("@/store/services/CustomerService", () => ({
  useGetCustomerQuery: () => ({
    data: {
      id: "customer-1",
      name: "Juan Pérez",
      documentType: "CI",
      documentNumber: "41234567",
      email: "juan@example.com",
      phone: "099 123 456",
      address: "Av. 18 de Julio 1234",
      city: "Montevideo",
      notes: "Cliente mayorista",
      createdAt: "2026-01-01T10:00:00.000Z",
      updatedAt: "2026-01-02T10:00:00.000Z",
      stats: {
        totalExits: 3,
        totalUnits: 12.5,
        distinctArticles: 2,
        lastExitAt: "2026-12-08T14:30:00.000Z"
      }
    },
    isLoading: false,
    error: undefined,
    refetch: jest.fn()
  }),
  useDeleteCustomerMutation: () => [jest.fn(), { isLoading: false }],
  useCreateCustomerMutation: () => [jest.fn(), { isLoading: false }],
  useUpdateCustomerMutation: () => [jest.fn(), { isLoading: false }]
}));

jest.mock("@/store/services/StockMovementService", () => ({
  useGetStockMovementsQuery: () => ({
    data: {
      count: 1,
      items: [
        {
          id: "movement-1",
          articleId: "article-1",
          article: {
            id: "article-1",
            sku: "AMO-001",
            name: "Amoladora angular",
            unitOfMeasure: "Unit"
          },
          customerId: "customer-1",
          type: "Exit",
          quantity: -2,
          previousStock: 10,
          resultingStock: 8,
          reason: "Venta",
          createdAt: "2026-12-08T14:30:00.000Z"
        }
      ]
    },
    isLoading: false,
    isFetching: false,
    error: undefined,
    refetch: jest.fn()
  }),
  useCreateStockMovementMutation: () => [jest.fn(), { isLoading: false }]
}));

jest.mock("@/store/services/ArticleService", () => ({
  useGetArticlesQuery: () => ({
    data: { items: [], count: 0 }
  })
}));

describe("customer detail page", () => {
  it("renders the customer data, stats and exit history", () => {
    render(<CustomerDetailPage />);

    expect(
      screen.getByRole("heading", { name: "Juan Pérez" })
    ).toBeInTheDocument();
    expect(screen.getByText("Salidas registradas")).toBeInTheDocument();
    expect(screen.getByText("Unidades despachadas")).toBeInTheDocument();
    expect(screen.getByText("12,5")).toBeInTheDocument();
    expect(screen.getByText("Artículos distintos")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Historial de salidas" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Amoladora angular" })
    ).toBeInTheDocument();
    expect(screen.getByText("Venta")).toBeInTheDocument();
    expect(screen.getByText("Cliente mayorista")).toBeInTheDocument();
  });
});
