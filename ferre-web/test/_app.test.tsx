import React from "react";
import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { ThemeProvider } from "next-themes";
import store from "@/store/store";
import App from "../pages/_app";

jest.mock("@/components/Header/Header", () => ({
  __esModule: true,
  default: () => <header>Mock Header</header>
}));

beforeAll(() => {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn()
  }));
});

describe("App", () => {
  it("renders Header and Component with store", () => {
    const MockComponent = () => <div>Mock Component</div>;
    const mockPageProps = { prop1: "value1", prop2: "value2" };

    render(
      <Provider store={store}>
        <ThemeProvider attribute="class">
          <App Component={MockComponent} pageProps={mockPageProps} />
        </ThemeProvider>
      </Provider>
    );

    expect(screen.getByText("Mock Header")).toBeInTheDocument();

    // Assert that Component with pageProps is rendered
    expect(screen.getByText("Mock Component")).toBeInTheDocument();
  });
});
