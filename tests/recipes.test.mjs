import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import * as navigator from "../src/index.mjs";
import { describe } from "../src/engine.mjs";

const { plan, catalog, recipe, explain, languages } = navigator;

test("a registry-only request can consult a lab without adopting it", () => {
  const picked = plan({
    language: "typescript",
    goals: ["identity"],
    policy: "registry-only",
  });
  assert.equal(picked.outcome, "use");
  assert.ok(picked.resources.some((r) => r.role === "example-node"));
  assert.ok(picked.components.every((r) => r.evidence.distribution === "npm"));
  const evidence = recipe("core", "typescript");
  assert.equal(evidence.available, true);
  assert.equal(evidence.kind, "consumer");
  assert.equal(evidence.evidence.package, "@fjell/core");
  assert.match(evidence.evidence.tagSource, /core\/tree\/[0-9a-f]{40}$/);
  assert.match(evidence.checkout.repository, /\/example-node$/);
  assert.notEqual(
    evidence.checkout.commit,
    evidence.evidence.tagSource.slice(-40),
  );
  assert.match(evidence.expected, /normalization/i);
  assert.match(evidence.scope, /storage/);
  assert.deepEqual(evidence.steps.at(-1), [
    "node",
    "scripts/run.mjs",
    "--json",
    "core",
  ]);
  assert.equal(evidence.passed, 1);
  assert.deepEqual(evidence.runtimes, ["v22.24.0", "v24.24.0"]);
  assert.match(
    evidence.evidence.playbook,
    /\/core\/blob\/[0-9a-f]{40}\/guide\/playbooks.md$/,
  );
});

test("choose gives a recipe reference in the implementation language, even for cross-stack clients", () => {
  const p = plan({
    language: "rust",
    goals: ["point"],
    database: "mongodb",
    frontend: "vue",
  });
  assert.equal(p.outcome, "use");
  assert.equal(p.components.length, 2);
  for (const item of p.components) {
    const language = item.role === "vue" ? "typescript" : "rust";
    assert.deepEqual(item.recipe, {
      name: "fjell_recipe",
      arguments: { role: item.role, language },
    });
    const result = recipe(item.role, language);
    assert.equal(result.kind, "repository");
    assert.equal(result.evidence.repository, item.evidence.repository);
    assert.equal(result.checkout.commit, item.evidence.commit);
    assert.equal(result.why, item.why);
    assert.equal(result.skip, item.skip);
    if (item.role === "vue")
      assert.doesNotMatch(result.scope, /FJELL_MONGO_URL/);
    else assert.match(result.scope, /FJELL_MONGO_URL/);
  }
  assert.ok(!p.resources.some((r) => r.role === "example-node"));
});

test("a source recipe exposes a pinned test and a separate application check", () => {
  const query = recipe("lib-sequelize", "rust");
  assert.match(query.checkout.repository, /rust-lib-sql$/);
  assert.equal(query.path, "tests/contract.rs");
  assert.match(query.scope, /SQLite/);
  assert.deepEqual(query.steps[0], [
    "cargo",
    "test",
    "--locked",
    "--features",
    "sqlite",
    "--test",
    "contract",
    "independent_connections_and_conflicting_revisions",
    "--",
    "--exact",
  ]);
  assert.ok(query.source.endsWith("/tests/contract.rs#L" + query.line));
  assert.match(query.expected, /two sqlite connections/i);
  assert.notEqual(query.proposed, query.expected);
  const py = recipe("lib-redis", "python");
  assert.match(py.scope, /FJELL_REDIS_URL/);
  assert.ok(py.steps.at(-1).includes("tests/test_store.py::test_races"));
  assert.match(py.setup, /virtual environment/);
  assert.equal(py.steps.at(-1)[0], "python");
  assert.match(recipe("lib-duckdb", "rust").scope, /DuckDB 2\.0\.1/);
});

test("every pairing leads to an existing case or to the supported alternatives", () => {
  const counts = { consumer: 0, repository: 0, missing: 0 };
  for (const [role, row] of Object.entries(catalog.roles)) {
    for (const language of Object.keys(languages)) {
      const decision = explain(role, language);
      const evidence = recipe(role, language);
      if (!Object.hasOwn(row.implementations, language)) {
        counts.missing++;
        assert.deepEqual(evidence, {
          available: false,
          role,
          language,
          alternatives: Object.keys(row.implementations),
        });
        assert.equal(decision.recipe, undefined);
        continue;
      }
      counts[evidence.kind]++;
      assert.equal(evidence.format, "fjell.recipe/1");
      assert.equal(evidence.available, true);
      assert.equal(evidence.status, "reference-only");
      assert.equal(evidence.evidence.version, decision.evidence.version);
      assert.ok(evidence.skip.length > 28);
      assert.equal(evidence.proposed, row.probe);
      assert.match(evidence.sha256, /^[0-9a-f]{64}$/);
      assert.ok(evidence.passed >= 1);
      assert.ok(
        evidence.runtimes.length > 0 && !evidence.runtimes.includes("pending"),
      );
      assert.ok(
        evidence.steps.every(
          (argv) =>
            Array.isArray(argv) &&
            argv.every((x) => typeof x === "string" && x),
        ),
      );
      assert.ok(
        evidence.source.includes("/blob/" + evidence.checkout.commit + "/"),
      );
      assert.match(evidence.checkout.commit, /^[0-9a-f]{40}$/);
      assert.ok(Object.isFrozen(evidence.steps));
      assert.equal(evidence.reading.arguments.topic, row.topic);
    }
  }
  assert.deepEqual(counts, { consumer: 16, repository: 63, missing: 8 });
});

test("lookup rejects non-codes, lost evidence and extra CLI arguments", async () => {
  for (const invalid of [
    "",
    null,
    "__proto__",
    ["cache"],
    "constructor",
    {},
    undefined,
  ]) {
    assert.throws(() => recipe(invalid, "typescript"), TypeError);
    assert.throws(() => recipe("cache", invalid), TypeError);
  }
  const { lookupRecipe } = await import("../src/engine.mjs");
  const stale = structuredClone(catalog);
  delete stale.recipes.cache.typescript;
  assert.throws(() => lookupRecipe(stale, "cache", "typescript"), /Missing/);
  assert.equal(describe(stale, "cache", "typescript").available, true);
  const cli = (args) =>
    spawnSync(process.execPath, ["src/cli.mjs", "recipe", ...args], {
      encoding: "utf8",
    });
  for (const pair of [
    ["cache", "typescript"],
    ["vue", "python"],
    ["lib-fs", "rust"],
    ["cache", "python"],
  ]) {
    const p = cli(pair);
    assert.equal(p.status, 0);
    assert.deepEqual(JSON.parse(p.stdout), recipe(...pair));
  }
  for (const args of [
    [],
    ["cache"],
    ["cache", "rust", "secret"],
    ["secret", "typescript"],
  ]) {
    const p = cli(args);
    assert.equal(p.status, 2);
    assert.equal(p.stdout, "");
    assert.doesNotMatch(p.stderr, /secret/);
  }
});

test("a recorded consumer result identifies the exact version that was run", () => {
  const check = recipe("lib-sequelize", "typescript");
  assert.equal(check.evidence.version, "5.3.0");
  assert.deepEqual(check.evidence.guide.surface, [
    "wrapSequelizeInstance",
    "createQueryObserver",
  ]);
  assert.equal(check.consumer.version, "5.2.1");
  assert.notEqual(check.consumer.tagSource, check.evidence.tagSource);
  assert.notEqual(check.consumer.integrity, check.evidence.integrity);
  const { sha256, sourceSha256 } = check.evidence.guide;
  assert.match(sourceSha256, /^[0-9a-f]{64}$/);
  assert.notEqual(sha256, sourceSha256);
  assert.equal(recipe("types", "typescript").consumer, undefined);
  assert.equal(recipe("lib-sequelize", "rust").consumer, undefined);
});
