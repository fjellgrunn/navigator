# Verify @fjell/navigator 0.4.0

## Reproduce from source

[Baseline 0.3.1 at e656f317a5b2](https://github.com/fjellgrunn/navigator/tree/e656f317a5b2cacbd9a4743195857c8ecbb1d544) · [Evidence file](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs)

Run source checks only from a clean, trusted checkout. An installed package may omit the test suite. The linked baseline predates this documentation package. Repeat the check on the installed version before claiming it passed there. Read the test file, fixtures, hooks and service requirements before running any commands. Installation may download dependencies and execute project build steps.

Inspect a plan before recommending any dependencies. A source project may be unsuitable for a registry-only consumer.

```sh
npm ci
npm test
node src/cli.mjs explain core typescript
```

## Test the consumer separately

The following is a proposed application exercise. The linked source check covers one part of the problem. It cannot certify the consuming application.

1. Run one selection for a stack that permits source previews. Repeat with a registry-only policy and inspect which goals still have evidence.
2. **Observe success.** Supported choices name their implementation and test. An unsatisfied requirement remains visible when the policy is narrowed.
3. **Break one assumption.** Request an unsupported language and store pair. Require a refusal or a gap instead of a fabricated installation command.
4. **Check the boundary.** A recommendation describes an observed capability. Review the application's topology, requirements and performance independently.

Start with an assertion that fails for the intended reason. A missing tool, permission failure or skipped case cannot serve as that failure. Restore the correct implementation, repeat both checks and keep the failing fixture in the suite.

## Handoff

Supply both requests, the selected packages, skipped alternatives and one next test for the highest-risk assumption.

Record the revision, runtime, command, exit status and skipped services. Separate the observed baseline, the observed application result and what remains unverified. Stop when the version or surface differs from the one reviewed. Request an updated source reference before proceeding.

[Integration](use.md) · [Machine contract](../FJELL_AGENT.json)
