// The shared checks every tor2dbear repo runs in its merge gate:
//
//   1. the vendored `.shared/` copy is exactly what tor2dbear/shared released (MANIFEST.json);
//   2. CHANGELOG.md follows rules/versioning.md and agrees with package.json and the git tags;
//   3. a Worker that serves the repository root does not serve the agent notes or `.shared/`.
//
//   node .shared/ci/fleet-check.mjs [--root DIR] [--no-changelog] [--no-tags] [--no-vendored]
//
// Each check returns a list of problems; the command prints them and exits 1 if there are any.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const VERSION_HEADING = /^## \[(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\](?: (?:—|-|–) (\d{4}-\d{2}-\d{2}))?\s*$/;

// Line endings are normalised before hashing, so a checkout with core.autocrlf=true (Windows)
// hashes the same as the release.
export const sha256 = (buf) => createHash("sha256").update(buf.toString("utf8").replace(/\r\n/g, "\n")).digest("hex");

// Files an operating system drops into any folder; never part of a release, never an error.
export const JUNK = /(^|\/)(\.DS_Store|Thumbs\.db|desktop\.ini)$/;

function walk(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p, base) : [relative(base, p).split("\\").join("/")];
  });
}

// 1. The vendored copy: every listed file present and unchanged, nothing added beside them.
export function checkVendored(root) {
  const dir = join(root, ".shared");
  const manifestPath = join(dir, "MANIFEST.json");
  if (!existsSync(manifestPath)) return [".shared/MANIFEST.json is missing – vendor the rules with tor2dbear/shared's scripts/sync.mjs"];
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch {
    return [".shared/MANIFEST.json is not valid JSON"];
  }
  const problems = [];
  const listed = manifest.files || {};
  for (const [file, hash] of Object.entries(listed)) {
    const p = join(dir, file);
    if (!existsSync(p)) problems.push(`.shared/${file} is missing`);
    else if (sha256(readFileSync(p)) !== hash)
      problems.push(`.shared/${file} was edited – rules change in tor2dbear/shared, then sync`);
  }
  for (const file of walk(dir)) {
    if (file !== "MANIFEST.json" && !JUNK.test(file) && !(file in listed)) problems.push(`.shared/${file} is not part of the shared release`);
  }
  return problems;
}

// 2. The changelog against rules/versioning.md.
export function checkChangelog(changelog, version, tags = null) {
  const problems = [];
  let fenced = false;
  const lines = changelog.split("\n").filter((l) => {
    if (/^\s*(```|~~~)/.test(l)) fenced = !fenced;
    return !fenced;
  });
  const headings = lines.filter((l) => l.startsWith("## ["));
  if (headings[0]?.trim() !== "## [Unreleased]") problems.push('the first version heading must be "## [Unreleased]"');

  const released = [];
  for (const h of headings.slice(1)) {
    const m = h.match(VERSION_HEADING);
    if (!m) problems.push(`"${h.trim()}" is not "## [X.Y.Z] — YYYY-MM-DD"`);
    else {
      if (!m[2]) problems.push(`"${h.trim()}" has no date`);
      released.push(m[1]);
    }
  }

  if (version && released.length === 0) {
    // A project with a version but no release yet: fine as long as nothing is tagged either.
  } else if (version && released[0] !== version) {
    problems.push(`package.json says ${version}, but the newest release in the changelog is ${released[0]}`);
  }

  // A link is required where it can resolve: for every tagged version, and for the newest
  // release (whose tag CI is about to make). Versions from before a repo tagged its releases
  // have no tag to link to, and are left alone. Without the tag list, only the newest is checked.
  const tagged = new Set((tags || []).map((t) => t.replace(/^v/, "")));
  for (const v of released.filter((v, i) => i === 0 || tagged.has(v))) {
    const e = v.replace(/[.+-]/g, "\\$&");
    const ref = new RegExp(`^\\[${e}\\]:\\s+https://\\S+/(?:releases/tag/v${e}|compare/\\S+\\.\\.\\.v${e})\\s*$`, "m");
    if (!ref.test(changelog)) problems.push(`[${v}] has no reference link to its tag or compare view`);
  }
  if (!/^\[Unreleased\]:\s+https:\/\/\S+\s*$/m.test(changelog)) problems.push("[Unreleased] has no reference link");

  if (tags) {
    const known = new Set(released);
    for (const t of tags) {
      const m = t.match(/^v(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/);
      if (m && !known.has(m[1])) problems.push(`the tag ${t} has no section in the changelog`);
    }
  }
  return problems;
}

export function remoteTags(root) {
  try {
    const out = execFileSync("git", ["ls-remote", "--tags", "origin"], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    return out
      .split("\n")
      .map((l) => l.split("refs/tags/")[1])
      .filter((t) => t && !t.endsWith("^{}"));
  } catch {
    return null;
  }
}

// 3. What a Worker serving "." would publish.
export function stripJsonc(text) {
  let out = "";
  for (let i = 0, str = false; i < text.length; i++) {
    const c = text[i];
    if (str) {
      out += c;
      if (c === "\\") out += text[++i] ?? "";
      else if (c === '"') str = false;
    } else if (c === '"') {
      str = true;
      out += c;
    } else if (c === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i++;
      out += "\n";
    } else if (c === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i++;
    } else if (c === "," && /^\s*[}\]]/.test(text.slice(i + 1).replace(/^(\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*/, (m) => m.replace(/[^\s]/g, " ")))) {
      // a trailing comma, outside any string: dropped
    } else out += c;
  }
  return out;
}

export function checkServed(root) {
  const cfg = ["wrangler.jsonc", "wrangler.json"].map((f) => join(root, f)).find(existsSync);
  if (!cfg) return existsSync(join(root, "wrangler.toml")) ? ["wrangler.toml is not checked – what it serves is unknown to the fleet check (use wrangler.jsonc)"] : [];
  let wrangler;
  try {
    wrangler = JSON.parse(stripJsonc(readFileSync(cfg, "utf8")));
  } catch {
    return ["wrangler.jsonc could not be parsed"];
  }
  const dir = wrangler.assets?.directory?.replace(/\/+$/, "");
  if (dir !== "." && dir !== "./" && dir !== "") return [];
  const ignore = existsSync(join(root, ".assetsignore"))
    ? readFileSync(join(root, ".assetsignore"), "utf8").split("\n").map((l) => l.trim().replace(/\/\*\*?$/, "").replace(/^\/|\/$/g, ""))
    : [];
  return [".shared", "AGENTS.md", "CLAUDE.md"]
    .filter((f) => existsSync(join(root, f)) && !ignore.includes(f))
    .map((f) => `${f} would be served from ${wrangler.name || "the Worker"} – add it to .assetsignore`);
}

export function run({ root = ".", changelog = true, tags = true, vendored = true } = {}) {
  const problems = [...(vendored ? checkVendored(root) : []), ...checkServed(root)];
  if (changelog) {
    const file = join(root, "CHANGELOG.md");
    if (!existsSync(file)) problems.push("CHANGELOG.md is missing (rules/versioning.md)");
    else {
      const pkg = existsSync(join(root, "package.json")) ? JSON.parse(readFileSync(join(root, "package.json"), "utf8")) : {};
      const known = tags ? remoteTags(root) : null;
      // Locally a missing remote just skips the tag check; in CI it must not pass silently.
      if (tags && !known && process.env.CI) problems.push("the remote's tags could not be listed, so tag drift was not checked");
      problems.push(...checkChangelog(readFileSync(file, "utf8"), pkg.version, known));
    }
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const problems = run({
    root: at >= 0 ? args[at + 1] : ".",
    changelog: !args.includes("--no-changelog"),
    tags: !args.includes("--no-tags"),
    vendored: !args.includes("--no-vendored"),
  });
  if (problems.length) {
    for (const p of problems) console.error(`✗ ${p}`);
    process.exit(1);
  }
  console.log("✓ fleet checks pass");
}
