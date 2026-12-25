import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import task from "./roster.json" with { type: "json" };
const client = new Client({ name: "matchday-editor", version: "1.0.0" });
try {
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: ["src/mcp.mjs"],
    }),
  );
  const result = await client.callTool({
    name: "fjell_choose",
    arguments: task,
  });
  if (result.isError || !result.structuredContent) throw new Error("No plan");
  const { outcome, components, topics } = result.structuredContent;
  console.log(
    outcome,
    components.map((c) => c.evidence.package),
  );
  // Look up the check in the component's own language, even for a mixed stack.
  for (const step of components) {
    const r = await client.callTool(step.recipe);
    if (r.isError || !r.structuredContent?.available)
      throw new Error("No reference check");
    const { source, scope, expected } = r.structuredContent;
    console.log(source, expected, scope);
  }
  const follow = await client.callTool({
    name: "fjell_read",
    arguments: { topic: topics[0] },
  });
  if (follow.isError || !follow.structuredContent)
    throw new Error("No reading path");
  const { question, probe, reading } = follow.structuredContent;
  console.log(question, probe, reading[0].url);
} finally {
  await client.close();
}
