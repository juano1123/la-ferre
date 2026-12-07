import "@testing-library/jest-dom";
import "whatwg-fetch";

import * as nextRouter from "next/router";
const mockedUseRouter = jest.fn();
(nextRouter as unknown as { useRouter: typeof mockedUseRouter }).useRouter =
  mockedUseRouter;

mockedUseRouter.mockImplementation(() => ({
  push: jest.fn(),
  replace: jest.fn(),
  pathname: "",
  asPath: "",
  events: {
    on: jest.fn(),
    off: jest.fn()
  }
}));

jest.mock(
  "next-auth/jwt",
  () => {
    return {
      getToken: jest.fn()
    };
  },
  { virtual: true }
);

const intersectionObserverMock = () => ({
  observe: jest.fn(),
  disconnect: jest.fn(),
  unobserve: jest.fn()
});

window.IntersectionObserver = jest
  .fn()
  .mockImplementation(intersectionObserverMock);
