# Navigator in TypeScript · @fjell/navigator 0.4.0

A feature request can span several libraries. Compare a small set of goals against the implementations and release channels actually available.

## Check the fit

For a single local value already represented safely, keeping the existing code is a valid decision.

A recommendation describes an observed capability. Review the application's topology, requirements and performance independently.

## Locate the implementation

Start at the root of the checked-out project. Match its revision to the consuming lockfile or the example's edition. The expected entry in the distributed project is `AGENTS.md`. If an older artifact has no guide, compare the version and revision with the [reference checkout](https://github.com/fjellgrunn/navigator/tree/e656f317a5b2cacbd9a4743195857c8ecbb1d544). Use the matching guide as an external reference.

Use a checked source revision and its lockfile. A version label alone does not establish registry availability.

## Start with the public surface

`plan`, `explain`, `recipe`, `reading`

Start with a goal and policy. Use explain to inspect an option, recipe for a concrete check and reading for a chapter. Never turn unsupported combinations into inferred packages.

Find the relevant definitions in [the source map](api.md). Inspect [the source example or test](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs) for concrete argument shapes. Confirm imports with the package's own exports. Avoid paths inside an implementation just because an example can reach them from its source checkout.

## Ask for a bounded change

Run one selection for a stack that permits source previews. Repeat with a registry-only policy and inspect which goals still have evidence.

Keep application policy separate from what a library demonstrates. Supported choices name their implementation and test. An unsatisfied requirement remains visible when the policy is narrowed. Confirm the counterexample in [the verification guide](verify.md) before enabling the change.

## Give the agent a starting point

In a project-aware coding tool such as Claude Code, point to the exact installed directory. In ChatGPT, share the contract file, public declarations or cited test, and a small synthetic input. Omit customer data and credentials. Without a runner, ask for a test and label its result as predicted.

> Read the installed @fjell/navigator manifest and FJELL_AGENT.json or the attached copies. State the revision and one reason to skip this dependency. Run one selection for a stack that permits source previews. Repeat with a registry-only policy and inspect which goals still have evidence. First propose a failing check. Request an unsupported language and store pair. Require a refusal or a gap instead of a fabricated installation command. Use only synthetic data. Ask before any external write or new service. Separate predictions from tests you actually ran. Supply both requests, the selected packages, skipped alternatives and one next test for the highest-risk assumption.

[Read the machine contract](../FJELL_AGENT.json) · [Open the workflow](SKILL.md)
