import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import {
  plan,
  explain,
  recipe,
  catalog,
  languages,
  selectionSchema,
  reading,
  topics,
} from "../src/index.mjs";
const task = { language: "rust", goals: ["guard", "expiry"] };
function cli(args, input = "") {
  return spawnSync(process.execPath, ["src/cli.mjs", ...args], {
    input,
    encoding: "utf8",
  });
}
test("CLI reads one bounded object and prints only structured answers on success", () => {
  assert.deepEqual(
    JSON.parse(cli(["plan"], JSON.stringify(task)).stdout),
    plan(task),
  );
  assert.deepEqual(
    JSON.parse(cli(["explain", "lib-redis", "rust"]).stdout),
    explain("lib-redis", "rust"),
  );
  assert.equal(JSON.parse(cli(["roles"]).stdout).length, 29);
  assert.deepEqual(JSON.parse(cli(["schema"]).stdout), selectionSchema);
  assert.match(cli(["--help"]).stdout, /Navigator/);
});
test("a topic has the same bounded reading path offline as in the books", () => {
  assert.deepEqual(JSON.parse(cli(["topics"]).stdout), topics);
  assert.equal(Object.keys(topics).length, 20);
  for (const [topic, question] of Object.entries(topics)) {
    const guide = reading(topic);
    assert.equal(guide.question, question);
    assert.deepEqual(JSON.parse(cli(["read", topic]).stdout), guide);
    assert.equal(guide.edition, 3);
    assert.equal(
      guide.source,
      "https://github.com/fjellgrunn/books/tree/v0.3.0",
    );
    assert.ok(guide.reading.length >= 2 && guide.reading.length <= 5);
    for (const chapter of guide.reading) {
      assert.ok(
        chapter.url.endsWith(
          chapter.number ? "#task-" + chapter.number : "#introduction",
        ),
      );
    }
    assert.equal(guide.author, "Timothy O'Brien");
    assert.equal(guide.publisher, "Discursive");
    assert.ok(guide.probe.length > 50);
  }
  assert.deepEqual(
    reading("relay").reading.map((c) => c.id),
    [1, 2, 3, 4].map((n) => "quickstart/" + n),
  );
  assert.match(
    reading("relay").reading[1].excerpts[0].url,
    /examples\/node\/first\.ts#L/,
  );
  assert.match(reading("adoption").probe, /stop before adding dependencies/);
  const introduction = reading("agents").reading[0];
  assert.equal(introduction.part, "Introduction");
  assert.equal(introduction.page, 4);
  assert.equal(introduction.id, "quickstart/0");
  assert.equal(reading("agents").reading.length, 5);
  assert.equal(reading("batch").reading.at(-1).page, 49);
  assert.throws(() => reading("__proto__"), TypeError);
  assert.throws(() => reading(["relay"]), TypeError);
  assert.throws(() => reading(null), TypeError);
});
test("more than one selection is joined in English, independently of the locale", () => {
  assert.equal(
    plan({
      language: "python",
      goals: ["children", "guard", "shared"],
      frontend: "streamlit",
    }).summary,
    "Start with Streamlit panels and MongoDB. Test each boundary independently.",
  );
});
test("malformed input or surplus arguments do not echo user data", () => {
  for (const [args, input] of [
    [["plan"], "secret"],
    [["plan"], " ".repeat(4097) + JSON.stringify(task)],
    [["plan"], Buffer.from([0x80])],
    [["plan", "secret"], JSON.stringify(task)],
    [["explain", "unknown", "rust"], ""],
    [["topics", "secret"], ""],
    [["read"], ""],
    [["read", "toString"], ""],
    [["read", "relay", "secret"], ""],
  ]) {
    const { status, stderr, stdout } = cli(args, input);
    assert.equal(status, 2);
    assert.equal(stdout, "");
    assert.doesNotMatch(stderr, /secret/);
  }
});
test("official MCP client, CLI and library agree over a real stdio connection", async () => {
  const client = new Client({ name: "example", version: "1" });
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["src/mcp.mjs"],
      }),
    );
    const { tools } = await client.listTools();
    assert.deepEqual(
      tools.map((t) => t.name),
      ["fjell_choose", "fjell_explain", "fjell_read", "fjell_recipe"],
    );
    assert.ok(
      tools.every(
        (t) => t.annotations.readOnlyHint && !t.annotations.openWorldHint,
      ),
    );
    assert.deepEqual(
      tools.find((t) => t.name === "fjell_read").inputSchema.properties.topic
        .enum,
      Object.keys(topics),
    );
    for (const [name, args, expected] of [
      ...Object.keys(catalog.roles).flatMap((role) =>
        Object.keys(languages).map((language) => [
          "fjell_recipe",
          { role, language },
          recipe(role, language),
        ]),
      ),
      ...Object.keys(topics).map((topic) => [
        "fjell_read",
        { topic },
        reading(topic),
      ]),
      ["fjell_choose", task, plan(task)],
      [
        "fjell_choose",
        { language: "python", goals: ["simple"] },
        plan({ language: "python", goals: ["simple"] }),
      ],
      [
        "fjell_explain",
        { role: "lib-redis", language: "rust" },
        explain("lib-redis", "rust"),
      ],
      [
        "fjell_explain",
        { role: "providers", language: "python" },
        explain("providers", "python"),
      ],
    ]) {
      const r = await client.callTool({ name, arguments: args });
      assert.ok(!r.isError);
      assert.deepEqual(r.structuredContent, expected);
      assert.deepEqual(JSON.parse(r.content[0].text), expected);
    }
    for (const [name, args] of [
      ["fjell_choose", { ...task, host: "hidden" }],
      [
        "fjell_explain",
        { language: "rust", role: "lib-redis", path: "hidden" },
      ],
      ["fjell_explain", {}],
      ["fjell_recipe", {}],
      ["fjell_recipe", { role: "__proto__", language: "python" }],
      ["fjell_recipe", { role: "cache", language: "rust", path: "hidden" }],
      ["fjell_recipe", { role: "cache", language: ["python"] }],
      ["fjell_read", {}],
      ["fjell_read", { topic: "constructor" }],
      ["fjell_read", { topic: "hidden" }],
      ["fjell_read", { topic: "api", record: "hidden" }],
      ["fjell_read", { topic: ["api"] }],
      ["unlisted", { key: "hidden" }],
    ]) {
      const result = await client.callTool({ name, arguments: args });
      assert.ok(result.isError);
      assert.doesNotMatch(JSON.stringify(result), /hidden/);
    }
  } finally {
    await client.close();
  }
});
