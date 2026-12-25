# Decision playbooks

## Describe one boundary

The input uses a service `language` of `typescript`, `python` or `rust`. `frontend` is independently `none`, `react`, `vue` or `streamlit`. `policy` is `review-source` or `registry-only`. Request `interface` for a UI alone. A named database without storage goals adds a point read. Other optional fields default to the least prescriptive choice.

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
3. Run `node src/cli.mjs plan < examples/roster.json`. Identify why an expiring key cannot supply a page of children. Test two owners, a stale write and one public projection.
4. Run `node src/cli.mjs plan < examples/two-stores.json`. Do not solve a mutable writer and a frozen report with a single adapter. Plan each separately and define the consistency point at capture.

## Follow a correction

Use [Matchday](https://github.com/fjellgrunn/example-matchday) to trace a correction from the referee’s desk into a browser. The source and public representation have different responsibilities. Keep the original score in one edition and the correction in another. Use `answers` to check the business result after a move. Use `history` to ask when it became known. Add `budget` when traversals need a bound before reading.

## Keep the snapshot honest

Check exact package versions and registry integrity, or pinned source revisions, CI and the referenced instructions. Keep package distribution separate from API stability. Add a case in [tasks.json](../fixtures/tasks.json) for any new guarantee. Run `npm test` and the chosen adapter’s own isolated tests. Record missing evidence as missing.
