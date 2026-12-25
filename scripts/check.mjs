import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  catalog,
  languages,
  explain,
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
    const item = card.evidence;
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
for (const item of Object.values(catalog.resources)) proof(item);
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
