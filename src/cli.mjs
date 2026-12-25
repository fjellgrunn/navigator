#!/usr/bin/env node
import {
  plan,
  explain,
  recipe,
  selectionSchema,
  catalog,
  topics,
  reading,
} from "./index.mjs";
const help = `Fjell Navigator
  node src/cli.mjs plan < request.json
  node src/cli.mjs explain lib-redis rust
  node src/cli.mjs recipe lib-redis rust
  node src/cli.mjs topics\n  node src/cli.mjs read identity\n  node src/cli.mjs schema
  node src/cli.mjs roles`;
async function perform(args) {
  const [command, role, language] = args;
  if (command === "topics" && args.length === 1) return topics;
  if (command === "read" && args.length === 2) return reading(role);
  if (command === "roles" && args.length === 1)
    return Object.entries(catalog.roles).map(([role, r]) => ({
      role,
      title: r.title,
      languages: Object.keys(r.implementations),
    }));
  if (command === "schema" && args.length === 1) return selectionSchema;
  if (command === "recipe" && args.length === 3) return recipe(role, language);
  if (command === "explain" && args.length === 3)
    return explain(role, language);
  if (command !== "plan" || args.length !== 1) throw new Error();
  let size = 0;
  const chunks = [];
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 4096) throw new Error();
    chunks.push(chunk);
  }
  const text = new TextDecoder("utf-8", { fatal: true }).decode(
    Buffer.concat(chunks),
  );
  return plan(JSON.parse(text));
}
const args = process.argv.slice(2);
if (args.length === 1 && args[0] === "--help") console.log(help);
else {
  try {
    console.log(JSON.stringify(await perform(args), null, 2));
  } catch {
    console.error(
      "Invalid request. Use a listed command. Plan takes one JSON object of at most 4096 bytes.\n" +
        help,
    );
    process.exitCode = 2;
  }
}
