# Source map · @fjell/navigator 0.4.0

Resolve `@fjell/navigator` in the consuming workspace. Check the exact export map, declarations and ESM entry point before generating an import.

## Start here

- [`plan`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/src/index.mjs#L22) · declaration
- [`explain`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/src/index.mjs#L23) · declaration
- [`recipe`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/src/index.mjs#L25) · declaration
- [`reading`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/src/index.mjs#L35) · declaration

Start with a goal and policy. Use explain to inspect an option, recipe for a concrete check and reading for a chapter. Never turn unsupported combinations into inferred packages.

Use these anchors to inspect the declarations and the relevant examples in a single revision. A file path is a reference for reading source. It does not grant a supported deep import. Confirm argument and return types before editing the caller.

## Read a check before implementing

- [`four high-level outcomes, with a decision and no premature install`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs#L20)
- [`same-name roles have different concrete packages`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs#L45)
- [`an unsuitable chosen store stays blocked even when another fits`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs#L64)
- [`registry-only policy is checked for every selected role`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs#L89)
- [`one job per store, explicit frontend language, visible caveats`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs#L112)
- [`input order never decides the outcome`](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs#L138)

The [reference file](https://github.com/fjellgrunn/navigator/blob/e656f317a5b2cacbd9a4743195857c8ecbb1d544/tests/choose.test.mjs) comes from `e656f317a5b2cacbd9a4743195857c8ecbb1d544`. Its SHA-256 is `592c78c5552a122e75dcc62971e794601ef699dbf723e67791554068be34ce8c`. Compare the complete file at that commit with the recorded bytes if there is a version discrepancy.

## Catch the wrong result

Request an unsupported language and store pair. Require a refusal or a gap instead of a fabricated installation command.

[Run the source checks](verify.md) · [Plan an integration](use.md)
