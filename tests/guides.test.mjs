import { test } from "node:test";
import assert from "node:assert/strict";
import { catalog, explain, plan, recipe, languages } from "../src/index.mjs";

test("every recommendation names a local entry point and an immutable guide", () => {
  const { repository, commit, sha256 } = catalog.guideIndex;
  assert.equal(repository, "https://github.com/fjellgrunn/agent-guides");
  assert.match(commit, /^[a-f0-9]{40}$/);
  assert.match(sha256, /^[a-f0-9]{64}$/);
  const ids = new Set();
  for (const role of Object.keys(catalog.roles)) {
    for (const language of Object.keys(languages)) {
      const choice = explain(role, language);
      const check = recipe(role, language);
      if (!choice.available) {
        assert.equal(check.available, false);
        assert.equal(choice.evidence, undefined);
        assert.equal(check.evidence, undefined);
        continue;
      }
      const { guide, repository: origin } = choice.evidence;
      assert.deepEqual(check.evidence.guide, guide);
      assert.ok(Object.isFrozen(guide.surface));
      assert.equal(guide.id, origin.split("/").at(-1));
      const revision = guide.source.split("/").at(-1);
      assert.match(revision, /^[a-f0-9]{40}$/);
      assert.equal(guide.source, origin + "/tree/" + revision);
      if (choice.evidence.distribution === "npm") {
        assert.equal(guide.source, choice.evidence.tagSource);
      } else {
        assert.notEqual(revision, choice.evidence.commit);
      }
      assert.ok(!ids.has(guide.id));
      ids.add(guide.id);
      if (language === "python") {
        assert.match(guide.entry, /^[a-z0-9_]+\/guides\/AGENTS\.md$/);
      } else {
        assert.equal(guide.entry, "AGENTS.md");
      }
      const path = role === "sync" ? "/earlier/" + guide.id + "/0.1.0" : "/guides/" + guide.id;
      assert.equal(
        guide.contract,
        "https://raw.githubusercontent.com/fjellgrunn/agent-guides/" +
          commit + path + "/FJELL_AGENT.json",
      );
      if (role === "sync") assert.equal(choice.evidence.version, "0.1.0");
      assert.match(guide.sha256, /^[a-f0-9]{64}$/);
      assert.ok(
        guide.surface.length && guide.surface.every((name) => name.trim()),
      );
      assert.ok(guide.counterexample.length > 60);
    }
  }
  assert.equal(ids.size, 79);
});

test("the agent can ask for a negative case without reading a checkout", () => {
  const result = plan({
    language: "python",
    goals: ["children", "guard", "shared"],
    frontend: "streamlit",
  });
  assert.ok(result.components.length >= 2);
  for (const card of result.components) {
    assert.deepEqual(
      card.evidence.guide,
      explain(card.role, card.language).evidence.guide,
    );
  }
  const py = explain("core", "python").evidence.guide;
  const ts = explain("core", "typescript").evidence.guide;
  assert.notEqual(py.sha256, ts.sha256);
  assert.ok(py.surface.includes("copy_verified"));
  assert.ok(ts.surface.includes("isComKeyEqual"));
  assert.match(ts.counterexample, /different parent/);
  assert.equal(
    explain("lib-sequelize", "python").available,
    Boolean(catalog.roles["lib-sequelize"].implementations.python),
  );
});
