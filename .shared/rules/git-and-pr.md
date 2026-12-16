# Git and pull requests

## Branches

- **`main` is production.** A merge or a push to `main` deploys; nothing else does. The only
  pushes straight to `main` are the planning commits below. The default branch on
  GitHub must be `main` (GitHub makes the *first branch pushed* the default, which is how a repo
  ends up deploying a feature branch). Older repos still on `master` say so under local
  deviations until they move.
- **Planning goes straight to `main`.** A commit that only plans may go to `main` without a
  branch, a pull request or a review: a new puck, or on an open puck its status (`inbox`, `now`,
  `next`, `later`, `cancelled`), priority, tags, dependencies, parent or body. A plan is not
  code: a PR for it guards nothing a review would catch, and a plan on a branch is invisible on
  the board. **Not** planning, so through a PR: setting `done` (the PR that delivers a puck
  closes it, [roadmap](roadmap.md)), editing a done puck, renaming or deleting a puck (other
  repos' `depends:` and `parent:` point at its name), `roadmap/README.md`, and any commit that
  also touches something outside `roadmap/`.
  - Run the project's puck check before pushing, where it has one: a malformed puck on `main`
    turns the board's harvest red, not this repo's gate.
  - A push to `main` deploys like a merge. Where that deploy is costly (minutes, a slow build),
    the project says so under local deviations and plans through PRs instead.
- **One task, one branch.** Only change files that belong to the task.
- **Branch names:** `<type>/<slug>` for people (`feature/`, `fix/`, `docs/`, `refactor/`,
  `test/`, `chore/`). An agent may use its tool's own prefix (`claude/…`, `codex/…`).
- **Bring `main` in by merging it**, not by rebasing a pushed branch, unless asked. Never
  rewrite history that someone else may have pulled, and never force-push `main`.
- **Never two agents in one checkout at the same time.** Each works in its own clone or worktree.
- Before the first edit in a session, confirm where you are: repository root and branch.

## Pull requests

- **Open as a draft** while the work is in progress, and mark it ready when it is done. Repos
  that run heavy checks only on ready PRs rely on this.
- **One PR, one change.** The PR that delivers something also carries its changelog line, its
  docs and its roadmap update ([versioning](versioning.md), [roadmap](roadmap.md)) — not a
  follow-up PR.
- **The description**, in English Markdown:
  - `## Summary` — what changes and why, in a few sentences.
  - `## Changes` — the notable parts, when there are several.
  - `## Testing` — what was run and what was looked at.
  - `## Not verified` — what could not be checked here (a real iPhone, production data, a
    third-party service). Leave it out only when there is nothing to say.
- **Merge** when the checks are green and the [review chain](review.md) has no open findings.
  Then check that the deploy actually went out. If something needs a decision, say so instead of
  merging.
- Delete the branch after the merge. GitHub does it when *Automatically delete head branches*
  is on (Settings → General); `new-project` turns it on, and an older repo turns it on there once.

## Commits

- English, imperative or plain descriptive subject, no ticket-number-only messages.
- Commit from the repository root. Don't commit secrets, `.env` files or local settings
  (`.claude/settings.local.json` and the like).

## The merge gate

Every repo has a checks-only `pull_request` workflow that must pass before merge: tests, a
build or dry-run deploy where there is something to build, and the shared checks
(`fleet-checks` — the changelog, the vendored `.shared/` copy, what a Worker serves). It needs
no secrets, so it runs on any PR. When the same workflow deploys, the deploy job needs the
fleet job as well as the tests, so a red gate never reaches production. A deploy that succeeds proves the
change deploys, not that it is correct; the gate is what stands between a typo and production.
