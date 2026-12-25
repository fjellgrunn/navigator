#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import {
  catalog,
  plan,
  explain,
  recipe,
  languages,
  goals,
  selectionSchema,
  topics,
  reading,
} from "./index.mjs";

const annotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};
const roleAndLanguage = {
  type: "object",
  additionalProperties: false,
  required: ["role", "language"],
  properties: {
    role: { type: "string", enum: Object.keys(catalog.roles) },
    language: { type: "string", enum: Object.keys(languages) },
  },
};
const tools = [
  {
    name: "fjell_choose",
    description:
      "Decide if Fjell fits one application boundary. Returns use, clarify, skip or unsupported with reasons, limits, component guides and verification steps. Never installs or opens a database. Available goal codes: " +
      Object.entries(goals)
        .map(([k, v]) => k + " = " + v)
        .join(". "),
    inputSchema: selectionSchema,
    annotations,
  },
  {
    name: "fjell_explain",
    description:
      "Read the chosen role's benefits, limits, acceptance probe, public names, guide digest and release evidence in one language. Also reports unavailable implementations.",
    inputSchema: roleAndLanguage,
    annotations,
  },
  {
    name: "fjell_read",
    description:
      "Get a reading path for an engineering question. Returns relevant book chapters, code links, and a proposed test. Reads the local index only. " +
      Object.entries(topics)
        .map(([code, q]) => code + " = " + q)
        .join(" "),
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["topic"],
      properties: { topic: { type: "string", enum: Object.keys(topics) } },
    },
    annotations,
  },
  {
    name: "fjell_recipe",
    description:
      "Find a tested example or source test by role and language. Returns exact project and package revisions, guide and counterexample, prerequisites, argument lists, expected observation, limits and a separate application test to propose. Reference only. Does not execute commands or access any project.",
    inputSchema: roleAndLanguage,
    annotations,
  },
];
const server = new Server(
  { name: "fjell-navigator", version: catalog.version },
  { capabilities: { tools: {} } },
);
server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    let value;
    if (name === "fjell_choose") value = plan(args);
    else if (
      (name === "fjell_explain" || name === "fjell_recipe") &&
      args &&
      Object.keys(args).length === 2 &&
      Object.hasOwn(args, "role") &&
      Object.hasOwn(args, "language")
    )
      value =
        name === "fjell_recipe"
          ? recipe(args.role, args.language)
          : explain(args.role, args.language);
    else if (
      name === "fjell_read" &&
      args &&
      Object.keys(args).length === 1 &&
      Object.hasOwn(args, "topic")
    )
      value = reading(args.topic);
    else throw new Error();
    return {
      content: [{ type: "text", text: JSON.stringify(value) }],
      structuredContent: value,
    };
  } catch {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: "Use only the listed operation codes, languages, component roles and topics. Do not submit records.",
        },
      ],
    };
  }
});
try {
  await server.connect(new StdioServerTransport());
} catch {
  console.error("Unable to start Fjell Navigator over stdio.");
  process.exitCode = 1;
}
