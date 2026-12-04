import { render } from "@testing-library/react";
import Component from "./Divider";

describe("Divider", () => {
  it("should render successfully", () => {
    const { baseElement } = render(<Component />);
    expect(baseElement).toBeTruthy();
  });
});
