# Adapter: Codex

How the shared steps map onto Codex. The rules themselves are in `../rules/`.

## Loading the rules

Codex reads `AGENTS.md` on its own. Each project's `AGENTS.md` opens by pointing here:
read `.shared/AGENTS.md` first, then the project's file. The detailed rules are linked from
`.shared/AGENTS.md`; open the one that applies to the task (the review chain before a review,
versioning before a release).

## As the outside reviewer on a pull request

Codex is the second reviewer in the [review chain](../rules/review.md): it reviews each PR on
GitHub and comments its findings.

- Review in break mode against [the review lens](../rules/review-lens.md) and the project's own
  lens and security boundaries, both named in its `AGENTS.md`.
- Rate findings by severity (P1 = must fix before merge, P2 = should fix, P3 = nit). P1 and P2
  get a regression test before the merge — say what the test should prove.
- A new review is asked for with a PR comment `@codex review` (or the repo's `codex-review`
  label, where a workflow wires one up).

## As the building agent

The same chain applies as for any author: tests green twice, then an independent review in a
fresh task — not the task that wrote the code — before pushing.
