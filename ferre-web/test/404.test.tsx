import { render, screen } from "@testing-library/react";
import NotFound from "../pages/404";


describe("404 error page test", () => {
  it("should render NotFound component", () => {
    render(<NotFound />);

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText("This page cannot be found")).toBeInTheDocument();
  });
});
