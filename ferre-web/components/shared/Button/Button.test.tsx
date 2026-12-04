import { render } from "@testing-library/react";
import Component from "./Button";

describe("Button", () => {
  it("should render successfully", () => {
    const { baseElement } = render(<Component label="test" />);
    expect(baseElement).toBeTruthy();
  });
});
