import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import store from "./store";

describe("Redux Store", () => {
  it("should mock redux store", () => {
    render(
      <Provider store={store}>
        <div>Test</div>
      </Provider>
    );
  });
});
