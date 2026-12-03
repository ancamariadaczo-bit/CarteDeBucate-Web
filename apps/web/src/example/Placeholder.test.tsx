import { composeStories } from "@storybook/react-vite";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import * as stories from "./Placeholder.stories";

const { Default } = composeStories(stories);

test("shows its label", () => {
  render(<Default />);

  expect(screen.getByText("Example text")).toBeDefined();
});
