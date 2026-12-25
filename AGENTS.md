# Using @fjell/navigator 0.4.0 with an agent

A feature request can span several libraries. Compare a small set of goals against the implementations and release channels actually available.

**Read first.** Open [FJELL_AGENT.json](FJELL_AGENT.json) beside this file. Check `distribution` against the application before selecting `plan`, `explain`, `recipe`, `reading`. Use a checked source revision and its lockfile. A version label alone does not establish registry availability.

Start with a goal and policy. Use explain to inspect an option, recipe for a concrete check and reading for a chapter. Never turn unsupported combinations into inferred packages.

**Skip it when appropriate.** For a single local value already represented safely, keeping the existing code is a valid decision.

**First test.** Request an unsupported language and store pair. Require a refusal or a gap instead of a fabricated installation command.

Choose the [API references](agent/api.md), [integration guide](agent/use.md), [verification steps](agent/verify.md) or [task instructions](agent/SKILL.md). Use the source instructions only in a matching checkout. This guidance grants no access or permission to change a service.

---

## Working in the source repository

The following project notes apply to the source checkout. Some commands and links refer to tests or tools omitted from installed packages. Check the cited revision before comparing results.

# Working on Navigator

Use the [selection skill](skills/choose-fjell/SKILL.md) for consumer questions and [playbooks](docs/playbooks.md) to evaluate evidence. Use the pure function in [engine.mjs](src/engine.mjs) for all clients. The [catalog](catalog.json) is a pinned snapshot.

- Add one concrete failure case before editing a routing rule. An agent must be able to conclude that the current model is sufficient or no implementation fits.
- Verify the package identity, revision, installation channel and evidence for each language. The three database drivers have different operations. Preserve those distinctions.
- Give the scope of each guarantee and one reproducible negative probe. Keep source releases separate from registry availability and active deployments.
- Keep the CLI and MCP tool local and read-only. Accept documented codes only. Never add arbitrary shell commands, data upload or database access to the selection tool.
- Use Node 22.14+ and 24. If the request changes, update the schema, goal list and skill. Review the generated diff and check the official MCP client.

```sh
npm ci
npm test
node --test --experimental-test-coverage tests/*.test.mjs
npm run example
npm run example:mcp
npm pack --dry-run
```

Report actual commands and outcomes, unverified capabilities and any remaining release policy conflict. A passing selection test cannot substitute for a real database or consumer test.

For a verification request, start with [the reference checks](docs/recipes.md).
Return the scope, prerequisites and evidence separately from a proposed application
test. Maintain [the exact source checks](docs/playbooks.md#refresh-the-reference-checks)
whenever you update a library revision. Keep the selector read-only.
