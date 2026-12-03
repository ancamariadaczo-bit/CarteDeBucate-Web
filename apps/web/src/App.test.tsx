import { composeStories } from "@storybook/react-vite";
import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import * as stories from "./App.stories";

const { Empty } = composeStories(stories);

test("renders nothing yet", () => {
  const { container } = render(<Empty />);

  expect(container.innerHTML).toBe("");
});
