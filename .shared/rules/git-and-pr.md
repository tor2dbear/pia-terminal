# Git and pull requests

## Branches

- **`main` is production.** A merge to `main` deploys; nothing else does. The default branch on
  GitHub must be `main` (GitHub makes the *first branch pushed* the default, which is how a repo
  ends up deploying a feature branch). Older repos still on `master` say so under local
  deviations until they move.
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
- Delete the branch after the merge.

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
