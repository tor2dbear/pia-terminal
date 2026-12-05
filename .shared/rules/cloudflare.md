# Cloudflare

**Cloudflare is the house standard.** New projects go on Cloudflare. Netlify (the portfolio) is
the last legacy host and says so under its local deviations.

## Domains

- `tor-bjorn.com` — the portfolio, the polished front door.
- `tor2dbear.com` — the workshop. Its apex lists every project; each project runs on its own
  subdomain, `<project>.tor2dbear.com`.
- The subdomain is the project's slug: lowercase, hyphenated (`meta-matic`, not `MetaMatic`).

## Two patterns

**A. Static-assets Worker — the default.** A committed `wrangler.jsonc` with `assets.directory`
keeps the deploy config in version control, so production and previews share one source of
truth. A backend is a separate Worker under `api/` with its own `wrangler.toml` and bindings
(D1, R2, KV, secrets), as in Méta-Matic.

```jsonc
{
  "name": "<project>",
  "compatibility_date": "<yyyy-mm-dd>",
  "preview_urls": true,
  "assets": { "directory": "./dist" }, // "." when there is no build step
  // wrangler creates the custom domain and its DNS record on the first deploy.
  "routes": [{ "pattern": "<project>.tor2dbear.com", "custom_domain": true }]
}
```

**B. Cloudflare Pages** — the older pattern for pure frontends (Cadence, PIA). Pushes build and
deploy, branches get previews, but the config lives in the dashboard. Don't start new projects
on Pages.

## The deploy flow

```
branch → preview URL → pull request → review → merge to main → production
```

- Production branch is `main`; only a merge to `main` changes production.
- Every other branch gets a preview URL and never touches production.
- The custom domain always points at the production deployment.

**Workers Builds** (the Worker connected to the repo) gives this with no CI code. Set it up at
creation: *Workers & Pages → Create application → Import a repository*:

| Field | Value |
| --- | --- |
| Project name | equal to `name` in `wrangler.jsonc`, or the build fails |
| Production branch | `main` |
| Build command | empty, unless there is a build step |
| Deploy command | `npx wrangler deploy` |
| Non-production branch builds | on (`npx wrangler versions upload`) |

**Deploying from CI instead** is right when CI builds what is served (the roadmap aggregator
harvests its data on every run) or when the project wants its own preview and release steps
(Margin, frames). Then the Worker's Git build stays **disconnected** — otherwise it redeploys the
committed files over CI's — and CI reproduces the flow: `wrangler deploy` on push to `main`,
`wrangler versions upload --preview-alias <alias>` on pull requests with a sticky comment
carrying the preview URL — `pr-<number>` gives each PR a stable
`https://pr-<number>-<name>.<subdomain>.workers.dev` that re-points at its newest version (the
roadmap repo), while one fixed alias suits an app whose stored state belongs to its address
(Margin's `next`). The credentialed preview runs only for the owner's PRs, so a PR can't
swap the tooling and read the token. Reference: `tor2dbear/roadmap` (`sync.yml`,
`pr-preview.yml`) and `tor2dbear/margin` (`ci.yml`).

## Things that have cost time

- **The production branch defaults to GitHub's default branch**, which is the first branch ever
  pushed — not necessarily `main`. Fix both sides: GitHub → Settings → Default branch, and
  Cloudflare → Settings → Build → Branch control.
- **Pin wrangler** in `devDependencies`, even with no build step: `npx wrangler` in a build
  container otherwise runs whatever is newest that day. A workflow that calls it without a
  `package.json` pins the major at least (`npx --yes wrangler@4`).
- **The custom domain comes from `routes`.** An existing `TXT` record on the name doesn't block
  it; an existing `A`, `AAAA` or `CNAME` does.
- **Previews need `preview_urls: true`** in `wrangler.jsonc`; without it `versions upload` fails.
- **Serving the repo root (`directory: "."`)** serves everything not in `.assetsignore` —
  including `AGENTS.md`, `CLAUDE.md` and `.shared/`. Keep them listed there.
- Keep `compatibility_date` reasonably fresh when touching a Worker; don't bump it in an
  unrelated PR.
