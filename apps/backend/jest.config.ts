import type { Config } from "jest";

const config: Config = {
  preset: "ts-jest",
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  moduleFileExtensions: ["ts", "tsx", "js"],
  moduleNameMapper: {
    "^@gem/shared/(.*)$": "<rootDir>/../..//packages/shared/src/$1",
    "^@shared/(.*)$": "<rootDir>/../../packages/shared/src/$1"
  }
};

export default config;

