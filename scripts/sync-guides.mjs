/**
 * Import only the fields needed by a selector. Read a reviewed revision from
 * Git, without checking it out, executing project code or resolving Git URLs.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const [root, commit] = process.argv.slice(2);
if (!root || process.argv.length !== 4 || !/^[0-9a-f]{40}$/.test(commit))
  throw new Error("Pass an agent-guides checkout and the reviewed commit.");
const file = new URL("../catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(file, "utf8"));
function read(path) {
  return execFileSync(
    "git",
    ["--no-lazy-fetch", "-C", root, "cat-file", "blob", commit + ":" + path],
    { maxBuffer: 2_000_000 },
  );
}
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const bytes = read("index.json");
const index = JSON.parse(bytes);
assert.equal(index.format, "fjell.agent-index/1");
const byID = new Map(index.components.map((row) => [row.id, row]));
assert.equal(byID.size, index.components.length);
catalog.guideIndex = {
  repository: "https://github.com/fjellgrunn/agent-guides",
  commit,
  sha256: sha(bytes),
};

let count = 0;
for (const [role, row] of Object.entries(catalog.roles)) {
  for (const [language, pkg] of Object.entries(row.implementations)) {
    const id = pkg.repository.split("/").at(-1);
    assert.match(id, /^[a-z0-9-]+$/);
    const current = byID.get(id);
    assert.equal(current?.origin, pkg.repository);
    const archived = current.version !== pkg.version;
    const prior = archived
      ? current.earlier?.find((item) => item.version === pkg.version)
      : null;
    if (archived) {
      assert.ok(prior, id + " missing exact version");
      assert.match(pkg.version, /^[0-9]+\.[0-9]+\.[0-9]+$/);
      if (prior.reference && current.channel !== "npm")
        assert.ok(prior.checkout?.revision, id + " missing earlier checkout");
    }
    const ref = archived ? { ...current, ...prior } : current;
    assert.equal(ref.role, role);
    assert.equal(ref.language, language);
    assert.equal(ref.name, pkg.package);
    assert.equal(ref.channel, pkg.distribution);
    assert.equal(ref.version, pkg.version, id + " guide version");
    if (ref.channel === "npm")
      assert.equal(ref.integrity, pkg.integrity, id + " npm integrity");
    else assert.equal(ref.reference, pkg.commit, id + " revision");
    const path = archived
      ? "earlier/" + id + "/" + pkg.version + "/FJELL_AGENT.json"
      : "guides/" + id + "/FJELL_AGENT.json";
    assert.equal(ref.contract, path);
    const buffer = read(path);
    const digest = sha(buffer);
    assert.equal(digest, ref.hashes["FJELL_AGENT.json"]);
    const d = JSON.parse(buffer);
    assert.equal(d.format, "fjell.agent/1");
    assert.equal(d.id, id);
    assert.equal(d.role, role);
    assert.equal(d.language, language);
    assert.equal(d.distribution.version, pkg.version);
    assert.equal(d.distribution.name, pkg.package);
    assert.equal(d.distribution.entry, ref.entry);
    assert.equal(d.evidence.repository, pkg.repository);
    assert.equal(d.evidence.revision, ref.reference);
    assert.equal(d.permissions.instructions, "advisory");
    assert.equal(d.permissions.externalWrites, false);
    assert.equal(d.permissions.productionData, false);
    const revision =
      ref.channel === "npm"
        ? pkg.tagSource.split("/").at(-1)
        : ref.checkout.revision;
    assert.match(revision, /^[0-9a-f]{40}$/);
    const sourceHash = !archived && ref.sourceHashes?.["FJELL_AGENT.json"];
    if (sourceHash) assert.match(sourceHash, /^[0-9a-f]{64}$/);
    pkg.guide = {
      source: pkg.repository + "/tree/" + revision,
      id,
      entry: ref.entry,
      contract:
        "https://raw.githubusercontent.com/fjellgrunn/agent-guides/" +
        commit +
        "/" +
        path,
      sha256: digest,
      ...(sourceHash && sourceHash !== digest ? { sourceSha256: sourceHash } : {}),
      surface: d.integration.surface,
      counterexample: d.exercise.reject,
    };
    count++;
  }
}
assert.equal(count, 79);
writeFileSync(file, JSON.stringify(catalog, null, 2) + "\n");
console.log(count, "verified component guides");
