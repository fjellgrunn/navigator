---
name: choose-fjell
description: Decide whether a data boundary needs Fjell. Use when a project moves identified records between SQL, documents, files, caches, services or a UI, or asks how to choose a Fjell implementation. Explain when to skip it, verify the language and release channel, and propose a falsifiable acceptance test.
---

# Choose Fjell for one boundary

## Start with the failure

Write one concrete sentence. “A stale roster edit must never move a goal to the other team’s registration zero.” Find the language, authoritative store, release policy and required operations in the project’s public interfaces. A single local value may need no library.

Model the independent identity as a primary Item. Model a record that needs its owner to be identified as a contained Item. Its location list starts at the immediate parent. A player referenced from a registration keeps an independent key. Authorize that link separately.

## Select

Use `fjell_choose` if connected, or the [CLI](../../src/cli.mjs) in this checkout. Use only [documented choices](../../request.schema.json). Supply the service language, one to eight goals and any required database, UI or release policy. Keep requests separate for a mutable source, an expiring key and an immutable report. Never send application data.

```json
{"language":"python","goals":["guard","children","shared"],"frontend":"streamlit"}
```

- `use` gives direct roles, reasons, limits and evidence. Read the chosen project’s pinned instructions and public API. Inspect dependency names. Some role names differ from package names.
- `clarify` means the evidence leaves a real choice open. Inspect existing manifests, deployment settings and tests before requesting a decision.
- `skip` means the current design meets the stated need. Explain the condition that would change this conclusion.
- `unsupported` identifies an unverified guarantee. Do not invent a missing library, infer support from a driver or silently loosen a release policy.

## Check a combined installation

Review `npmReview` when present. Distinguish earlier pins from multiple versions in one combined npm tree. Use `versions[].via` to identify the direct roots. Inspect each deployment independently. Verify package identity and error handling against the actual lockfile. Do not override dependencies to eliminate a warning.

## Turn each choice into a check

Use the `recipe` object on each selected component as the next read-only call. For example `fjell_recipe` accepts `{"role":"lib-sequelize","language":"rust"}`. The local equivalent is `node src/cli.mjs recipe lib-sequelize rust`. Use the implementation language, even when a Rust service has a TypeScript front end. If `available` is false, explain the gap and stop before installing anything.

Read `skip` alongside `why`. Explain which actual failure justifies the dependency. If the reference case checks a narrower property, record that difference. The 16 npm examples have separate package, documentation and lab revisions. Compare them with the consumer lockfile. Never add the lab as a dependency.

Follow [the reproduction steps](../../docs/recipes.md#reproduce-one-result). The reference run is evidence about a fixture. A result in the user's environment needs a fresh observation. A successful exit with zero matched cases does not count. Keep commands and credentials out of tool requests.

## Find an experiment

Take one topic from the decision and call `fjell_read` with just its code, for example `{"topic":"migration"}`. The local equivalent is `node src/cli.mjs read migration`. Check the listed chapters and the proposed test. The book is a worked example. Establish each production guarantee against the actual language implementation. For a simple model, start with `adoption` and stop if no failure justifies a new dependency.

## Load one guide

Check `evidence.guide.id` and match the distribution to the installed release or source pin. Read the local entry and adjacent `FJELL_AGENT.json`. If missing, verify the indexed contract bytes against `evidence.guide.sha256` before use. Check the public names under `surface` against the real types. Turn the guide’s `counterexample` into one failing fixture. Read [the selection playbook](../../docs/playbooks.md) when a pin differs. Stop if the discrepancy affects the requested guarantee.

## Demonstrate value

Use an isolated fixture. Begin with a failure that an incorrect design would allow. Repeat the same local ID under two owners. Record the result under a correct full key. Include a failed or stale write for a mutable store, a second capture for a report, or an old response arriving after a scope change for a UI.

Treat lookup as advice. It authorizes no installation, migration, account access or release. Keep existing validations and public contracts. Check registry metadata and advisories before any authorized implementation.

## Return a short decision

Give the outcome, exact direct artifacts and distribution, the guarantee each contributes, the closest rejected alternative and its missing property, one executable positive and negative test, and what remains unverified. Mark tests as proposed until actually run. Include no records or secrets.
