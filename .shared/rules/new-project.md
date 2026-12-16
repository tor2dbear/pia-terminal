# Starting a project

One command, from a checkout of `tor2dbear/shared`:

```bash
./scripts/new-project <slug> --name "Name" --blurb "One line about it."
```

Run it with `--dry-run` first; `--help` lists the flags (`--color`, `--dir`, `--private`,
`--skip-register`, …). It:

1. Scaffolds from `starter/` — Vite + TypeScript + Vitest, `wrangler.jsonc`, `roadmap/`, README,
   `AGENTS.md`, `CLAUDE.md`, `CHANGELOG.md`, Dependabot and the merge gate with the fleet checks — with the
   slug, name, blurb and accent colour filled in, and vendors these rules into `.shared/`.
2. Verifies the scaffold installs, tests and builds before anything remote exists.
3. Creates `tor2dbear/<slug>`, pushes `main`, asserts `main` is the default branch, turns on
   Dependabot's alerts and security updates, and has GitHub delete a branch once its pull
   request is merged.
4. Opens a PR adding the project to the workshop's `projects.json`.
5. Opens a PR adding it to the roadmap repo's `sources.json`.
6. Prints the Cloudflare *Import a repository* settings ([cloudflare.md](cloudflare.md)).

The rules it vendors must be a release: run it from a checkout whose `AGENTS.md`, `rules/`,
`adapters/` and `ci/` match the tag of the version in `package.json` — it refuses otherwise. A
public project is added to this repo's `fleet.json` by hand, in a PR here.

It does not deploy: a Worker deployed from the command line is not connected to the repo, so
nothing would build on push and there would be no previews. Connecting a repo needs Cloudflare's
GitHub App — an OAuth install that cannot be automated headlessly — so one dashboard visit per
project is unavoidable. The import spends it well: it creates the Worker, deploys, claims the
custom domain from `routes` and turns on branch builds together. What is left by hand afterwards:
that import, merging the two pull requests `new-project` opened, and branch protection in the
repo's settings.

## A project is set up when it has

- `README.md` — what it is and how to run it.
- `AGENTS.md` — what is particular to the project, ending with `## Local deviations`; and a
  `CLAUDE.md` that imports it (see [adapters/claude-code.md](../adapters/claude-code.md)).
- `.shared/` — the vendored copy of these rules (`scripts/sync.mjs` in `tor2dbear/shared`;
  `new-project` runs it).
- `CHANGELOG.md` with `## [Unreleased]`, and a `version` in `package.json`.
- `roadmap/` with its README.
- `wrangler.jsonc` and wrangler pinned in `package.json` (static-assets Worker).
- The merge gate: a checks-only `pull_request` workflow, including `fleet-checks`.
- `.github/dependabot.yml` ([dependencies.md](dependencies.md)).
- When it deploys from CI: the shared `release` workflow after the deploy.

## Keeping the starter alive

Nobody runs `starter/` until someone creates a project, so it rots silently as dependencies
drift and the rules move on. `scripts/check-starter` scaffolds a throwaway project with the
real script, entirely locally, and checks everything in the list above — including that the
project's own gate and the fleet checks pass. This repo's CI runs it on every pull request.
