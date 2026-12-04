import { render, screen } from "@testing-library/react";
import Home from "../pages/index";

describe("index home page test", () => {
  it("renders expected content", () => {
    render(<Home />);

    expect(screen.getByText("Welcome to Ferre Web")).toBeInTheDocument();

    expect(screen.getByText("Nextjs")).toBeInTheDocument();
    expect(screen.getByText("Redux Toolkit")).toBeInTheDocument();
    expect(screen.getByText("Redux Toolkit Query")).toBeInTheDocument();
    expect(screen.getByText("Tailwind CSS")).toBeInTheDocument();
    expect(screen.getAllByText("read docs")).toHaveLength(4);

    expect(screen.getByText("Todos Page")).toBeInTheDocument();
    expect(
      screen.getByText("Example page using app directory")
    ).toBeInTheDocument();
  });
});
