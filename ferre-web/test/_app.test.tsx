import React from "react";
import { render, screen } from "@testing-library/react";
import { useRouter } from "next/router";
import App from "../pages/_app";

const mockUseRouter = useRouter as jest.Mock;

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

beforeEach(() => {
  mockUseRouter.mockReturnValue({
    pathname: "/login",
    asPath: "/login",
    push: jest.fn(),
    replace: jest.fn(),
    events: {
      on: jest.fn(),
      off: jest.fn()
    }
  });
});

describe("App", () => {
  it("renders the page component on a bare route", () => {
    const MockComponent = () => <div>Mock Component</div>;
    const mockPageProps = { prop1: "value1", prop2: "value2" };

    render(
      <App
        Component={MockComponent}
        pageProps={mockPageProps}
        router={mockUseRouter() as never}
      />
    );

    expect(screen.getByText("Mock Component")).toBeInTheDocument();
  });
});
