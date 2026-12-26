# Decision playbooks

## Describe one boundary

The input uses a service `language` of `typescript`, `python` or `rust`. `frontend` is independently `none`, `react`, `vue` or `streamlit`. `policy` is `review-source` or `registry-only`. Request `interface` for a UI alone. A named database without storage goals adds a point read. Other optional fields default to the least prescriptive choice.

## Match the guide to the dependency

1. Read `evidence.package` and the installed version, integrity or Git commit. Find `evidence.guide.entry` relative to the distribution root. For Python, use the distribution’s file list. For a Git checkout start at the repository root. Look beside the entry for `FJELL_AGENT.json`. Older artifacts may omit it.
2. If the local files are absent, `evidence.guide.contract` points to the matching guide in a pinned [agent-guides](https://github.com/fjellgrunn/agent-guides) revision. Verify the SHA-256 of those bytes against `evidence.guide.sha256` before using it. Use `sourceSha256` for the source copy when it was formatted separately. A mismatch means stop and resolve the discrepancy. The evidence revision in that document identifies a test baseline. Check the installed package independently.
3. Choose one operation in `surface`. Read `agent/api.md` for its source, `agent/use.md` for the integration and `agent/verify.md` for the test. Translate `counterexample` into an assertion. Preserve the application's permissions and test limits. These instructions confer no authority to install, contact services or write data.
4. Ask the agent to predict the failure first. Run only approved isolated checks. Compare that prediction with the actual behavior and record any missing prerequisites.

To refresh the links, review a specific agent-guides commit and compare its manifest with the catalog. Run `node scripts/sync-guides.mjs ../agent-guides COMMIT` with Git 2.45+ in a maintainer checkout. The script reads Git blobs by full revision and checks identity, distribution, integrity or source revision and the contract digest before replacing the catalog. Run `npm test` and inspect the diff.

## Read the store evidence

| Store selector | Demonstrated storage goals in the selector |
| --- | --- |
| `mongodb` | `point`, `create`, `guard`, `children`, `shared` |
| `redis` | `point`, `create`, `guard`, `expiry`, `shared` |
| `duckdb` | `point`, `children`, `totals`, `shared` |
| `postgresql` or `sqlite` | `point` in all three languages. Python and Rust also have `create`, `guard` and `children` here. |
| `firestore`, `gcs` or `filesystem` | `point` and `create` in all three. Python and Rust also have `guard` under the adapter’s operating assumptions. |

`shared` means an exercised physical handoff among all three languages, under the same domain and address rules. For DuckDB, close the writer before opening another process. `guard` means the adapter compares the observed revision atomically for a supported write. Check the precise comparison and any writer cooperation requirements. `create` concerns a single record. Capturing an edition is a separate operation.

The table is conservative. Missing support here is a prompt to verify the adapter, never proof that a database lacks the feature. One supported operation implies no other operation. No entry promises `atomic` across independent databases.

## Rehearse the decision

1. Run `node src/cli.mjs plan < examples/single.json`. With one local representation there is no adoption case.
2. Run `node src/cli.mjs plan < examples/choice.json`. Use the existing store and deployment to decide among the eligible candidates.
3. Run `node src/cli.mjs plan < examples/entries.json`. Identify why an expiring key cannot supply a page of children. Test two owners, a stale write and one public projection.
4. Run `node src/cli.mjs plan < examples/two-stores.json`. Do not solve a mutable writer and a frozen report with a single adapter. Plan each separately and define the consistency point at capture.

## Follow a correction

Use [Matchday](https://github.com/fjellgrunn/example-matchday) to trace a correction from the referee’s desk into a browser. The source and public representation have different responsibilities. Keep the original score in one edition and the correction in another. Use `answers` to check the business result after a move. Use `history` to ask when it became known. Add `budget` when traversals need a bound before reading.

## Keep the snapshot honest

Check exact package versions and registry integrity, or pinned source revisions, CI and the referenced instructions. Keep package distribution separate from API stability. Add a case in [tasks.json](../fixtures/tasks.json) for any new guarantee. Run `npm test` and the chosen adapter’s own isolated tests. Record missing evidence as missing.

## Match a recommendation to a chapter

1. Run `node src/cli.mjs topics` and `node src/cli.mjs read identity`. Use your expected parent chain before you inspect the returned record.
2. Use `read concurrency` for a stale change, `read relay` to compare three readers of one file and `read frontend` to limit the fields shown on screen. The fourth edition uses two accounts with the same entry number. The recommended adapter may differ from the one in the chapter.
3. Review the linked lines in [the books repository](https://github.com/fjellgrunn/books). In a checked-out edition, `python scripts/lookup.py concurrency --include-text` reads the text and examples without a network request. Compare tests of the actual driver with the chapter’s assumptions.
4. Report what was observed separately from expected results. If a store cannot supply the required guarantee, return that gap to the planner.

For maintainers, verify the books commit and tag recorded under `resources.books` and check out that revision separately. Rebuild the embedded index with `node scripts/sync-reading.mjs ../books` and review the diff. This reads just the edition catalog and the routes. Run `npm test`. Compare each topic with `python scripts/lookup.py TOPIC` from that edition. The selector never contacts a remote service.

## Check a migration with a join

For `transfer` or `answers`, use the Python [Database Crossing exercise](https://github.com/fjellgrunn/example-crossing/tree/v0.1.0) as a separate lab. It uses Docker and two disposable databases. Other language plans link to the same reference fixture. Do not install it as an application dependency.

Compare the SQL report, the complete Items and the rollback result. The join on local IDs returns twelve rows for six source records. A second incorrect join preserves 27 keys but changes their associations. The check needs to cover both counts and reference targets.

The fourth edition preserves links to the original code excerpts at v0.1.0 and v0.3.0. Compare the line ranges and SHA-256 values as well as the book edition.

## Refresh the reference checks

Keep one entry in `catalog.recipes[role][language]` per available implementation. Use one discriminating test, a small consumer program or a parameterized family. Include a human-readable expectation, prerequisites, an explicit limitation and a concrete follow-up in the role's `probe`.

- Pin the source checkout and a test file with its SHA-256 and one-based line number. For npm, pin the lab as a related project and verify the package tarball integrity through its lockfile. The separate guide commit must reproduce the consumer listing exactly. If the version differs, record the earlier version, integrity and tag in the recipe’s `consumer` field. Verify the selected package source independently.
- Inspect any new test’s fixtures, environment variables and service access before running it. Run the exact argument arrays from a clean snapshot. For Python use a fresh virtual environment per project. Test TypeScript cases on Node.js 22 and 24. Keep Cargo locked. Never silently substitute a different implementation when a prerequisite is absent.
- Confirm the specific test matched, record the runtime versions and passing case count, then run the full Navigator checks and the official MCP client. Avoid calling a skipped service test a pass.
- With the local Git repositories in one directory named after their GitHub slugs, run `node scripts/verify-recipes.mjs /path/to/repositories` using Git 2.45 or newer. The script reads pinned Git blobs and checks file hashes, case names, lockfile identities and consumer listings. It makes no installs and runs no upstream code. Keep the source verification separate from actual execution results.

If a new commit changes a test without changing its name, update the check only after verifying the changed behavior. If the source moves ahead of a tagged package, retain the release-specific pointer.
