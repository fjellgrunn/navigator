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
  const { outcome, components } = result.structuredContent;
  console.log(
    outcome,
    components.map((c) => c.evidence.package),
  );
} finally {
  await client.close();
}
