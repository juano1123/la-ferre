// jest.config.mjs
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files in your test environment
  dir: "./"
});

// Add any custom config to be passed to Jest
/** @type {import('jest').Config} */
const config = {
  // Add more setup options before each test is run
  testPathIgnorePatterns: ["<rootDir>/.next/", "<rootDir>/node_modules/"],
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  testEnvironment: "jest-environment-jsdom",
  moduleNameMapper: {
    "\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$":
      "<rootDir>/specs/__mocks__/fileMock.js",
    "^.+\\.(svg)$": "<rootDir>/__mocks__/svg.tsx",
    "@/components(.*)$": "<rootDir>/components/$1",
    "@/styles(.*)$": "<rootDir>/styles/$1",
    "@/routes(.*)$": "<rootDir>/routes/$1",
    "@/views(.*)$": "<rootDir>/views/$1",
    "^@/pages/(.*)$": "<rootDir>/pages/$1",
    "@/services(.*)$": "<rootDir>/store/services/$1",
    "@/slices(.*)$": "<rootDir>/store/slices/$1",
    "@/public(.*)$": "<rootDir>/public/$1",
    "@/utils(.*)$": "<rootDir>/utils/$1",
    "@/store(.*)$": "<rootDir>/store/$1",
    "@/types(.*)$": "<rootDir>/types/$1"
  },
  collectCoverage: true,
  coverageReporters: ["json", "lcov", "text"],
  coverageDirectory: "coverage",
  /* coverageThreshold: {
    global: {
      branches: 10,
      functions: 10,
      lines: 10,
      statements: 10,
    },
  }, */
  collectCoverageFrom: [
    "components/**/*.{js,jsx,ts,tsx}",
    "services/**/*.{js,jsx,ts,tsx}",
    "slices/**/*.{js,jsx,ts,tsx}",
    "app/**/*.{js,jsx,ts,tsx}",
    "pages/**/*.{js,jsx,ts,tsx}",
    "store/**/*.{js,jsx,ts,tsx}",
    "utils/**/*.{js,jsx,ts,tsx}",
    "!**/*.stories.{js,jsx,ts,tsx}",
    "!**/node_modules/**"
  ],
  coverageProvider: "v8", // Default is 'babel'
  maxWorkers: 2,
  workerIdleMemoryLimit: "256MB",
  maxConcurrency: 2
};

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
export default createJestConfig(config);
