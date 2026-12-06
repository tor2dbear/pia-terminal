# Dependencies

Dependencies drift whether anyone looks or not: a runner image moves, a package gets a CVE, an
action is deprecated. Nobody notices until a PR that has nothing to do with it goes red. So a bot
looks, on a schedule, and the gate decides.

## Dependabot in every repo

Every repo has `.github/dependabot.yml`:

- **`github-actions`** always — every repo has workflows.
- **`npm`** where there is a `package.json` with dependencies.
- **Monthly**, so it is a small, predictable chore rather than a stream.
- **Grouped:** one PR for the minor and patch updates of npm packages; a major comes on its own,
  because it is the one that can break something. Actions come in one PR of their own (below).
- **`tor2dbear/shared` is ignored** — its workflows are referenced as `@v1`, and a move to `@v2`
  is a change of rules, made by a sync pull request, not by a bot.

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: monthly }
    groups:
      minor-and-patch: { update-types: [minor, patch] }
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: monthly }
    ignore:
      - dependency-name: "tor2dbear/shared*"
    groups:
      actions: { patterns: ["*"] }
```

Security updates are separate from this schedule and come as soon as an advisory is out. They
are switched on in the repo's settings (*Code security → Dependabot alerts* and *security
updates*), which no file can do; a new project turns them on with its other settings.

## A dependency PR

It goes through the same gate as any other change, and the gate is the main reviewer: the PR is
written by a bot, so "someone who did not write it" is whoever merges it.

- **Minor and patch, gate green:** merge. A red gate is a finding like any other — fix it on the
  branch or close the PR with the reason.
- **Actions:** they are pinned to major tags (`actions/checkout@v4`), so every actions update is a
  major. They are still merged on a green gate, because the gate *is* the workflow running on the
  new version; read the release notes for removed inputs or a new runtime the runners lack.
- **An npm major:** read its release notes for what breaks, and treat it as a change of your own — the
  independent review and the outside reviewer of [the review chain](review.md) apply.
- **Majors that need each other** (a test runner and the bundler it requires) fail on their own
  and pass together: combine them on one branch, or close one with the reason.
- **No changelog line** unless a user would notice; dependency churn is internal
  ([versioning](versioning.md)).

## What Dependabot cannot see

- **Versions pinned in a workflow** rather than `package.json` — `npx --yes wrangler@4`, a
  Playwright installed by version in CI. Bump them by hand, and say in the repo's `AGENTS.md`
  where they are.
- **`.shared/`** is not a dependency: it moves by sync pull requests from `tor2dbear/shared`
  ([AGENTS.md](../AGENTS.md#changing-a-rule)).
