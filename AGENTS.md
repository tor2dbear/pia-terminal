# AGENTS.md — PIA, Personal Integrated Applications

> **Shared rules:** this repo follows the tor2dbear shared rules, vendored in
> [`.shared/`](.shared/AGENTS.md). Read `.shared/AGENTS.md` first; this file adds what is
> particular to PIA, and `## Local deviations` at the end says where it differs.

A standalone web terminal: a little computer in the browser. TypeScript + Vite +
Vitest, deployed static to Cloudflare Pages. Named after Pia (backronym à la
Apple's Lisa).

## Design principle: terminal-idiom first

Every command and flow should follow Unix/shell convention — command **names**,
**flags**, and **behaviour**. Prefer the real terminal name (`nano`, `useradd`,
`grep -n`) over friendly/web coinages (`edit`, `register`, GUI shortcuts). Keep
friendly names as **aliases** where helpful, not as the primary.

**When a flow has no terminal equivalent — flag it and sync before building.**
Examples we've already hit: email + password + email-confirmation auth (pure
web), `share`/`publish` returning URLs, on-screen touch controls for mobile,
`todo share <name> <email>` / invite-by-email collaboration (closest Unix kin is
`chmod`/`chown`/NFS-mounts — decided as an accepted web divergence), and
`upload`/`download` reaching the OS file picker / triggering a browser download
(no shell equivalent for touching the real desktop; named plainly rather than
faking `scp`/`get`/`put`).
These are allowed, but call them out so the divergence is a decision, not a
drift. Touch affordances (D-pad, tappable ^O/^X) are intentional mobile
concessions, not lingo.

Idiom notes in force: editor is `nano` (alias `edit`), saves with `^O`
(WriteOut) and exits with `^X`; account creation is `useradd` (alias
`register`); the prompt is `user@pia:~$`; config lives in a `.pia/` dotfile.
`verify` (confirm you control your account's email) is an accepted **web-auth
divergence** — no Unix equivalent, same family as the email+password+confirmation
flow; it gates only *claiming* lists shared with you, never signup or personal
use (signup stays frictionless).
`whoareyou` (alias `whoru`) is a deliberate **coinage** — no Unix equivalent —
accepted as *persona*, not utility: the little computer introducing itself (the
line the `og.png` social preview shows), distinct from `whoami` (your login).
Window tabs are a **tmux-lite** multiplexer (`tmux`, alias `tab`): one machine
(shared VFS + account), several *windows* — the Unix idiom is tmux, driven by the
`Ctrl-B` prefix. The visible tab strip is an intentional GUI/emulator concession
(an accepted web divergence, like the on-screen key bar), not lingo; it's also the
touch path. Windows only — panes/splits are deliberately out of scope for now.

## Architecture (keep it this way)

- **Adapters are the seam.** The terminal never touches storage or auth
  directly — only `StorageAdapter` / `AuthAdapter` / `ShareStore` interfaces.
  This is why the backend was a *swap, not a rewrite*: `Local`/`Fake`/`Null` for
  guests, Supabase for logged-in users, behind the same interfaces. Don't bypass
  them. Collaboration rides the same seam: `ShareStore` (shared checklists) has a
  `Null` (guest), `Memory` (test), and `Supabase` implementation.
- **Command registry.** Each command is `{ name, help, run(args, ctx), aliases? }`.
  Commands reach the world only through `CommandContext` (print, vfs, auth,
  stdin, piped, runApp, …) — never the DOM or storage.
- **Screen-app host.** Full-screen apps (editor, and the game packages) implement `ScreenApp`
  and take over via `ctx.runApp()`. New games/apps are "just another screen app".
- **VFS** is an in-memory tree serialized by the storage adapter.

## Layout

```
src/vfs/        filesystem tree + path resolution
src/storage/    StorageAdapter + Local/Memory
src/auth/       AuthAdapter + Fake/Memory
src/share/      share.ts (URL sharing) + store.ts (ShareStore + Null/Memory)
src/supabase/   cloud adapters (dynamic-imported; dormant without config)
src/commands/   registry + commands (fs, system, edit, auth, text, games)
src/apps/       screen apps (editor, todo)
src/packages/   brew packages (lazy-loaded, opt-in): snake, 2048, draw, cowsay
src/terminal/   terminal core (input, cursor, history, Tab, pipes) + app host
roadmap/        one markdown file per planned item ("puck") — see roadmap/README.md
```

## Roadmap

Planned work lives in `roadmap/` as one markdown file per item ("puck"), each
with YAML frontmatter (`title`, `status`, `updated`, …) and free-form body for
goal/research/open questions. Status flows `inbox → now / next / later → done`.
Read `roadmap/README.md` for the full convention and `.shared/rules/roadmap.md` for
what every repo does with it. When you start on a puck, also link the working `issue:`.

## Conventions

- **Tests:** Vitest. Run `npm run typecheck && npm test && npm run build` before
  shipping. Node is pinned in `.nvmrc` (22): CI reads it, and Cloudflare Pages does too unless a
  `NODE_VERSION` variable is set in its dashboard. vite 8 needs 22.12+, jsdom 31 22.22+. Prefer driving real behaviour (jsdom terminal, injected rng) over
  shallow unit tests.
- **The tour** (`src/tour.test.ts` → `src/tour.golden.txt`): one scripted session
  through the real terminal, snapshotted as a human-readable transcript. When you
  add a feature, add lines to `TOUR`, run `npx vitest -u`, and review the golden
  diff — that diff is the output verification. Keep it deterministic (clock is
  frozen; redact volatile output like share/publish payloads). It checks
  *output/behaviour*, not pixels — colours/fonts still need a browser screenshot.
- **Verify in a real browser** when practical: `--dump-dom` boot checks catch
  runtime errors the tests can't.
- **Deploy:** Cloudflare Pages builds on push to `main` (`npm run build` →
  `dist/`) and serves the custom domain (`pia.tor2dbear.com`) over HTTPS; every
  PR gets its own preview URL. `.github/workflows/ci.yml` runs typecheck + tests +
  build on each PR — its job `ci` is what branch protection on `main` requires — plus
  the shared fleet checks. Security headers — CSP, `frame-ancestors`,
  `X-Frame-Options`, … — ship in `dist/_headers`, emitted at build time by the
  `vite.config.ts` CSP plugin (Cloudflare Pages serves them; a matching `<meta>`
  CSP covers any static host).
- **Cloud config** lives in committed `.env.production` (public client keys; RLS
  is the security boundary). Absent → app is fully local and Supabase is
  tree-shaken out.
- **Changelog & version:** the shared rule (`.shared/rules/versioning.md`). What is
  particular to PIA: `CHANGELOG.md` is bundled into the `changelog` command, and
  `package.json`'s `version` is injected at build into the boot banner. Pages has no deploy job
  for the shared release workflow to follow, so after a release PR is merged and live, tag
  `vX.Y.Z` and create the GitHub release by hand (the shared rule for such repos).

## Security boundaries

- **Supabase row-level security** is the boundary for everything cloud: the client keys in
  `.env.production` are public by design. A change to `supabase/*.sql` policies,
  `supabase/functions/` or `src/supabase/` gets a security review.
- **The MCP connector:** OAuth, tokens and their write scopes live in the Edge Function
  `supabase/functions/mcp/` and `supabase/mcp.sql`; `functions/mcp/` is the proxy in front of
  it that sets the trusted `x-pia-public-base` header. A security review for any change.
- **The CSP plugin** in `vite.config.ts` (and the Pyodide sandbox it allows) decides what the
  page may run.
- **Sharing and publishing** (`src/share/`) hand content to other people.

## Local deviations

- **Cloudflare Pages, not a Worker** (`.shared/rules/cloudflare.md`): PIA is on the older Pages
  pattern, with Supabase and a Pages Function (`functions/mcp/`) beside it.
- **The PR description** follows `.github/pull_request_template.md` (What & why, How it works,
  Screenshots, Checklist, Deploy / migration notes) rather than the shared headings; it asks
  for the same things, plus the migration notes Supabase needs.
- **Puck frontmatter** (`.shared/rules/roadmap.md`): not validated in the gate yet.
