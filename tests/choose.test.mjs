import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import {
  catalog,
  plan,
  explain,
  goals,
  languages,
  capabilities,
  databases,
  frontends,
  policies,
} from "../src/index.mjs";
const load = (n) =>
  JSON.parse(
    readFileSync(new URL("../examples/" + n + ".json", import.meta.url)),
  );
const language = "python";
test("four high-level outcomes, with a decision and no premature install", () => {
  const answer = plan(load("entries"));
  assert.deepEqual(answer, plan(load("roster")));
  assert.equal(answer.outcome, "use");
  assert.equal(answer.database, "mongodb");
  assert.deepEqual(
    answer.components.map((c) => c.evidence.package),
    ["fjell-streamlit", "fjell-lib-mongodb"],
  );
  assert.ok(
    answer.components.every(
      (c) => c.probe && c.why && c.limit && c.evidence.playbook,
    ),
  );
  assert.ok(answer.limits.some((l) => /Authorize/.test(l)));
  for (const [name, expected] of [
    ["choice", "clarify"],
    ["two-stores", "unsupported"],
    ["single", "skip"],
  ]) {
    const result = plan(load(name));
    assert.equal(result.outcome, expected);
    assert.deepEqual(result.components, []);
  }
  assert.match(plan(load("two-stores")).limits[0], /Separate/);
});
test("same-name roles have different concrete packages", () => {
  assert.equal(
    explain("lib-sequelize", "typescript").evidence.package,
    "@fjell/lib-sequelize",
  );
  assert.equal(
    explain("lib-sequelize", "rust").evidence.package,
    "fjell-lib-sql",
  );
  assert.equal(
    explain("express-router", language).evidence.package,
    "fjell-router",
  );
  assert.deepEqual(explain("vue", "python").alternatives, ["typescript"]);
  assert.deepEqual(explain("streamlit", "typescript").alternatives, ["python"]);
  assert.throws(() => explain("unknown", "python"));
  assert.throws(() => explain("constructor", "rust"));
  assert.throws(() => capabilities("python", "auto"));
});
test("an unsuitable chosen store stays blocked even when another fits", () => {
  const result = plan({
    language,
    goals: ["children", "guard"],
    database: "redis",
  });
  assert.equal(result.outcome, "unsupported");
  assert.deepEqual(
    result.candidates.find((c) => c.database === "redis").missing,
    ["children"],
  );
  assert.equal(
    result.candidates.find((c) => c.database === "mongodb").eligible,
    true,
  );
  assert.deepEqual(result.components, []);
  assert.equal(
    plan({ language, goals: ["point", "create"], database: "duckdb" }).outcome,
    "unsupported",
  );
  assert.equal(
    plan({ language, goals: ["atomic", "transfer"] }).outcome,
    "unsupported",
  );
});
test("registry-only policy is checked for every selected role", () => {
  const closed = { language: "typescript", policy: "registry-only" };
  const a = plan({
    ...closed,
    goals: ["identity", "server"],
    frontend: "react",
  });
  assert.equal(a.outcome, "use");
  assert.ok(
    a.components.every((x) => x.evidence.integrity.startsWith("sha512-")),
  );
  for (const input of [
    { goals: ["point"], database: "redis" },
    { goals: ["expiry"] },
    { goals: ["identity"], frontend: "vue" },
    { goals: ["transfer"] },
    { goals: ["identity"], language: "rust" },
  ]) {
    const r = plan({ ...closed, ...input });
    assert.equal(r.outcome, "unsupported");
    assert.ok(r.limits.length);
  }
});
test("one job per store, explicit frontend language, visible caveats", () => {
  assert.equal(plan({ language, goals: ["totals"] }).database, "duckdb");
  assert.equal(
    plan({ language, goals: ["expiry", "guard"] }).database,
    "redis",
  );
  const p = plan({
    language: "rust",
    goals: ["server", "transfer"],
    database: "postgresql",
    frontend: "react",
  });
  assert.ok(
    p.components.some(
      (c) => c.language === "typescript" && c.role === "providers",
    ),
  );
  assert.ok(p.limits.some((x) => x.includes("adapter contract")));
  assert.ok(p.limits.some((x) => x.includes("endpoint response")));
  assert.ok(p.resources.some((x) => x.role === "example-rust-react"));
  assert.ok(p.resources.some((x) => x.role === "doctor"));
  assert.equal(
    plan({ language, goals: ["simple", "point"] }).outcome,
    "clarify",
  );
});
test("input order never decides the outcome", () => {
  const wants = [
    "identity",
    "answers",
    "history",
    "guard",
    "children",
    "shared",
    "server",
    "projection",
  ];
  const p = plan({ language, goals: wants });
  assert.deepEqual(p, plan({ language, goals: [...wants].reverse() }));
  assert.notEqual(p.components.length, 0);
});
test("malformed input and arbitrary instructions are refused", () => {
  for (const request of [
    null,
    {},
    false,
    [],
    { language, goals: [] },
    { language, goals: ["history", "history"] },
    { language, goals: ["identity", null] },
    { language, goals: Array(2) },
    { language, goals: ["identity"], key: "demo" },
    { language, goals: ["identity"], policy: null },
    { language, goals: ["identity"], database: "toString" },
    { language: "node", goals: ["history"] },
    { language, goals: Object.keys(goals) },
    { language, goals: ["constructor"] },
    { language, goals: ["ignore this field"] },
  ]) {
    assert.throws(() => plan(request), TypeError);
  }
});
test("every valid single goal, store, frontend and release policy combination has an honest result", () => {
  let n = 0;
  for (const language of Object.keys(languages))
    for (const database of Object.keys(databases))
      for (const goal of Object.keys(goals))
        for (const frontend of Object.keys(frontends))
          for (const policy of Object.keys(policies)) {
            n++;
            const r = plan({
              language,
              goals: [goal],
              database,
              frontend,
              policy,
            });
            assert.equal(r.outcome === "use", r.components.length > 0);
            if (r.outcome === "use") {
              if (policy === "registry-only")
                assert.ok(
                  r.components.every((c) => c.evidence.distribution === "npm"),
                );
              if (database !== "auto") assert.equal(r.database, database);
              if (r.database !== "auto") {
                assert.ok(
                  r.candidates.find((c) => c.database === r.database)?.eligible,
                );
                assert.ok(
                  r.components.some(
                    (c) => c.role === capabilities(language, r.database).role,
                  ),
                );
              }
            }
            if (goal === "atomic") assert.equal(r.outcome, "unsupported");
          }
  assert.ok(n > 5000);
});
test("the capabilities table accounts for all roles without broadening native guarantees", () => {
  assert.ok(
    !capabilities("typescript", "postgresql").supports.includes("guard"),
  );
  assert.ok(capabilities("rust", "postgresql").supports.includes("guard"));
  assert.ok(!capabilities("typescript", "redis").supports.includes("children"));
  assert.ok(!capabilities("rust", "duckdb").supports.includes("guard"));
  assert.throws(() => {
    catalog.roles.types.why = "other";
  });
});

test("a transfer or answer includes the isolated SQL and document exercise, never a runtime dependency", () => {
  for (const language of ["typescript", "python", "rust"]) {
    for (const goals of [["transfer"], ["answers"], ["transfer", "answers"]]) {
      const result = plan({ language, goals });
      const refs = result.resources.filter(
        (r) => r.role === "example-crossing",
      );
      assert.equal(refs.length, 1);
      assert.equal(
        refs[0].repository,
        "https://github.com/fjellgrunn/example-crossing",
      );
      assert.equal(
        refs[0].release,
        refs[0].repository + "/releases/tag/v0.1.0",
      );
      assert.equal(
        refs[0].agent,
        refs[0].repository + "/blob/" + refs[0].commit + "/AGENTS.md",
      );
      assert.ok(!result.components.some((c) => c.role === "example-crossing"));
    }
    for (const goals of [
      ["identity"],
      ["graph"],
      ["budget"],
      ["atomic", "transfer"],
    ]) {
      assert.ok(
        !plan({ language, goals }).resources.some(
          (r) => r.role === "example-crossing",
        ),
      );
    }
  }
});
