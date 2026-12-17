# Versioning and changelog

[Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/) +
[Semantic Versioning](https://semver.org/spec/v2.0.0.html). `package.json`'s `version` is the
single source of truth; everything else that shows a version (a footer, a boot banner, an About
box) reads it at build time. The author of the change keeps the changelog — no bot writes it.

## Every pull request

Adds one human-readable line under `## [Unreleased]`, in the right group: `Added`, `Changed`,
`Fixed`, `Removed`, `Deprecated`, `Security`. Prose about what a user notices, never a dump of
commit messages. Purely internal churn (refactor, tests, tooling) may be left out.

A feature PR **never** rolls a version. Two PRs open at once then never fight over a number.

## A release

A release is a small pull request of its own, titled `Release X.Y.Z`, made when a round of work
is merged and live and `## [Unreleased]` is not empty. It changes nothing else:

1. Moves everything under `## [Unreleased]` into a new `## [X.Y.Z] — YYYY-MM-DD` section, with a
   sentence or two on what the version is about.
2. Picks X.Y.Z: **major** when something breaks (usually what is under `Removed`), **minor**
   when there is anything under `Added`, `Changed` or `Deprecated`, **patch** when there is only
   `Fixed` or `Security`. Before 1.0.0, a breaking change is a minor.
3. Bumps `package.json`'s `version` to match (and `package-lock.json`, if there is one).
4. Adds the reference link `[X.Y.Z]: https://github.com/tor2dbear/<repo>/releases/tag/vX.Y.Z`
   and re-points `[Unreleased]` at `…/compare/vX.Y.Z...HEAD`.
5. Runs whatever the project generates from the changelog (a changelog page, a footer).

Always leave an `## [Unreleased]` at the top — empty right after a release.

## Tag and GitHub release: CI's job

The tag and the GitHub release are made after the merge, by CI, with the shared `release`
workflow: when `package.json`'s version has no release yet, it tags the deployed commit
`vX.Y.Z` and creates the release with that version's section of the changelog as its notes. It
runs only after a deploy that actually ran, so a release never names code that isn't live.

A version without a tag is why changelog links 404, and the release workflow is what prevents
it. A tag without a changelog section is drift, and the shared `fleet-checks` workflow fails any
PR in a repo that has one.

A repo with no deploy job for the release to follow calls the workflow after its tests instead,
on a push to `main`, so that no release waits for a person (an agent may not push a tag):

- **One that deploys nothing** – vendored into other projects, as tor2dbear/shared and
  tor2dbear/ui are: there is nothing to be live, so the tests are what a release waits for.
- **One deployed by Workers Builds or Pages:** the build runs from the same push, outside CI. The
  tag can stand a minute before the deploy is live, and a build that fails is seen in Cloudflare,
  not here; that is accepted over a release that waits for someone to tag it by hand.

The job is the same in every repo:

```yaml
release:
  needs: [fleet, checks]          # the gate's own jobs
  if: github.event_name == 'push' && github.ref == 'refs/heads/main'
  permissions:
    contents: write
  uses: tor2dbear/shared/.github/workflows/release.yml@v1
```

and the workflow does not cancel a run on `main` that a newer push overtakes (`cancel-in-progress`
only for pull requests), or a release can be cut off half-made.

## The file

- The first version heading is `## [Unreleased]`; the next is the newest release, and it equals
  `package.json`'s version.
- Version headings are `## [X.Y.Z] — YYYY-MM-DD` (an em dash; a hyphen is accepted).
- Reference links at the bottom, for every version that has a tag. A tag link
  (`releases/tag/vX.Y.Z`) or a compare link (`compare/vA...vX.Y.Z`) both resolve once the tag
  exists. Versions from before a repo tagged its releases need none.
- Keep to plain Markdown — headings, lists, bold, code, links — so the projects that generate a
  page from the file can read it.
