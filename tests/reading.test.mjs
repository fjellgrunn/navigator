import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  explain,
  plan,
  reading,
  topics,
  goals,
} from "../src/index.mjs";
test("use the operation that can fail to choose reading, independently of input order", () => {
  const pick = (goals, frontend = "none") =>
    plan({ language: "python", goals, frontend }).topics;
  assert.deepEqual(pick(["identity", "transfer", "answers"]), [
    "migration",
    "identity",
  ]);
  assert.deepEqual(pick(["guard", "shared", "children"], "streamlit"), [
    "concurrency",
    "relay",
    "frontend",
  ]);
  assert.deepEqual(pick(["children", "shared", "guard"], "streamlit"), [
    "concurrency",
    "relay",
    "frontend",
  ]);
  assert.deepEqual(pick(["totals", "history"]), ["report"]);
  assert.deepEqual(pick(["simple"]), ["adoption"]);
  assert.deepEqual(pick(["create", "atomic"]), ["adoption"]);
  for (const goal of Object.keys(goals)) {
    const selected = pick([goal]);
    assert.ok(selected.length > 0 && selected.length <= 3);
    assert.equal(new Set(selected).size, selected.length);
    for (const topic of selected) assert.ok(Object.hasOwn(topics, topic));
  }
});
test("each implementation points to a specific useful question and a negative probe", () => {
  for (const [role, r] of Object.entries(catalog.roles))
    for (const lang of Object.keys(r.implementations)) {
      const { topic } = explain(role, lang);
      assert.equal(reading(topic).question, topics[topic]);
      assert.equal(reading(topic).topic, topic);
    }
  assert.equal(explain("lib-duckdb", "rust").topic, "report");
  assert.equal(explain("streamlit", "python").topic, "frontend");
  assert.equal(explain("vue", "python").topic, undefined);
});
