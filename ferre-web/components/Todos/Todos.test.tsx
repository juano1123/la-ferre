import { cleanup, fireEvent, render } from "@/utils/test-utils";
import { RenderResult, act } from "@testing-library/react";
import { ThemeProvider } from "next-themes";
import Swal from "sweetalert2";
import Header from "../Header/Header";
import TodoItem from "./TodoItem";
import Todos from "./Todos";

window.scrollTo = jest.fn();

window.matchMedia = jest.fn().mockImplementation((query) => {
  return {
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn()
  };
});

const data = [
  { _id: "1", title: "Test Item 1", completed: false },
  { _id: "2", title: "Test Item 2", completed: false }
];
jest.mock("sweetalert2", () => ({
  fire: jest.fn().mockResolvedValue({ isConfirmed: true }),
  clickConfirm: jest.fn()
}));

const mockHandleDeleteTodo = jest.fn();
const mockAddTodoMutation = jest.fn();
const mockGetTodosQuery = jest.fn();
const mockUpdateMutation = jest.fn();

jest.mock("@reduxjs/toolkit/query/react", () => ({
  ...jest.requireActual("@reduxjs/toolkit/query/react"),
  useAddTodoMutation: () => [mockAddTodoMutation, { isLoading: false }],
  useDeleteTodoMutation: () => [mockHandleDeleteTodo, { isLoading: false }],
  useGetTodosQuery: () => [mockGetTodosQuery, { isLoading: false }],
  useUpdateTodoMutation: () => [mockUpdateMutation, { isLoading: false }]
}));

describe("Todos", () => {
  let Component: RenderResult;

  beforeEach(async () => {
    mockGetTodosQuery.mockReturnValue({ data, isLoading: false, error: null });

    act(() => {
      Component = render(<Todos todos={data} />);
    });
  });

  afterAll(() => cleanup());

  it("should render the list of items", () => {
    expect(Component.container).toBeTruthy();
    expect(Component.getByText("Test Item 1")).toBeInTheDocument();
    expect(Component.getByText("Test Item 2")).toBeInTheDocument();

    expect(Component.asFragment()).toMatchSnapshot();
  });

  it("should update on complete", async () => {
    expect(
      Component.getAllByRole("checkbox", { checked: false })[0]
    ).toBeInTheDocument();

    await act(async () =>
      fireEvent.click(Component.getAllByRole("checkbox")[0])
    );
    expect(
      Component.getAllByRole("checkbox", { checked: true })[0]
    ).toBeInTheDocument();
  });

  it("should enable input when clicking add todo", () => {
    expect(Component.queryByRole("textbox")).not.toBeInTheDocument();
    fireEvent.click(Component.getByText("Add a new Todo"));
    expect(Component.getByRole("textbox")).toBeInTheDocument();
  });

  it("should handle delete todo", async () => {
    const deleteButton = Component.getByTestId("deleteBtnTest Item 1");
    expect(deleteButton).toBeInTheDocument();

    fireEvent.click(deleteButton);

    await act(async () => fireEvent.click(deleteButton));

    expect(Swal.fire).toHaveBeenCalledWith({
      title: "Are you sure?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!"
    });

    expect(mockHandleDeleteTodo).not.toHaveBeenCalled();

    await act(async () => Swal.clickConfirm());
  });

  it("should add a new todo", async () => {
    const newTodoTitle = "New Test Item";
    fireEvent.click(Component.getByText("Add a new Todo"));
    const inputField = Component.getByRole("textbox");
    fireEvent.change(inputField, { target: { value: newTodoTitle } });
    fireEvent.keyDown(inputField, {
      key: "Enter",
      code: "Enter",
      keyCode: 13,
      charCode: 13
    });
  });

  it("should handleDeleteTodo sending item", async () => {
    mockUpdateMutation.mockReturnValue({ data, isLoading: true, error: true });

    const element = Component.getAllByRole("checkbox", { checked: false })[0];
    fireEvent.click(element);

    await act(async () => {
      Component.rerender(<Todos todos={data} />);
    });
  });
});

describe("todoItems", () => {
  it("should update color theme if dark", () => {
    const { getByTestId, getAllByTestId } = render(
      <ThemeProvider attribute="class">
        <Header />
        <TodoItem item={data[0]} />
      </ThemeProvider>
    );
    const button = getByTestId("toggle-theme");
    expect(button).toBeInTheDocument();
    fireEvent.click(button);

    const elementDiv = getAllByTestId(data[0].title)[0];

    expect(elementDiv).toHaveClass("border-gray-700 text-black");
  });
});
