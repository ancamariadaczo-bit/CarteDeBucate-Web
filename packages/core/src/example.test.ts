import { expect, test } from "vitest";
import { add } from "./example";

test("adds two numbers", () => {
  expect(add(2, 3)).toBe(5);
});
