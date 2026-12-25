/**
 * Maintainer verification from local Git checkouts, no installs, external
 * services, or tests. Requires all listed revisions in local object stores.
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { catalog, recipe } from "../src/index.mjs";

const root = process.argv[2];
if (!root || process.argv.length !== 3)
  throw new Error(
    "Supply one directory of local repositories, named as on GitHub.",
  );
function at(repository, sha, file) {
  assert.match(repository, /^https:\/\/github.com\/fjellgrunn\/[a-z0-9-]+$/);
  assert.match(sha, /^[0-9a-f]{40}$/);
  assert.match(file, /^(?:(?:guide|agent|examples|tests?)\/)?[a-zA-Z0-9_.-]+\.\w+$/);
  return execFileSync(
    "git",
    [
      "--no-lazy-fetch",
      "-C",
      join(root, repository.split("/").at(-1)),
      "cat-file",
      "blob",
      sha + ":" + file,
    ],
    { maxBuffer: 2_000_000 },
  );
}
const lab = catalog.resources["example-node"];
const examples = JSON.parse(
  at(lab.repository, lab.commit, "recipes.json"),
).cases;
const lock = JSON.parse(
  at(lab.repository, lab.commit, "package-lock.json"),
).packages;
let count = 0;
for (const [role, row] of Object.entries(catalog.roles)) {
  for (const language of Object.keys(row.implementations)) {
    const check = recipe(role, language);
    const { repository, commit } = check.checkout;
    const bytes = at(repository, commit, check.path);
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      check.sha256,
      check.source,
    );
    const { guide, repository: project } = check.evidence;
    const guideRevision = guide.source.split("/").at(-1);
    assert.equal(guide.source, project + "/tree/" + guideRevision);
    const contract = at(project, guideRevision, "FJELL_AGENT.json");
    assert.equal(
      createHash("sha256").update(contract).digest("hex"),
      guide.sha256,
      guide.id,
    );
    assert.equal(JSON.parse(contract).id, guide.id);
    if (check.kind === "consumer") {
      const {
        package: name,
        version,
        integrity,
        tagSource,
        playbook,
        repository: pkg,
      } = check.evidence;
      assert.equal(lock["node_modules/" + name].version, version);
      assert.equal(lock["node_modules/" + name].integrity, integrity);
      assert.equal(examples[role].sha256, check.sha256);
      assert.equal(examples[role].expected, check.expected);
      assert.equal(examples[role].tagSource, tagSource);
      assert.equal(guide.source, tagSource);
      assert.equal(check.evidence.agent, pkg + "/blob/" + guideRevision + "/AGENTS.md");
      const files = Object.entries(examples[role].agentFiles);
      assert.equal(files.length, 6);
      for (const [file, hash] of files) {
        const data = at(pkg, guideRevision, file);
        assert.equal(createHash("sha256").update(data).digest("hex"), hash);
      }
      const manifest = JSON.parse(
        at(pkg, tagSource.split("/").at(-1), "package.json"),
      );
      assert.equal(manifest.name, name);
      assert.equal(manifest.version, version);
      const revision = playbook.split("/blob/")[1].split("/")[0];
      const listing = at(pkg, revision, "guide/usage.md").toString("utf8");
      assert.ok(
        listing.includes("\n" + bytes.toString("utf8") + "~~~\n"),
        role,
      );
      assert.ok(at(pkg, revision, "guide/playbooks.md").length > 0);
    } else {
      const first = bytes.toString("utf8").split("\n")[check.line - 1];
      assert.ok(first.includes(check.case), check.source);
    }
    count++;
  }
}
assert.equal(count, 79);
console.log(
  "Verified",
  count,
  "checks against pinned source bytes, including",
  Object.keys(examples).length,
  "npm examples and listings.",
);
