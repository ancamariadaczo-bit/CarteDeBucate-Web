# Web app rules

How we write React in this repository. Read them, together with `principles.md`, before writing code here. The page `Architecture: Frontend` in Plane describes how the app is built; if a rule here and that page disagree, stop and say so.

## Structure

Inside the app, code is organized by feature (folders such as `recipes` or `accounts`), not by layer. Each feature has a small public door, and other features use only that door, never its inside files.

## How we write React

1. **Keep state as low and as little as possible.** State lives in the component that needs it and moves up only when two components share it. Never store what can be calculated from other state.
2. **Server data is not app state.** Data from the API is loaded and cached by the query hooks, never copied into local state. Copies go stale.
3. **Effects are a last resort.** Use `useEffect` only to sync with something outside React.
4. **Components are small and do one job.** A component either arranges the screen or holds logic, rarely both. Reused logic goes into a hook.
5. **Build from our building blocks, never from raw HTML controls.** Buttons, fields and dialogs come from the shared components built on React Aria, so accessibility and keyboard use are right by default. If a building block does not exist, stop and flag it so it is created first. Do not build a one-off.
6. **Style only with tokens.** No hard-coded colours, sizes or spacing. The tokens are the classes listed in `packages/tokens/reference.md`: any class it lists counts as a token, including any step of the 4 px spacing unit such as `px-3.5`. Anything else needs a person. If a value is missing, stop and ask a person. A missing token is an oversight in the design system that a person decides on. Never add a token or invent a value on your own.
7. **One API client talks to the backend.** Components never call `fetch` directly. Types for API data are written once, next to that client.
8. **Every text goes through a translation key.** No visible words written in components.
9. **Every component has a story, and people browse a catalog.** Storybook shows its states (empty, loading, error, full), and the component tests reuse those stories. A block's own stories are tests: its stories file sets `tags: ['!dev']` in its meta, so they run on every change but stay out of the sidebar. What people browse is the catalog: one page per group of similar blocks in `src/ui/catalog/` (Buttons, Choices, Fields, Messages, Dialogs, Text, Layout), where each block has a section that shows its board story with every state. A new block adds its section to its group's page in the same pull request, and creates the page from the same pattern when the group has none yet. A test in `src/ui/catalog` fails when a block lacks either.
10. **Handle loading, empty and error on every screen.** The happy path alone is half a screen.
11. **No performance tricks without a measurement.** No `useMemo` or `useCallback` by habit. Simple first, optimise when something is shown to be slow.
12. **TypeScript strict, no `any`.** Types are the cheapest review we have.
13. **A comment that stays is written `/** … */`.** Editors show this kind of comment when you hover over the name below it, so the explanation travels with the code. `//` is only for a temporary note that names the work item which removes it, for example `// CDB-57 deletes this example.` Lines that tools read, such as `/// <reference>`, `// eslint-disable` and `// @ts-expect-error`, keep their own form, because the tools do not read them otherwise. The lint checks this.
