import { render, screen } from "@testing-library/react";
import TodosPage from "../../pages/todos/index";
import { Provider } from "react-redux";
import store from "@/store/store";

let loading = false;
const handleLoading = (value: boolean) => (loading = value);

jest.mock("@/services/TodosService", () => ({
  ...jest.requireActual("@/services/TodosService"),
  useGetTodosQuery: jest.fn(() => ({
    data: [{ _id: "1", title: "Todo 1", completed: false }],
    isLoading: loading
  })),
  useUpdateTodoMutation: jest.fn(() => [jest.fn(), { isLoading: false }]),
  useDeleteTodoMutation: jest.fn(() => [jest.fn(), { isLoading: false }]),
  useAddTodoMutation: jest.fn(() => [jest.fn(), { isLoading: false }])
}));

jest.mock("@/store/store", () => ({
  ...jest.requireActual("@/store/store"),
  getState: jest.fn(),
  subscribe: jest.fn()
}));

jest.mock("react-redux", () => ({
  ...jest.requireActual("react-redux"),
  useSelector: jest.fn((selector) =>
    selector({ GlobalSlice: { darkMode: false } })
  )
}));

describe("index for TodosPage tests", () => {
  it("renders Todos component when data is loaded", () => {
    handleLoading(false);

    render(
      <Provider store={store}>
        <TodosPage />
      </Provider>
    );

    expect(screen.getByText("Todo 1")).toBeInTheDocument();
  });

  it("renders Loading component when data is loading", () => {
    handleLoading(true);
    render(
      <Provider store={store}>
        <TodosPage />
      </Provider>
    );


    expect(screen.getByTestId("loading-component")).toBeInTheDocument();
  });
});
