import { fireEvent, render } from "@testing-library/react";
import { Provider } from "react-redux";
import store from "../store";
import { useGlobal } from "./GlobalSlice";

describe("GlobalSlice", () => {
  it("should toggle dark mode", () => {
    const TestComponent = () => {
      const { darkMode, setDarkMode } = useGlobal();
      return (
        <div>
          <span data-testid="dark-mode">
            {darkMode ? "Dark mode" : "Light mode"}
          </span>
          <button
            data-testid="toggle-button"
            onClick={() => setDarkMode(!darkMode)}
          >
            toggle
          </button>
        </div>
      );
    };

    const { getByTestId } = render(
      <Provider store={store}>
        <TestComponent />
      </Provider>
    );

    const themeMode = getByTestId("dark-mode");
    const toggleButton = getByTestId("toggle-button");

    expect(themeMode.textContent).toBe("Dark mode");

    fireEvent.click(toggleButton);

    expect(themeMode.textContent).toBe("Light mode");
  });
});
