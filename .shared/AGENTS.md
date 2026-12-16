# Shared rules for tor2dbear repos

The rules every `tor2dbear` project follows, whoever does the work: a person, Claude, Codex or
any other agent. One copy lives here; each project carries a vendored copy in `.shared/`, so the
rules can be read offline, in a sandbox, without fetching anything.

**How a project uses this.** A project's own `AGENTS.md` says what is particular to it — its
principles, architecture, tests, security boundaries — and ends with `## Local deviations`,
naming any rule below it does differently and why. A rule not named there applies as written.
A deviation that is not written down is drift, not a decision.

**Tool-neutral on purpose.** The rules describe roles and steps ("an independent review in a
fresh context"), never one tool's commands. `adapters/` maps the steps to each tool:
[Claude Code](adapters/claude-code.md), [Codex](adapters/codex.md). A new tool needs a new
adapter, not new rules.

## The rules, in short

Each line links to the full rule. When a short line and its file disagree, the file wins.

1. **[Git and pull requests](rules/git-and-pr.md)** — `main` is production. All work goes
   branch → pull request → green checks → merge, except planning, which may go straight to
   `main` (adding pucks and changing their plan, not closing them).
   One task, one branch; open the PR as a draft while it is in progress. Never two agents in
   one checkout.
2. **[The review chain](rules/review.md)** — tests green twice in a row; an independent review
   of the diff in a fresh context, against the [review lens](rules/review-lens.md); a security
   review when a trust boundary is touched; a second, outside reviewer on the PR. Every finding
   is fixed with a test that fails without the fix, or gets a stated reason.
3. **[Versioning and changelog](rules/versioning.md)** — Keep a Changelog 1.1.0 + SemVer,
   `package.json`'s `version` is the truth. Every PR adds a line under `## [Unreleased]`; a
   release is its own small PR; CI tags and releases it after the deploy.
4. **[Cloudflare](rules/cloudflare.md)** — new projects go on Cloudflare as a static-assets
   Worker with a committed `wrangler.jsonc`, on `<project>.tor2dbear.com`. Branches get previews;
   only `main` changes production.
5. **[Roadmap](rules/roadmap.md)** — the plan is pucks in `roadmap/`, one file per item, in the
   shape the roadmap repo defines. The PR that delivers a puck closes it.
6. **[Starting a project](rules/new-project.md)** — one command scaffolds, verifies and
   registers it. A project is not set up until it has its gate, its roadmap and its rules.
7. **[Dependencies](rules/dependencies.md)** — Dependabot in every repo: GitHub Actions always,
   npm where there is a `package.json`, monthly and grouped. A green gate merges a minor, a patch
   or an action; an npm major gets the review chain.
8. **[Language](rules/language.md)** — code, interface, comments, commits and pull requests in
   English. Conversation with Torbjörn in Swedish.

## Precedence

1. What Torbjörn says in the conversation.
2. The project's own `AGENTS.md`, including its local deviations.
3. These shared rules.
4. A tool's own defaults.

## Changing a rule

A rule changes here, in a pull request to `tor2dbear/shared`, never by editing a project's
`.shared/` copy (its check fails if you do). A release of this repo is synced into each project
as a pull request of its own, so every project sees and accepts the change in review. A rule
that turns out to be wrong for one project only is a local deviation, not a change here.
