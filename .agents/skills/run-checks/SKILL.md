---
name: run-checks
description: Run the automatic checks of this repository (lint, type check, tests, build) and act on the result. Use before every push, as a step of review-and-ship, and whenever you need to know that the code is sound: after an implementation, after a fix, or when the user says "run the checks" or "run the tests". Also read it when you add the first app code or a new kind of check, because this skill must then be updated.
---

# Run the checks

The automatic checks say whether the code is sound. They run here before a push. This skill runs them and says what to do with the result. `review-and-ship` calls it; you can also run it alone.

This file is different in each repository of the project, because each one has its own checks.

## Run

**This repository has no checks yet.** It holds no app code: no `package.json`, no tests and no check script. There is nothing to run, so report `No checks exist in this repository yet` and go on.

## When the app code arrives: stop and ask

This skill must not stay empty once there is something to check. If your change does any of these, stop and ask the user to update `run-checks` in the same pull request:

- it adds the first app code or the first `package.json`;
- it adds a new kind of check: a linter, a type check, a test suite, a build, Storybook tests;
- it changes the command that runs an existing check.

The update gives the repository one command that runs every check, `./scripts/check.sh`, as the repository `CarteDeBucate` has. It rewrites the section "Run" above to name that command and what it covers, and makes the pull request workflow on GitHub run the same script, so a pass here means a pass there.

The same pull request also updates the other places that say there are no checks yet:

- the description at the top of this file;
- the row for `run-checks` in the skills table of `AGENTS.md`;
- the last bullet under "Frontend rules" in `AGENTS.md`;
- the second paragraph of "Before push" in `README.md`.

## Act on the result

These apply as soon as checks exist:

- **A check fails:** fix the cause and run the checks again. The work is not done until they pass.
- **Coverage is below the bar:** add tests for the new code until the warning is gone. Do not skip this.
- **Never weaken a check to make it pass.** Do not skip, delete or loosen a test, lower a bar, or silence a warning or a lint rule. If a check looks wrong, stop and ask the user.

Report the result in one line: passed, or what failed and what you did about it.
