/**
 * Pure decision function shared by the CLI, browser and MCP tool.
 * All names and explanations come from the bundled, reviewed catalog.
 */
export const languages = {
  typescript: "TypeScript",
  python: "Python",
  rust: "Rust",
};
export const policies = {
  "review-source": "Allow pinned source projects",
  "registry-only": "Published packages only",
};
export const goals = {
  simple: "Keep one local record in one place",
  operations: "Unify reader and store operations",
  logging: "Record operation outcomes",
  http: "Define the route and response contract",
  tooling: "Share TypeScript build configuration",
  interface: "Connect a particular front end",
  identity: "Distinguish the same local number under two owners",
  validation: "Check an incoming key or Item",
  projection: "Define a named public view across languages",
  envelope: "Encode a full Item with its storage address",
  transfer: "Move a closed set with a checked receipt",
  answers: "Prove a business answer after moving data",
  history: "Ask what was known on a particular date",
  offline: "Reconcile an offline edit",
  graph: "Follow a bounded selection of relationships",
  budget: "Bound reads before touching a store",
  rules: "Apply a domain rule to writes",
  routing: "Resolve readers by kind and parent path",
  server: "Serve authorized reads over HTTP",
  client: "Read over an authenticated transport",
  cache: "Reuse a scoped application read",
  point: "Read one record by its complete key",
  create: "Refuse a duplicate create",
  guard: "Reject stale edits with a conditional write",
  children: "Page direct children of one parent",
  expiry: "Expire a record by time to live",
  totals: "Aggregate a closed, immutable edition",
  shared: "Exchange stored Items between all three languages",
  atomic: "Commit atomically across independent databases",
};
export const databases = {
  auto: "Choose by required operations",
  mongodb: "MongoDB",
  redis: "Redis",
  duckdb: "DuckDB",
  postgresql: "PostgreSQL",
  sqlite: "SQLite",
  firestore: "Firestore",
  gcs: "Cloud Storage",
  filesystem: "Local files",
};
export const frontends = {
  none: "No UI",
  react: "React",
  vue: "Vue 3",
  streamlit: "Streamlit",
};
const stores = {
  mongodb: ["lib-mongodb", "point create guard children shared"],
  redis: ["lib-redis", "point create guard expiry shared"],
  duckdb: ["lib-duckdb", "point children totals shared"],
  postgresql: ["lib-sequelize", "point"],
  sqlite: ["lib-sequelize", "point"],
  firestore: ["lib-firestore", "point create"],
  gcs: ["lib-gcs", "point create"],
  filesystem: ["lib-fs", "point create"],
};
// This table deliberately describes demonstrated guarantees. An omitted
// feature is unverified here, even if the database engine can implement it.
const extraNative = {
  postgresql: "guard create children",
  sqlite: "guard create children",
  firestore: "guard",
  gcs: "guard",
  filesystem: "guard",
};
const storageGoals = new Set([
  "point",
  "create",
  "guard",
  "children",
  "expiry",
  "totals",
  "shared",
]);
const routes = {
  operations: "core",
  logging: "logging",
  http: "http-api",
  tooling: "common-config",
  identity: "types",
  validation: "validation",
  projection: "schema",
  envelope: "store-codec",
  transfer: "bridge",
  answers: "contracts",
  history: "time",
  offline: "sync",
  graph: "graph-api",
  budget: "graph-planner",
  rules: "lib",
  routing: "registry",
  server: "express-router",
  client: "client-api",
  cache: "cache",
};
const ui = {
  react: ["providers", "typescript"],
  vue: ["vue", "typescript"],
  streamlit: ["streamlit", "python"],
};
const fields = ["language", "goals", "database", "frontend", "policy"];
const enumOf = (o) => ({ type: "string", enum: Object.keys(o) });
export const selectionSchema = {
  type: "object",
  additionalProperties: false,
  required: ["language", "goals"],
  properties: {
    language: {
      ...enumOf(languages),
      description:
        "Language of the application service. A UI can use another language.",
    },
    goals: {
      type: "array",
      items: enumOf(goals),
      minItems: 1,
      maxItems: 8,
      uniqueItems: true,
      description:
        "Required jobs for one boundary, including storage guarantees.",
    },
    database: { ...enumOf(databases), default: "auto" },
    frontend: { ...enumOf(frontends), default: "none" },
    policy: { ...enumOf(policies), default: "review-source" },
  },
};
function object(x) {
  return (
    !!x &&
    typeof x === "object" &&
    !Array.isArray(x) &&
    [Object.prototype, null].includes(Object.getPrototypeOf(x))
  );
}
function member(table, k) {
  return typeof k === "string" && Object.hasOwn(table, k);
}
function valid(input) {
  return (
    object(input) &&
    Object.keys(input).every((k) => fields.includes(k)) &&
    Object.hasOwn(input, "language") &&
    member(languages, input.language) &&
    Object.hasOwn(input, "goals") &&
    Array.isArray(input.goals) &&
    input.goals.length > 0 &&
    input.goals.length <= 8 &&
    new Set(input.goals).size === input.goals.length &&
    Array.from(input.goals).every((k) => member(goals, k)) &&
    Object.entries({
      database: databases,
      frontend: frontends,
      policy: policies,
    }).every(([k, v]) => !Object.hasOwn(input, k) || member(v, input[k]))
  );
}
export function describe(catalog, role, language) {
  if (!member(catalog.roles, role) || !member(languages, language))
    throw new TypeError("Unknown component or language");
  const { title, why, limit, probe, implementations } = catalog.roles[role];
  if (!Object.hasOwn(implementations, language)) {
    return {
      available: false,
      role,
      language,
      alternatives: Object.keys(implementations),
    };
  }
  return {
    available: true,
    role,
    language,
    title,
    why,
    limit,
    probe,
    evidence: implementations[language],
  };
}

export function capabilities(language, store) {
  if (!member(languages, language) || !member(stores, store))
    throw new TypeError("Unknown language or store");
  const [role, common] = stores[store];
  const extra = language === "typescript" ? "" : (extraNative[store] ?? "");
  return { role, supports: (common + " " + extra).trim().split(" ") };
}

export function choose(catalog, input) {
  if (!valid(input))
    throw new TypeError(
      "Use one supported language, one to eight unique goals and only the documented choices.",
    );
  const {
    language,
    frontend = "none",
    database = "auto",
    policy = "review-source",
  } = input;
  const wants = Object.keys(goals).filter((k) => input.goals.includes(k));
  const base = {
    format: "fjell.plan/1",
    version: catalog.version,
    language,
    goals: wants,
    frontend,
    database,
    policy,
  };
  const result = (outcome, summary, more = {}) => ({
    ...base,
    outcome,
    summary,
    components: [],
    candidates: [],
    limits: [],
    resources: [],
    ...more,
  });
  if (wants.includes("atomic"))
    return result(
      "unsupported",
      "The catalog has no cross-database atomic commit. Keep one transaction owner or design and test explicit recovery steps.",
    );
  if (wants.includes("simple")) {
    if (wants.length !== 1 || database !== "auto" || frontend !== "none")
      return result(
        "clarify",
        "Does the record actually cross a boundary? Choose the specific operations or keep the single local record.",
      );
    return result(
      "skip",
      "Keep the existing local model. A single representation and owner give no demonstrated reason to introduce Fjell.",
    );
  }

  if (wants.includes("tooling") && language !== "typescript")
    return result(
      "unsupported",
      "The shared build configuration is specific to TypeScript.",
    );
  if (wants.includes("interface") && frontend === "none")
    return result(
      "clarify",
      "Which UI will consume the view? Choose React, Vue or Streamlit.",
    );
  const selected = [];
  const add = (role, lang = language) => {
    const item = describe(catalog, role, lang);
    if (!item.available) throw new Error("Incomplete local catalog");
    if (!selected.some((c) => c.role === role && c.language === lang))
      selected.push(item);
  };
  for (const need of wants) if (Object.hasOwn(routes, need)) add(routes[need]);
  if (frontend !== "none") add(...ui[frontend]);
  const publishedOnly = policy === "registry-only";
  const unavailable = selected.filter((x) => x.evidence.distribution !== "npm");
  if (publishedOnly && unavailable.length) {
    return result(
      "unsupported",
      "The catalog has no registry release for every requested role under this policy.",
      {
        limits: unavailable.map(
          (c) =>
            c.evidence.package +
            " needs a source checkout in " +
            languages[c.language] +
            ".",
        ),
      },
    );
  }
  const needs = wants.filter((k) => storageGoals.has(k));
  if (database !== "auto" && !needs.length) needs.push("point");
  const candidates = [];
  const limits = [];
  let chosen;
  if (needs.length) {
    for (const id of Object.keys(stores)) {
      const { role, supports } = capabilities(language, id);
      const item = describe(catalog, role, language);
      const missing = needs.filter((n) => !supports.includes(n));
      const sourceBlocked =
        publishedOnly && item.evidence.distribution !== "npm";
      candidates.push({
        database: id,
        title: databases[id],
        role,
        missing,
        sourceBlocked,
        eligible: missing.length === 0 && !sourceBlocked,
      });
    }
    const fits = candidates.filter((c) => c.eligible);
    const available =
      database === "auto" ? fits : fits.filter((c) => c.database === database);
    if (!available.length) {
      const named = candidates.find((c) => c.database === database);
      if (named?.missing.length)
        limits.push(
          "Unverified for " +
            named.title +
            " here: " +
            named.missing.map((k) => goals[k]).join(", ") +
            ".",
        );
      if (
        named?.sourceBlocked ||
        (!named && candidates.some((c) => !c.missing.length && c.sourceBlocked))
      )
        limits.push("The release policy excludes source projects.");
      if (
        needs.includes("totals") &&
        needs.some((n) => ["guard", "create", "expiry"].includes(n))
      )
        limits.push(
          "Separate the live writer from the frozen report and plan each independently.",
        );
      return result(
        "unsupported",
        "No verified choice satisfies the selected database, operations and release policy together.",
        { limits, candidates },
      );
    }
    if (available.length > 1)
      return result(
        "clarify",
        "Which storage medium does the application already operate? Several verified choices satisfy these operations.",
        { candidates },
      );
    chosen = available[0];
    add(chosen.role);
    if (chosen.database === "duckdb") {
      limits.push(
        "Finish and close the writer before another process reads the DuckDB file. Use a separate database file for each isolated test.",
      );
      if (language === "rust")
        limits.push(
          "Review the documented chrono maintenance warning in the Rust dependency tree.",
        );
    }
    if (needs.includes("shared") && needs.includes("guard"))
      limits.push(
        "Test every writer and reader ordering against the same format. Check a failed stale edit as well as a successful edit.",
      );
  }
  if (selected.some((c) => c.evidence.distribution !== "npm"))
    limits.push(
      "Inspect pinned source revisions and their dependencies before use. A GitHub tag alone does not mean a package is available from a registry.",
    );
  if (
    frontend !== "none" ||
    wants.includes("graph") ||
    wants.includes("server") ||
    wants.includes("projection")
  )
    limits.push(
      "Authorize the owner and every independent reference on the server. Project there before returning any fields.",
    );
  if (wants.includes("transfer") && chosen)
    limits.push(
      "Check the transfer adapter contract separately. A storage recommendation does not imply a built-in connector for Bridge.",
    );
  if (wants.includes("server") && frontend !== "none")
    limits.push(
      "Map the endpoint response into the UI’s expected projection. Test the boundary with an actual response.",
    );
  if (
    wants.includes("identity") &&
    !wants.includes("validation") &&
    !wants.includes("projection")
  )
    limits.push(
      "Validate untrusted input before constructing an Item. Type declarations alone cannot enforce a runtime contract.",
    );
  const related = new Set();
  if (
    wants.some((x) =>
      ["identity", "envelope", "shared", "projection"].includes(x),
    )
  )
    related.add("conformance");
  if (wants.some((x) => ["transfer", "answers", "graph", "budget"].includes(x)))
    related.add("doctor");
  if (frontend === "react" && language === "rust")
    related.add("example-rust-react");
  if (
    frontend === "streamlit" ||
    frontend === "vue" ||
    wants.includes("totals")
  )
    related.add("example-matchday");
  const resources = [...related]
    .filter((r) => Object.hasOwn(catalog.resources, r))
    .map((role) => ({ role, ...catalog.resources[role] }));
  const summary =
    selected.length === 1
      ? selected[0].why
      : "Start with " +
        selected.map((c) => c.title).join(", ") +
        ". Test each boundary independently.";
  return result("use", summary, {
    database: chosen?.database ?? database,
    components: selected,
    candidates,
    limits,
    resources,
  });
}
