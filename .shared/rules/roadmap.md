# Roadmap

Every project keeps its plan the same way, so the board at `roadmap.tor2dbear.com` can harvest
it: one Markdown file per item — a **puck** — with YAML frontmatter, under `roadmap/`.

The spec is [`tor2dbear/roadmap` → `CONVENTION.md`](https://github.com/tor2dbear/roadmap/blob/main/CONVENTION.md).
It is not repeated here; the project's `roadmap/README.md` carries a copy of the essentials.
What every project must do:

- **Field names and status values are an interface.** Keep them exactly as specified, in
  English: `status` is one of `inbox`, `now`, `next`, `later`, `done`, `cancelled`; `updated` is
  `YYYY-MM-DD`. The body is free, in any language.
- **The filename is the puck's id.** Don't rename without reason.
- **Starting work on a puck** sets `status: now`. New, undecided ideas go in as `inbox`.
- **Planning needs no PR:** adding a puck or changing an open puck's plan may go straight to
  `main`; closing, renaming or deleting one may not ([git and pull requests](git-and-pr.md)).
- **The PR that delivers a puck closes it:** `status: done`, `updated` set, and a
  `## Delivered` section saying what shipped and what was consciously left out.
- **Closed pucks stay true.** When code that a done puck describes changes, re-read the puck.
- **Validate at the source.** A malformed puck turns the *roadmap* repo's harvest red, not the
  project's own, so a project's gate should check its pucks' frontmatter. (Until the shared
  fleet check does it for every repo, a project without such a check says so under its local
  deviations.)
- A new project is added to the board by a line in the roadmap repo's `sources.json` —
  `new-project` opens that PR.
