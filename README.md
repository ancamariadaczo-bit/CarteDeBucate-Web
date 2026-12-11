# Carte de bucate web app

The web app of Carte de bucate, in React, Vite and TypeScript. It talks to the
JSON API of the backend, which lives in the repository `CarteDeBucate`. See
`AGENTS.md` for how work is done here and where the documentation lives.

## Run it locally

### Node

Node 26, pinned in `.nvmrc`. With nvm: `nvm install`, then `nvm use` in the
repository. npm refuses another major version (`engine-strict`).

### Install

Run `npm install` once at the root, for the whole workspace. `npm ci` gives an
exact copy of the lockfile, as CI does.

### Certificate

The app serves https with the .NET development certificate the backend uses.
Once per machine, trust it with `dotnet dev-certs https --trust` (macOS asks
for your password). Everything else is automatic: when `.certs/` is missing,
`npm run dev` exports the certificate there, in every checkout and agent
worktree. Git ignores the folder.

Without `dotnet`, or when the export fails, the app runs on http and Vite
prints a warning with the export command:

```bash
mkdir -p .certs && dotnet dev-certs https --export-path .certs/localhost.pem --format Pem --no-password
```

The certificate lasts a year. When the browser warns that it has expired, run
`dotnet dev-certs https --clean`, then `--trust`, then delete `.certs/`; the
next `npm run dev` exports the new one.

### Start the app

Start the backend with its https profile: `dotnet run --launch-profile https`
in `CarteDeBucate.Web` of the repository `CarteDeBucate`. Then `npm run dev`
starts the website in development, over https (or http without a certificate),
and prints its URL, usually https://localhost:5173. Requests to `/api` go to
the backend on https://localhost:7080 either way.

`npm run dev` switches to the Node version in `.nvmrc` by itself, through nvm,
so no `nvm use` is needed first. It asks for port 5173 and takes the next free
one when that is busy, so several worktrees can run at once.

### Another backend

Set `CDB_API_TARGET` to send `/api` elsewhere, for example
`CDB_API_TARGET=https://localhost:7443 npm run dev`, or put the line
`CDB_API_TARGET=https://localhost:7443` in `apps/web/.env.local`. Only https
and a local host (`localhost`, `127.0.0.1`, `[::1]`) are accepted.

### Folders

| Folder | What it holds |
| --- | --- |
| `apps/web` | The website |
| `packages/core` | Recipe logic with no screen and no browser code |
| `packages/tokens` | The design tokens |
| `packages/drawings` | The SVG drawings |
| `packages/print` | The print layout shared with the extension |
| `lint` | The tests of our own lint rules |

### Build

`npm run build` builds the website into `apps/web/dist`.

### Tests and Storybook

`npm test` runs every test with coverage, and fails below 90% of lines.
`npm run storybook` opens Storybook on http://localhost:6006;
`npm run build:storybook` builds it into `apps/web/storybook-static`.

### Format and lint

`npm run format` fixes the formatting with Prettier; `npm run lint` lints with
ESLint. Markdown files are not formatted.

### Design tokens

The look is in `packages/tokens/src/tokens.json`, the only file to edit to
change it. `npm run tokens:build` writes `packages/tokens/theme.css` (the
Tailwind theme) and `packages/tokens/reference.md` (every class that exists)
from it; commit both. The Storybook page Foundations shows every token.

### Checks

`npm run check` runs every automatic check, in order, and stops at the first
failure: the formatting (`npm run format:check`), the stale check of the
generated token files (`npm run tokens:check`), the lint (`npm run lint`),
the type check (`npm run typecheck`), the tests with coverage
(`npm test`, which also runs every story as a test in Chromium with the
accessibility check), the build, then the Storybook build. The story tests need
Chromium once per machine: `npx playwright install chromium`. CI installs it
only when a pull request touches an interface file or the Checks workflow. The skill
`run-checks` runs it before every push, and skips it when a change touches only
Markdown files. CI still runs it on the pull request.

## Before push

The agent that wrote the change runs the skill `review-and-ship` every time an
implementation is done, and that skill is the only way a change is pushed. It
checks that everything is committed, runs the automatic checks with the skill
`run-checks`, runs the quick review with `pr-review`, fixes the findings,
pushes, opens or updates the pull request and updates the work item in Plane.

The checks are one command, `npm run check`; see [Checks](#checks). CI runs
the same command on every pull request.

## Code review

Every change gets two reviews, each with its own question. Both use the
`pr-review` skill in `.agents/skills/pr-review`, which checks a change against
the rules in `.agents/rules`. Neither review approves or merges: a person
reviews every pull request. Formatting, the build, tests and coverage belong to
the automatic checks, not to the reviews.

| | Quick mode, before push | Full mode, on the pull request |
| --- | --- | --- |
| Question | Is this code correct? | Is this the right change, and is it ready to merge? |
| Who runs it | The author's agent, as a step of `review-and-ship` | The Claude GitHub Action (Opus, medium effort), a reviewer that did not write the code |
| Looks at | Only the new commits | The whole pull request, the work item, the rules and the rest of the repository |
| Hunts for | Bugs, security holes, behaviour no test proves | Scope creep, wrong placement, duplicated helpers, rule breaks, weak tests, an unclear description |
| Leaves | The line `Local review ran:` in the pull request description | Comments on the lines and a short brief for the human reviewer: verdict, what changed, what tests do not prove, findings, and a table of what is worth a look. The full detail is folded away for agents |

The brief starts with a verdict, `Ready to merge: yes`, `yes, with notes`
or `no`. The reviewer cannot read Plane, so it checks scope against the block
`Scope from the work item` in the pull request description, which the author
fills in from the work item.

Every finding has a priority (P0 to P3), a category (bug, security, scope,
placement, duplicate, rule, test, description) and a confidence (high or
medium). A finding that repeats gets a line starting with `Rule candidate:`, so
a person can decide whether it becomes a new rule or check.

The brief and the line comments are short for people: one line per finding and
nothing about checks that found nothing. The full detail, every finding with
its problem, reason and fix, the whole test audit and the limits, sits in a
folded block `Details for agents`, for the agent that fixes the findings.

### Automatic checks

The workflow `.github/workflows/checks.yml` runs `npm run check` on every pull
request to `main` and on every push to `main`. It needs no secrets. After its
first green run on `main`, a person makes the job `check` required in the
branch protection of `main`.

### When the GitHub review runs

- Once, when a pull request is opened, reopened or leaves draft. Drafts and
  pull requests from forks are skipped.
- Again when a person adds the label `review-again`. This reviews the pull
  request as it is now, including new commits, and sorts the findings into
  fixed, still open and new. The run takes the label off when it ends, so
  adding it again starts the next review. The label is created once per
  repository under Issues, Labels, New label.
- New pushes alone do not start a review, to save usage. "Re-run jobs" in the
  Actions tab is no substitute: it reviews the commit of the first run again.
- Two runs on one pull request wait for each other. A run stops after 15
  minutes.

### The review comment

Each pull request has one review comment, posted by `github-actions`, that the
workflow keeps up to date:

- When a review starts, the top line says `Review running`, on which commit,
  with a link to the run. The brief of the previous review stays below it
  until the new one is ready, so the reviewer can compare with it.
- When the review finishes, the top line says `Review finished`, with the
  commit and how long it took, and the new brief replaces the old one.
- When the review fails, is stopped or ends without a brief, the top line says
  so and the previous brief stays. Adding the label `review-again` tries again.

The comment keeps its place in the conversation, so after a later review it
is found higher up, not at the bottom. The script that writes it is
`.github/scripts/pr-review-comment.sh`. The findings on lines are posted by
`claude` during the review.

### Fixing the comments

The `pr-fix` skill in `.agents/skills/pr-fix` handles the comments on a pull
request: the brief and the line comments of the GitHub review, and the comments
from people. Ask the agent to "fix the comments" on the pull request, or call
the skill by name.

1. The agent reads every open comment, checks it against the code and shows a
   short table in the chat: priority, what the comment says, a proposed status
   and what the fix implies.
2. The person accepts the table or changes rows. Nothing is changed before
   that.
3. The agent fixes what was agreed, runs the quick review and pushes.
4. The agent posts a comment `PR fix round N` on the pull request with a table
   of what was fixed, rejected or deferred, and why, and leaves a short reply
   on each line thread. It does not resolve threads, approve or merge.

When an agent has already fixed comments without asking, for example through
Claude Code's Auto-fix, it runs `pr-fix` right after on its own. It fixes only
the rows that are clearly `FIX`, posts the `PR fix round N` comment with every
other row marked `Open`, and asks the person about those.

| Status | Meaning |
| --- | --- |
| `FIX` | Right, and worth fixing in this pull request |
| `SKIP` | Right, but a nit or a rare edge case that is not worth it |
| `DEFER` | Right, but outside the work item; becomes a new work item |
| `NOT VALID` | Wrong, or the code already handles it |
| `ASK` | The agent cannot decide without a person |

### Setting up the GitHub review

The workflow is `.github/workflows/pr-review.yml`. It needs the repository
secret `CLAUDE_CODE_OAUTH_TOKEN`, a Claude subscription token:

1. On your computer, run `claude setup-token` and sign in with the Claude
   account whose subscription pays (Pro or Max).
2. Copy the token as one line. The terminal wraps it, and copying across the
   wrap adds a space or line break that breaks the token. Paste it into a
   text editor and join it if needed.
3. In GitHub, open the repository's Settings, then Secrets and variables,
   **Actions** (not Agents), and add a new repository secret named
   `CLAUDE_CODE_OAUTH_TOKEN`. Never write the token anywhere else.

The Action skips its run while the workflow file on a pull request differs from
the one on `main`, so a change to the workflow is tested only after it is
merged.

### What it costs

- Claude: each review draws from the subscription's usage limits, like a short
  Claude Code session. Nothing is billed separately.
- GitHub: standard runners are free for public repositories. For a private
  repository, the owner's plan includes a monthly amount of runner time (about
  2,000 Linux minutes on GitHub Free). Usage is shown under the owner's
  Settings, Billing and licensing.
