# The review chain

Every change is reviewed by someone who did not write it, coming at it cold — except planning,
which goes straight to `main` ([git and pull requests](git-and-pr.md)). The author builds;
the reviewer tries to break. Two reviewers trained differently find different bugs, so there are
two: one before the push, one on the pull request.

Steps by role, not by tool — `adapters/` says which command does each step in each tool.

## Every pull request

1. **Tests green twice in a row.** A test that fails now and then is a bug to find, not
   something to rerun until it passes.
2. **Independent review before the push.** Review the branch's diff in a *fresh context* — a
   separate session or subagent, not the one that wrote the code, which is anchored on its own
   assumptions. Review in break mode: assume the change is broken and look for how, using the
   [review lens](review-lens.md) and the project's own lens if it has one. Report the riskiest
   cases and how each is handled.
3. **Handle every finding** in one of two ways: fix it with a test that fails without the fix,
   or write down why it is left. Nothing is silently dropped. A serious finding (P1/P2) can only
   be left by Torbjörn's decision; otherwise it is fixed, with its test, before the merge.
4. **Push, open the PR, and wait for the checks and the outside reviewer** (an AI reviewer on
   the PR — today Codex). Its findings are handled as in step 3. After pushing fixes, ask it to
   review again.
5. **Ratchet.** A fixed finding keeps its regression test, whoever found it. A class of bug found
   a second time goes into the review lens, and from there into a test or a lint rule, so that
   nobody has to catch it by eye again.
6. **Merge** when the checks are green and no finding is open; then confirm the deploy.

## When it applies

7. **Security review** when the change touches a trust boundary: anything that takes in or
   displays foreign content, fetches on someone's behalf, checks an origin, handles a secret,
   a token or a payment, or changes what is served (headers, CSP, `.assetsignore`). Each project
   lists its own boundaries in its `AGENTS.md`.
8. **Visual changes:** screenshots on phone and desktop before the PR. What can only be checked
   on a real device goes under `## Not verified`.
9. **Simplify** when it pays: a parent puck is done, or the same pattern now exists in three
   places. Not on every PR.
10. **A dependency PR from the bot** follows [dependencies.md](dependencies.md): a green gate is
    enough for a minor, a patch or an action; an npm major gets the whole chain.
11. **The docs stay true.** The PR updates what it makes wrong: the README, a guide, a landing
    page, a closed puck that describes code that has since changed.
