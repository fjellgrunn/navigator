import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  catalog,
  languages,
  explain,
  recipe,
  plan,
  selectionSchema,
} from "../src/index.mjs";
const ids = new Set();
const counts = { npm: 0, preview: 0, source: 0 };
const proof = (item) => {
  assert.match(
    item.repository,
    /^https:\/\/github\.com\/fjellgrunn\/[a-z0-9-]+$/,
  );
  const { repository, commit } = item;
  if (item.distribution === "npm") {
    assert.ok(
      item.release ===
        "https://www.npmjs.com/package/" + item.package + "/v/" + item.version,
    );
    if (item.package !== "@fjell/common-config") {
      for (const dep of item.dependencies)
        assert.ok(Object.hasOwn(item.runtimePins, dep));
      for (const [role, version] of Object.entries(item.runtimePins)) {
        assert.match(version, /^[0-9]+\.[0-9]+\.[0-9]+$/);
        assert.equal(
          catalog.roles[role].implementations.typescript.distribution,
          "npm",
        );
        assert.notEqual(item.package, "@fjell/" + role);
      }
    }
    assert.match(item.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
  } else {
    assert.match(commit, /^[0-9a-f]{40}$/);
    assert.equal(item.agent, repository + "/blob/" + commit + "/AGENTS.md");
    assert.equal(
      item.playbook,
      repository + "/blob/" + commit + "/docs/playbooks.md",
    );
    assert.ok(item.check.startsWith(repository + "/actions/runs/"));
    if (item.distribution === "source")
      assert.equal(item.release, repository + "/releases/tag/v" + item.version);
    if (item.example)
      assert.ok(
        item.example.startsWith(repository + "/blob/" + commit + "/examples/"),
      );
  }
};
for (const [role, { implementations }] of Object.entries(catalog.roles)) {
  for (const lang of Object.keys(languages)) {
    const card = explain(role, lang);
    assert.equal(card.available, !!implementations[lang]);
    if (!card.available) continue;
    assert.ok([card.why, card.limit, card.probe].every((s) => s.length > 36));
    const check = recipe(role, lang);
    assert.equal(check.status, "reference-only");
    assert.equal(check.available, true);
    assert.ok(
      check.case.length > 0 &&
        check.skip.length > 28 &&
        check.expected.length > 28,
    );
    assert.ok(Number.isSafeInteger(check.line) && check.line > 0);
    assert.ok(Number.isSafeInteger(check.passed) && check.passed > 0);
    assert.ok(check.runtimes.length > 0 && !check.runtimes.includes("pending"));
    assert.match(
      check.path,
      /^(?:test|tests|examples)\/[\w.-]+\.(?:mjs|mts|tsx|rs|py)$/,
    );
    assert.match(check.sha256, /^[0-9a-f]{64}$/);
    const item = card.evidence;
    assert.equal(item.guide.id, item.repository.split("/").at(-1));
    assert.equal(check.evidence.guide.contract, item.guide.contract);
    assert.ok(item.guide.source.startsWith(item.repository + "/tree/"));
    assert.match(item.guide.source.split("/").at(-1), /^[0-9a-f]{40}$/);
    assert.match(item.guide.sha256, /^[a-f0-9]{64}$/);
    if (item.distribution === "npm") {
      assert.equal(check.kind, "consumer");
      if (check.consumer) {
        assert.notEqual(check.consumer.version, item.version);
        assert.match(check.consumer.version, /^[0-9]+\.[0-9]+\.[0-9]+$/);
        assert.match(check.consumer.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
        assert.ok(check.consumer.tagSource.startsWith(item.repository + "/tree/"));
      }
      assert.equal(
        check.checkout.commit,
        catalog.resources["example-node"].commit,
      );
      assert.ok(item.tagSource.startsWith(item.repository + "/tree/"));
      for (const prop of ["agent", "playbook", "usage"])
        assert.ok(item[prop].startsWith(item.repository + "/blob/"));
      assert.deepEqual(check.steps, [
        ["npm", "ci"],
        ["npm", "run", "build"],
        ["node", "scripts/run.mjs", "--json", role],
      ]);
    } else {
      assert.equal(check.kind, "repository");
      assert.equal(check.checkout.commit, item.commit);
      assert.equal(check.checkout.repository, item.repository);
      assert.ok(
        check.steps
          .at(-1)
          .some(
            (a) =>
              a.includes(check.case) || a.startsWith("--test-name-pattern=^"),
          ),
      );
    }
    proof(item);
    for (const dep of item.dependencies)
      assert.ok(
        catalog.roles[dep]?.implementations[lang],
        role + " missing " + dep,
      );
    assert.ok(!ids.has(item.repository));
    ids.add(item.repository);
    counts[item.distribution]++;
  }
}
assert.deepEqual(Object.keys(catalog.recipes), Object.keys(catalog.roles));
for (const [role, row] of Object.entries(catalog.recipes))
  assert.deepEqual(
    Object.keys(row),
    Object.keys(catalog.roles[role].implementations),
  );
for (const item of Object.values(catalog.resources)) {
  proof(item);
  assert.ok(!ids.has(item.repository));
}
assert.equal(Object.keys(catalog.resources).length, 13);
for (const repo of [
  "books",
  "example-crossing",
  "example-matchday",
  "example-node",
]) {
  const entry = catalog.resources[repo];
  assert.equal(entry.repository, "https://github.com/fjellgrunn/" + repo);
  const tag =
    repo === "books" ? "v0.4.0" : repo === "example-node" ? "v0.2.0" : "v0.1.0";
  assert.equal(entry.release, entry.repository + "/releases/tag/" + tag);
}
const load = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url)));
assert.deepEqual(selectionSchema, load("../request.schema.json"));
const cases = load("../fixtures/tasks.json");
for (const c of cases) {
  const actual = plan(c.request);
  assert.equal(actual.outcome, c.outcome, c.task);
  assert.deepEqual(
    actual.components.map((x) => x.evidence.repository.split("/").pop()).sort(),
    c.repositories.slice().sort(),
    c.task,
  );
  if (c.database) assert.equal(actual.database, c.database, c.task);
}
console.log(
  ids.size,
  "implementations",
  counts,
  Object.keys(catalog.resources).length,
  "resources",
  cases.length,
  "decision cases",
);

const { edition, routes: readingRoutes, chapters, source } = catalog.library;
assert.equal(catalog.version, load("../package.json").version);
assert.equal(catalog.version, load("../docs/decision.json").version);
assert.equal(edition, 4);
assert.equal(source, "https://github.com/fjellgrunn/books/tree/v0.4.0");
const seen = new Set();
for (const [id, route] of Object.entries(readingRoutes)) {
  assert.match(id, /^[a-z]+$/);
  assert.ok(
    [route.why, route.question, route.probe].every((x) => x.trim().length > 15),
  );
  assert.equal(route.chapters.length, new Set(route.chapters).size);
  for (const key of route.chapters) {
    seen.add(key);
    const chapter = chapters[key];
    assert.equal(chapter.id, key);
    const [book, number] = key.split("/");
    assert.match(book, /^(overview|node|python|rust|quickstart)$/);
    assert.equal(String(chapter.number), number);
    assert.equal(
      chapter.url,
      catalog.guide +
        "library/html/" +
        book +
        ".html" +
        (number === "0" ? "#introduction" : "#task-" + number),
    );
    for (const code of chapter.excerpts) {
      assert.match(
        code.url,
        /^https:\/\/github\.com\/fjellgrunn\/books\/blob\/v0\.(?:1|3)\.0\/examples\/[a-z0-9/.\-_]+#L\d+-L\d+$/i,
      );
      assert.match(code.sha256, /^[a-f0-9]{64}$/);
    }
  }
}
assert.deepEqual(seen, new Set(Object.keys(chapters)));
console.log(
  Object.keys(readingRoutes).length,
  "reading paths",
  seen.size,
  "distinct chapters",
);
