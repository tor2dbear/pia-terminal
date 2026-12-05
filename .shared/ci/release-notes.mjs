// The notes for one version, out of a Keep a Changelog file: everything under "## [X.Y.Z]" up
// to the next version heading or the reference links. The release workflow hands this to
// `gh release create`.
//
//   node release-notes.mjs 0.5.0 [CHANGELOG.md]
import { readFileSync, realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function releaseNotes(changelog, version) {
  const lines = changelog.split("\n");
  const start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
  if (start < 0) throw new Error(`release-notes: no "## [${version}]" section in the changelog`);
  let end = lines.findIndex((l, i) => i > start && (l.startsWith("## [") || /^\[[^\]]+\]:\s/.test(l)));
  if (end < 0) end = lines.length;
  const body = lines.slice(start + 1, end).join("\n").trim();
  if (!body) throw new Error(`release-notes: the ${version} section is empty`);
  return body;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const [version, file = "CHANGELOG.md"] = process.argv.slice(2);
  if (!version) throw new Error("usage: release-notes.mjs <version> [CHANGELOG.md]");
  process.stdout.write(releaseNotes(readFileSync(file, "utf8"), version) + "\n");
}
