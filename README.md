[![Fjell · Navigator · Choose a library by its guarantees](docs/cover.jpg)](https://getfjell.com/)

# Fjell Navigator

**Should this job use Fjell?** A shirt number changes. A registration number repeats. A player moves to a different team. A match report still has to identify the right player, in a database, a service, a cache and a browser.

Use Fjell when the cost of losing that meaning justifies a shared contract. Keep one simple local record in the existing model. Navigator helps a developer or agent tell the difference before choosing a package.

[Agent skill](skills/choose-fjell/SKILL.md) · [Decision cases](fixtures/tasks.json) · [Catalog](catalog.json) · [Request schema](request.schema.json) · [Playbooks](docs/playbooks.md) · [Working example](https://github.com/fjellgrunn/example-matchday)

## Get a decision without installing anything

With Node.js 22.14+ or 24, from this checkout, run the following.

```sh
node src/cli.mjs plan < examples/roster.json
node src/cli.mjs explain lib-redis rust
node src/cli.mjs roles
node src/cli.mjs schema
```

The first request asks a Python service for direct child pages, stale edit protection and a shared storage representation. It also specifies a Streamlit screen.

```json
{
  "language": "python",
  "goals": ["children", "guard", "shared"],
  "frontend": "streamlit"
}
```

The result recommends Python MongoDB for the roster and Streamlit for the screen. Redis can expire an individual key but cannot serve the child page through this adapter. DuckDB can page a frozen edition but cannot change it in place. The native SQL stores can page children and guard edits. A shared three-language physical layout is unverified for them.

Remove `shared` and the result becomes `clarify`. Choose the database your application already operates, or explain another requirement. Each proposal includes a **reason**, a **limit**, a **test** and evidence for the actual language implementation.

## Read the outcome

| Outcome | Next step |
| --- | --- |
| `use` | Check the evidence, reproduce the smallest useful probe and propose only the direct roles needed. |
| `skip` | Keep the current design. Say what future change would justify a new boundary. |
| `clarify` | Use repository evidence to resolve the missing constraint. Ask the owner only if it remains material. |
| `unsupported` | Identify the unsatisfied guarantee or release policy. Stop before proposing an install. |

The CLI reads one UTF-8 JSON object of at most 4,096 bytes from standard input. Valid decisions return exit code 0, including `unsupported`. Invalid input returns 2. There are no database calls, model calls, network lookups or project scans in the decision engine.

## Use the agent tools

The CLI and pure [decision engine](src/engine.mjs) use only Node built-ins or standard JavaScript. For an MCP host, install the locked SDK first and test a real client.

```sh
npm ci
npm test
npm run example:mcp
```

Configure a stdio client using the absolute path to this checkout.

```json
{
  "mcpServers": {
    "fjell-navigator": {
      "command": "node",
      "args": ["/absolute/path/to/navigator/src/mcp.mjs"]
    }
  }
}
```

- `fjell_choose` takes the [request schema](request.schema.json). Use the enum values from the tool. Call separately for a live store and a historical report.
- `fjell_explain` takes a role and language, such as `{"role":"vue","language":"typescript"}`. An unavailable language returns alternatives. It never invents a package.
- The separate [Fjell MCP service](https://github.com/fjellgrunn/mcp) inspects a configured Doctor report. Use that service to review an existing project after choosing an approach.

Both tools are read-only. Send operation codes only. Never send records, paths, URLs, secrets or free-form project data.

## How the catalog works

This source release has **29 roles, 79 implementations and 10 related projects**. It distinguishes 16 npm versions with integrity digests, 32 tagged source implementations and 31 pinned preview implementations. `registry-only` permits only the verified npm entries in this catalog. `review-source` includes source releases and earlier previews for review. A GitHub source release alone says nothing about package registry availability.

The [operation table](docs/playbooks.md) records demonstrated guarantees. An unlisted capability may be possible in the underlying database. Treat it as unverified here. Selection never substitutes one database for an explicitly chosen one or treats a language-specific UI as a server library. If you request a database without naming any storage operation, Navigator checks a point read.

The catalog is a snapshot. Verify release and dependency status again before adoption. Matchday and the Streamlit example document an open [Pillow advisory](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9). The Rust DuckDB project describes its transitive chrono maintenance warning.

## Maintain this release

```sh
npm ci
npm run check
npm test
npm run example
npm run example:mcp
npm pack --dry-run
```

The checker covers the evidence graph, request schema and fixed outcomes in [25 application scenarios](fixtures/tasks.json). Tests include every single goal across the three languages, nine database choices, four UI choices and two release policies. They check the routing rules. Run the selected component’s own tests to verify behavior in its actual environment.

Released as source under [Apache 2.0](LICENSE).
