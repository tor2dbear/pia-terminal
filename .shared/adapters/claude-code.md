# Adapter: Claude Code

How the shared steps map onto Claude Code. The rules themselves are in `../rules/`.

## Loading the rules

Claude Code reads `CLAUDE.md`, not `AGENTS.md`. Each project's `CLAUDE.md` is only imports, so
there is one source and nothing to keep in sync:

```markdown
@.shared/AGENTS.md
@.shared/adapters/claude-code.md
@.shared/rules/git-and-pr.md
@.shared/rules/review.md
@.shared/rules/versioning.md
@AGENTS.md
```

The three rules that touch every pull request are imported whole; a link in `AGENTS.md` is not
an import. Open the others (`cloudflare.md`, `roadmap.md`, `new-project.md`, `review-lens.md`,
`language.md`) before a task they cover.

Something that only concerns Claude Code may follow the imports, but prefer `AGENTS.md`: what
is true for one agent is usually true for all.

## The review chain

| Step ([review.md](../rules/review.md)) | In Claude Code |
| --- | --- |
| Independent review in a fresh context | `/code-review` on the branch's diff (at the highest effort the project asks for); without it, a subagent given only the diff, the review lens and a break-mode brief — never the building session's own reasoning |
| Security review | `/security-review` |
| Simplify | `/simplify` |
| Outside reviewer on the PR | wait for Codex's review comments on the PR; after fixes, comment `@codex review` |

## Habits

- Read before editing; confirm the repository root and branch before the first edit.
- Pushing, opening a PR and merging follow the [git rule](../rules/git-and-pr.md) and the
  project's own `AGENTS.md`.
- Chat with Torbjörn in Swedish; everything that lands in the repo in English.
