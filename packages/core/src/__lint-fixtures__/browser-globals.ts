// Breaks the browser-free rule on purpose; lint/rules.test.ts expects these messages.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";

export const browserOnly = [
  window,
  document,
  localStorage,
  sessionStorage,
  navigator,
  flushSync,
  createRoot,
];
