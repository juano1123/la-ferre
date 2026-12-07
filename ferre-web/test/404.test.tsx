import { render, screen } from "@testing-library/react";
import NotFound from "../pages/404";

describe("404 error page test", () => {
  it("should render NotFound component", () => {
    render(<NotFound />);

    expect(screen.getByText("Error 404")).toBeInTheDocument();
    expect(screen.getByText("Esta página no existe.")).toBeInTheDocument();
  });
});
