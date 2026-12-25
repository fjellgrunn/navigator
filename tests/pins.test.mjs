import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, catalog, explain } from "../src/index.mjs";

import { choose } from "../src/engine.mjs";
import previous from "../fixtures/previous-pins.json" with { type: "json" };

// Keep the split graph from the last catalog as a regression fixture. Only
// use it to exercise the version comparison. It is never returned by plan().
function earlier(request) {
  const snapshot = structuredClone(catalog);
  for (const [role, pins] of Object.entries(previous.packages))
    Object.assign(snapshot.roles[role].implementations.typescript, pins);
  return choose(snapshot, request);
}

const filesystem = {
  language: "typescript",
  goals: ["validation", "create"],
  database: "filesystem",
};
test("the aligned filesystem path includes validation through Core and needs no version warning", () => {
  const p = plan(filesystem);
  assert.equal(p.outcome, "use");
  assert.deepEqual(p.npmReview, []);
  assert.equal(
    explain("lib-fs", "typescript").evidence.runtimePins.validation,
    "5.0.3",
  );
  assert.equal(
    explain("lib-fs", "typescript").evidence.runtimePins.lib,
    "5.0.4",
  );
});
test("all published roots now agree, including the cache and file store", () => {
  assert.equal(previous.source, "0.3.1");
  assert.equal(Object.keys(previous.packages).length, 16);
  for (const role of Object.keys(previous.packages)) {
    const current = explain(role, "typescript").evidence;
    assert.notEqual(current.version, previous.packages[role].version);
    for (const [dependency, version] of Object.entries(
      current.runtimePins ?? {},
    ))
      assert.equal(
        explain(dependency, "typescript").evidence.version,
        version,
        role,
      );
  }
  for (const req of [
    { ...filesystem, goals: ["cache", "create"] },
    { language: "typescript", goals: ["point"], database: "gcs" },
    { language: "rust", goals: ["point"], database: "gcs", frontend: "react" },
  ]) {
    const result = plan(req);
    assert.equal(result.outcome, "use");
    assert.deepEqual(result.npmReview, []);
    assert.ok(earlier(req).npmReview.length > 0);
  }
});
test("previous pins — a frontend cache and file store require different Core versions when installed together", () => {
  const p = earlier({ ...filesystem, goals: ["cache", "create"] });
  assert.deepEqual(
    p.npmReview.find((x) => x.package === "@fjell/core"),
    {
      package: "@fjell/core",
      current: "5.0.2",
      versions: [
        { version: "5.0.1", via: ["cache"] },
        { version: "5.0.2", via: ["lib-fs"] },
      ],
    },
  );
  assert.equal(
    p.npmReview.some((x) => x.package === "@fjell/types"),
    false,
  );
  assert.ok(p.limits.some((s) => s.includes("multiple exact versions")));
  assert.ok(
    p.npmReview.every((r) => r.versions.some((x) => x.version !== r.current)),
  );
});
test("previous pins — one older dependency warrants a check without implying multiple copies", () => {
  const p = earlier({
    language: "typescript",
    goals: ["point"],
    database: "gcs",
  });
  assert.deepEqual(
    p.npmReview.find((x) => x.package === "@fjell/lib").versions,
    [{ version: "5.0.0", via: ["lib-gcs"] }],
  );
  assert.ok(p.limits.some((s) => s.includes("earlier")));
  assert.ok(!p.limits.some((s) => s.includes("multiple exact versions")));
  const mixed = earlier({
    language: "rust",
    goals: ["point"],
    database: "gcs",
    frontend: "react",
  });
  assert.ok(mixed.npmReview.length > 0);
  for (const pkg of mixed.npmReview)
    for (const x of pkg.versions) assert.deepEqual(x.via, ["providers"]);
});
test("no npm advice for skipped or unsupported work or other release channels", () => {
  for (const req of [
    { language: "typescript", goals: ["atomic"] },
    { language: "python", goals: ["simple"] },
    { language: "rust", goals: ["point"], database: "filesystem" },
    { language: "typescript", goals: ["point"], database: "mongodb" },
  ])
    assert.deepEqual(plan(req).npmReview, []);
});
