import { test } from "node:test";
import assert from "node:assert/strict";
import { plan, explain } from "../src/index.mjs";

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
    "5.0.2",
  );
  assert.equal(
    explain("lib-fs", "typescript").evidence.runtimePins.lib,
    "5.0.3",
  );
});
test("a frontend cache and file store require different Core versions when installed together", () => {
  const p = plan({ ...filesystem, goals: ["cache", "create"] });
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
test("one older dependency warrants a check without implying multiple copies", () => {
  const p = plan({ language: "typescript", goals: ["point"], database: "gcs" });
  assert.deepEqual(
    p.npmReview.find((x) => x.package === "@fjell/lib").versions,
    [{ version: "5.0.0", via: ["lib-gcs"] }],
  );
  assert.ok(p.limits.some((s) => s.includes("earlier")));
  assert.ok(!p.limits.some((s) => s.includes("multiple exact versions")));
  const mixed = plan({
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
