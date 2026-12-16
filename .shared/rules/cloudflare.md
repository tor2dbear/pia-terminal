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

- Production branch is `main`; only `main` changes production (a merge, or a planning commit — [git and pull requests](git-and-pr.md)).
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

## Analytics

**Off by default. No page carries an analytics script unless its project decided it should.**
Web Analytics' automatic setup for the `tor2dbear.com` zone stays at *Disable* (*Web Analytics →
tor2dbear.com → Manage site*), so nothing is measured by accident and a project that promises
privacy needs no exclusion.

- **What every project gets anyway:** Cloudflare's server-side traffic analytics for the zone,
  with no script in any page. Read it for what it is: requests and unique IP addresses, not real
  visitors (bots and every asset included), with no referrers and no real-user load times.
- **A project with a concrete need opts in**, such as wanting referrers. It records the decision
  in its own `AGENTS.md`, under local deviations, so the fleet can see who measures. A promise on
  its pages ("no tracking") is rewritten first, and the change gets a security review: it adds a
  third-party script and widens the CSP.
  - **The mechanism on the free plan** is the project's own snippet. Hostname rules on the
    zone's automatic setup need the Pro plan. Create a Web Analytics site for the hostname, and
    have the page append
    `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token":"…"}'>`
    only when `location.hostname` is the production host, so previews and `localhost` are not
    counted. It must be a classic script, not a module: the beacon reads its token from
    `document.currentScript`.
  - **A Content-Security-Policy allows it** with `script-src https://static.cloudflareinsights.com`
    and `connect-src https://cloudflareinsights.com`.
  - **The zone's automatic setup stays off** while any project opts in this way. Turning it back
    on measures every other project without its decision, and may report the opted-in pages twice.
- **The beacon sets no cookie.** Per Cloudflare it builds no visitor profile: page views,
  referrers and load times, in aggregate. It is still a third-party script, so a project that
  promises "no third-party requests" names it as the exception.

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
