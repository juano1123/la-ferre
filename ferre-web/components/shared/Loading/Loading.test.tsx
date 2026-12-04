import { render } from "@testing-library/react";
import Component from "./Loading";

describe("Loading", () => {
  it("should render successfully", () => {
    const { baseElement } = render(<Component />);
    expect(baseElement).toBeTruthy();
  });
});
