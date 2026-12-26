# Fjell Navigator

Navigator is a local command-line tool and JavaScript library for selecting Fjell packages. Supply the programming language, database operations and installation policy. It returns matching packages, unsupported requirements, API names and tests for the selected versions.

The catalog covers 79 implementations in TypeScript, Python and Rust. The CLI reads a JSON request from standard input. It does not connect to a database. An optional MCP server exposes the same lookup functions to coding tools.

[Agent skill](skills/choose-fjell/SKILL.md) · [Decision cases](fixtures/tasks.json) · [Catalog](catalog.json) · [Request schema](request.schema.json) · [Playbooks](docs/playbooks.md) · [Working example](https://github.com/fjellgrunn/example-matchday)

## Select an adapter

With Node.js 22.14+ or 24, from this checkout, run the following.

```sh
node src/cli.mjs plan < examples/entries.json
node src/cli.mjs explain lib-redis rust
node src/cli.mjs recipe lib-redis rust
node src/cli.mjs topics
node src/cli.mjs read concurrency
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

The result recommends the Python MongoDB adapter for child records and Streamlit for the user interface. Redis can expire an individual key but cannot serve the child page through this adapter. DuckDB can page a frozen edition but cannot change it in place. The native SQL stores can page children and guard edits. A shared three-language physical layout is unverified for them.

Remove `shared` and the result becomes `clarify`. Choose the database your application already operates, or explain another requirement. Each proposal includes a **reason**, a **limit**, a **test** and evidence for the actual language implementation.

## Read the outcome

| Outcome | Next step |
| --- | --- |
| `use` | Check the evidence, reproduce the smallest useful probe and propose only the direct roles needed. |
| `skip` | Keep the current design. Say what future change would justify a new boundary. |
| `clarify` | Use repository evidence to resolve the missing constraint. Ask the owner only if it remains material. |
| `unsupported` | Identify the unsatisfied guarantee or release policy. Stop before proposing an install. |

The CLI reads one UTF-8 JSON object of at most 4,096 bytes from standard input. Valid decisions return exit code 0, including `unsupported`. Invalid input returns 2. There are no database calls, model calls, network lookups or project scans in the decision engine.

## From a plan to a test

Two clients read the same revision of an entry. After the first update succeeds, an update from the second client using the old revision must fail. The plan suggests a concurrency check for this condition.

Run `node src/cli.mjs read concurrency`. It returns the question, a proposed test and a short reading path through the [Fjell Field Library](https://github.com/fjellgrunn/books). Save 1300 cents in account A, then attempt a second change based on the earlier 1250. Expect a conflict. Check that B still has 900. Compare Python and Rust, then run the same check against your chosen adapter.

For a first lookup, try [one entry in two accounts](https://getfjell.com/library/html/quickstart.html#task-1) or run `node src/cli.mjs read relay`. Pick the page for Node.js, Python or Rust.

Each plan offers up to three topic codes. Each available implementation includes a topic too. `node src/cli.mjs topics` lists all twenty questions. The index works offline and includes page numbers, source ranges and excerpt digests. The optional links open the complete text.

## Give the coding agent one package

`node src/cli.mjs explain core python` returns `evidence.guide`. Look for `copy_verified` in its `surface`. For TypeScript, the same role points to key comparators. This difference affects the test you ask for. A useful request for Claude Code or ChatGPT is

`evidence.guide.source` links to the reviewed checkout that carries these files. A source preview can use an earlier commit for its reference test. Keep the application's actual pin when matching an existing project. A new project can compare the two commits before deciding which one to use. To prepare one portable skill from the [guide reader](https://github.com/fjellgrunn/agent-guides), run `python3 guide.py export-skill python-core ./fjell-python-core.zip` for the Python example.

> Inspect the installed Core package and its lockfile first. Report its exact name, version or Git revision and the local guide path. With synthetic data, compare account A / entry 0 to account B / entry 0. Pick one public operation from the guide. Show the smallest change that makes a wrong-parent response fail. List commands actually run, observed output and remaining uncertainty. Stop if the package or operation differs from the guide.

Start with `node src/cli.mjs read agents` for an introduction to specifying a task. Use `read discovery` to find installed instructions, then `read review` to evaluate the result.

## Pick one test

Each of the **79 supported implementations** has a [reference check](docs/recipes.md). A mixed stack can have several checks in different languages. The plan returns one `recipe` reference per component.

~~~sh
node src/cli.mjs recipe lib-mongodb python
node src/cli.mjs recipe lib-fs typescript
node src/cli.mjs recipe lib-sequelize rust
~~~

Each result explains when to skip the library, identifies a specific test or program, and gives a pinned checkout, prerequisites, arguments and expected observation. The MongoDB example races edits on a disposable local service. The TypeScript file example checks the first record after a second create. The Rust relational example races SQLite connections. None of these lookups runs a command for you.

The 16 npm checks run inside a separate [Node.js consumer](https://github.com/fjellgrunn/example-node). The other 63 point into the implementation’s own repository. A lookup is always marked `reference-only`. Check your installed version, run the case in isolation and carry out the proposed application test separately.

For `@fjell/lib-sequelize`, `evidence.version` identifies the selected package (5.3.0). The pinned Node.js Lab used 5.2.1. Its `consumer` object records the version, integrity and source for that check. Reproduce a check against your installed version before relying on the result.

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
- `fjell_recipe` takes a role and language. It returns the [starting check and its limits](docs/recipes.md). A component’s own language can differ from the service language.
- `fjell_read` takes one topic code, such as `{"topic":"concurrency"}`. Its response matches the books’ Python lookup for that topic.
- The separate [Fjell MCP service](https://github.com/fjellgrunn/mcp) inspects a configured Doctor report. Use that service to review an existing project after choosing an approach.

All four tools are read-only. Send operation codes only. Never send records, paths, URLs, secrets or free-form project data.

## Why the whole key matters

Use `transfer` and `answers` to compare records before and after migration. A join on the local ID alone can duplicate rows when two parents each contain entry 0. Compare counts, complete keys and exact query results. The [Database Crossing example](https://github.com/fjellgrunn/example-crossing/tree/v0.1.0) includes a [reference result](https://github.com/fjellgrunn/example-crossing/blob/v0.1.0/fixtures/expected.json) for this check.

The linked lab is in Python. The questions and the 27 synthetic Items also work as design inputs for Rust or TypeScript. The exercise uses an application-specific SQL mapping and a separate MongoDB adapter. It does not provide a transaction across stores.

## How the catalog works

This source release has **29 roles, 79 implementations and 13 related projects**. It distinguishes 16 npm versions with integrity digests, 32 tagged source implementations and 31 pinned preview implementations. `registry-only` permits only the verified npm entries in this catalog. `review-source` includes source releases and earlier previews for review. A GitHub source release alone says nothing about package registry availability.

The [operation table](docs/playbooks.md) records demonstrated guarantees. An unlisted capability may be possible in the underlying database. Treat it as unverified here. Selection never substitutes one database for an explicitly chosen one or treats a language-specific UI as a server library. If you request a database without naming any storage operation, Navigator checks a point read.

The catalog is a snapshot. Verify release and dependency status again before adoption. Matchday and the Streamlit example document an open [Pillow advisory](https://github.com/advisories/GHSA-rr9w-vmjp-9cg9). The Rust DuckDB project describes its transitive chrono maintenance warning.

This catalog retains Sync 0.1.0 for its portable examples. For Sync 0.2.0, query observation, placement and the application MCP adapter, use the [versioned guide reader](https://github.com/fjellgrunn/agent-guides). These newer operations are outside the selector’s capability matrix.

## Read the dependency check

Try `node src/cli.mjs plan < examples/file-cache.json`. The TypeScript filesystem and cache now select the same Core version. The [earlier graph](fixtures/previous-pins.json) shows the difference that produced a warning in Navigator 0.3.1. For a full-screen client and a separate server, check the two deployments independently. The `npmReview` results identify each exact request, the selected roots that bring it in and the current version in this catalog. A single earlier pin and multiple versions have different meanings.

An entry’s `runtimePins` covers exact direct and transitive Fjell runtime requirements from the public npm packages. The check says nothing about third-party pins, the installed lockfile, a build tool or an unpublished source tree. After choosing a project, review `npm ls --all`, actual errors across boundaries and the log output of a synthetic duplicate create. An empty list gives no general compatibility or audit guarantee.

## Maintain this release

```sh
npm ci
npm run check
npm test
npm run example
npm run example:mcp
npm pack --dry-run
```

The checker covers the evidence graph, request schema and fixed outcomes in [28 application scenarios](fixtures/tasks.json). Tests include every single goal across the three languages, nine database choices, four UI choices and two release policies. They check the routing rules. Run the selected component’s own tests to verify behavior in its actual environment.

To refresh `runtimePins`, start with the exact fifteen runtime packages from the [migration guide](https://getfjell.com/v5-preview.html) in a new, empty consumer. Review the npm versions and SHA-512 integrity first. Update a provisional catalog with the new releases and direct role names. Run `npm ci` and `npm ls --all` in the consumer. From this checkout run `node scripts/sync-pins.mjs /path/to/clean/package-lock.json`. The script reads only public Fjell entries, checks their exact requests and writes the version map. Reproduce the same catalog on Node 22 and 24. Never commit a consumer lockfile or private repository data.

Released as source under [Apache 2.0](LICENSE).

[Refreshing the checks](docs/playbooks.md#refresh-the-reference-checks) requires the exact example and repository revisions.
