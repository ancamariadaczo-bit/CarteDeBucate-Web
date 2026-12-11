---
name: run-checks
description: Run the automatic checks of this repository (formatting, generated token files, lint, type check, tests with coverage including every story in Chromium, build and Storybook build) and act on the result. Use before shipping, as a step of review-and-ship, and whenever you need to know that the code is sound: after an implementation, after a fix, or when the user says "run the checks" or "run the tests". Also read it when you add a new kind of check, because this skill must then be updated.
---

# Run the checks

The automatic checks say whether the code is sound. They run here before shipping and again on GitHub for every pull request. This skill runs them, or skips them when only Markdown files changed, and says what to do with the result. `review-and-ship` calls it; you can also run it alone.

This file is different in each repository of the project, because each one has its own checks.

## Skip when only Markdown files changed

The checks prove nothing for a change that touches no code. Before you run them, list the files the change touches, against `main`:

```bash
git fetch origin main
git diff --name-only --no-renames $(git merge-base HEAD origin/main)
git status --porcelain --no-renames
```

`--no-renames` lists a renamed file under both its old and its new name, so a code file renamed to `.md` still counts as code.

When every file in both lists ends in `.md`, do not run the checks. Report `Checks skipped: only Markdown files changed` and go on.

One file of any other kind means the checks run: a script, a workflow, a configuration file, a file with no extension. Decide by the list, not by whether the change feels like code. GitHub Actions still runs the checks on the pull request.

## Run

```bash
npm run check
```

It runs, in this order, and stops at the first failure:

1. `npm run format:check`: Prettier checks the formatting. `npm run format` fixes it.
2. `npm run tokens:check`: fails when `packages/tokens/theme.css` or `reference.md` differ from what `packages/tokens/src/tokens.json` makes. `npm run tokens:build` rewrites them; commit the result, never edit them by hand.
3. `npm run lint`: ESLint, with no warning allowed. It includes the project rules: no browser code in `packages/core`; another feature only through its door `index.ts`; the building blocks in `apps/web/src/ui` only through their door `ui/index.ts`; `react-aria-components` imported only inside `apps/web/src/ui`; and in `apps/web/src`, only classes the theme defines, with no bracket values, in `className` and in variables named `classes` or `…Classes` (strings and object values). For a class it rejects, pick one from `packages/tokens/reference.md`; if none fits, ask a person.
4. `npm run typecheck`: the TypeScript type check of the root and of every workspace.
5. `npm run test`: every Vitest test, with line coverage; it fails below 90% of lines. The tests in `lint/` prove the project lint rules; the tests in `packages/tokens/scripts` prove the theme script. The project `storybook` runs every story as a test in Chromium, with the accessibility check: an accessibility problem fails the story. It needs Chromium once per machine: `npx playwright install chromium`. CI skips it on a pull request that touches neither an interface file nor the Checks workflow, by setting `SKIP_STORY_TESTS=true`; do not set it yourself to get past a failing story.
6. `npm run build`: the build of the website into `apps/web/dist`.
7. `npm run build:storybook`: the Storybook build into `apps/web/storybook-static`.

The workflow `Checks` (`.github/workflows/checks.yml`) runs the same command, so a pass here means a pass there.

## Act on the result

- **A check fails:** fix the cause and run the command again. The work is not done until it passes. A formatting failure is fixed with `npm run format`.
- **Coverage is below the bar** (the test step fails on the 90% line threshold): add tests for the new code until the warning is gone. Do not skip this.
- **Never weaken a check to make it pass.** Do not skip, delete or loosen a test, lower a bar, loosen the TypeScript settings, or silence an error or a lint rule. If a check looks wrong, stop and ask the user.
- **The command cannot start:** use the Node version in `.nvmrc` (npm refuses another major version) and run `npm ci` at the root, then try again.

Report the result in one line: passed, or what failed and what you did about it.

## When the checks change

When your change adds a new kind of check (a linter, a test suite, Storybook tests) or changes the command of an existing one, do this in the same pull request:

- add it to the script `check` in the root `package.json`, so `npm run check` still runs every check;
- update the section "Run" above and the description at the top of this file;
- update the section "Checks" in `README.md`.

If you are not sure whether something belongs in `npm run check`, stop and ask the user.
