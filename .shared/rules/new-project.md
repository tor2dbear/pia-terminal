# Starting a project

One command, from a checkout of `tor2dbear/tor2dbear.com` (moving to this repo — see below):

```bash
./scripts/new-project <slug> --name "Name" --blurb "One line about it."
```

Run it with `--dry-run` first; `--help` lists the flags (`--color`, `--dir`, `--private`,
`--skip-register`, …). It:

1. Scaffolds from `starter/` — Vite + TypeScript + Vitest, `wrangler.jsonc`, `roadmap/`, README
   and the merge gate — with the slug, name, blurb and accent colour filled in.
2. Verifies the scaffold installs, tests and builds before anything remote exists.
3. Creates `tor2dbear/<slug>`, pushes `main`, and asserts `main` is the default branch.
4. Opens a PR adding the project to the workshop's `projects.json`.
5. Opens a PR adding it to the roadmap repo's `sources.json`.
6. Prints the Cloudflare *Import a repository* settings ([cloudflare.md](cloudflare.md)).

It does not deploy: a Worker deployed from the command line is not connected to the repo, so
nothing would build on push and there would be no previews. Connecting needs one dashboard visit,
which the import spends on creating the Worker, deploying, claiming the domain and turning on
branch builds together.

## A project is set up when it has

- `README.md` — what it is and how to run it.
- `AGENTS.md` — what is particular to the project, ending with `## Local deviations`; and a
  `CLAUDE.md` that imports it (see [adapters/claude-code.md](../adapters/claude-code.md)).
- `.shared/` — the vendored copy of these rules (`scripts/sync.mjs` in `tor2dbear/shared`).
- `CHANGELOG.md` with `## [Unreleased]`, and a `version` in `package.json`.
- `roadmap/` with its README.
- `wrangler.jsonc` and wrangler pinned in `package.json` (static-assets Worker).
- The merge gate: a checks-only `pull_request` workflow, including `fleet-checks`.
- When it deploys from CI: the shared `release` workflow after the deploy.

## Moving the starter here

`starter/` and `new-project` still live in `tor2dbear/tor2dbear.com`. They move to this repo in
a later release, and `new-project` will then also vendor `.shared/` and add the project to
`fleet.json`. Until then, run `scripts/sync.mjs` from this repo on the new checkout before its
first PR.
