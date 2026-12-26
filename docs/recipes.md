# From a recommendation to evidence

An agent choosing a library needs a way to demonstrate its value. Navigator gives one reproducible starting point per supported role and language.

## Example 1 · Does a stale editor win?

Two clients read the same record at revision 7. Both send a conditional update using 7. The store accepts one update, increments the revision and rejects the stale request. Check the stored value after both calls complete.

~~~sh
node src/cli.mjs plan < examples/entries.json
node src/cli.mjs recipe lib-mongodb python
node src/cli.mjs recipe streamlit python
~~~

The store test races clients writing the same version. The panel test gives the losing edit back to the user without a second write. Either test can pass while the other fails. Run both if both components are involved.

| Question | How to read the result |
| --- | --- |
| Why add it? | Compare `why` with the current failure, then read `skip` and `limit`. |
| Which package? | Match `evidence.package`, `evidence.version` and its distribution. The top-level version belongs to Navigator. |
| Where is the test? | `checkout` gives the repository, exact commit, instructions, playbook and CI link. `source` locates the case. `sha256` covers the entire file, including its last newline. |
| What will it touch? | Read `setup` and `scope` before preparing a disposable workspace. Redis and MongoDB checks require local test services. |
| What actually ran? | `runtimes` and `passed` describe the reference run. A parameterized check can exercise several inputs. `status` stays `reference-only` even if you later run it yourself. |
| What is missing? | `proposed` describes a separate check for your application. `reading` leads to the relevant book chapters. |

## Example 2 · Which project do I install?

~~~sh
node src/cli.mjs recipe lib-sequelize typescript
node src/cli.mjs recipe lib-sequelize rust
~~~

The TypeScript check uses the [Node.js Lab](https://github.com/fjellgrunn/example-node/tree/v0.2.0) as a consumer. Its lockfile pins `@fjell/lib-sequelize` 5.2.1, while the selected package is 5.3.0. The check exercises a hook guard and rollback with a single PostgreSQL session on PGlite. It does not establish multi-session isolation. The Rust project is named `rust-lib-sql`. Its selected check races two SQLite connections inside the adapter’s own integration suite. The common role is a starting point for comparison. The checks make different claims.

For a consumer case, `evidence.tagSource` is the selected npm version’s source. If the consumer used an earlier version, `consumer.version`, `consumer.integrity` and `consumer.tagSource` identify the installed dependency for that run. `checkout` identifies the separate lab repository. A historical test cannot verify a subsequent version.

## Reproduce one result

1. Inspect `checkout.agent` and `checkout.playbook`. Confirm the required platform, dependency and service policy. If the check needs a real service, use a disposable instance you control. Keep customer records and credentials out of the request.
2. Fetch `checkout.repository` into an empty directory, select `checkout.commit` and verify the revision and source digest. Review the dependency manifests and code before running anything.
3. Follow `setup` and `scope`. The `steps` field contains argument arrays relative to the checkout. Each array is one command, with the program in element zero. Keep each argument intact, including test names, brackets and spaces. Review the commands individually. The lookup tool only returns data.
4. Check the exit status **and** the case count or observation. A test filter that ran zero cases is a failure. For a consumer, also compare the JSON result’s source hash, package version and integrity with `consumer` when present, otherwise with `evidence`. Compare the file digest against `sha256`.
5. Record your result and any difference in runtime, dependencies or backend. Connect it to a concrete application check. If that check has yet to run, label it proposed.

## Example 3 · When to stop

A Python request for `providers` returns `available: false` and the supported languages. React providers require TypeScript. A separate Streamlit project may suit a Python operator screen. Its existence does not give Python the React provider API.

If one private row already meets the requirement, or an existing service already guards every write, start by explaining what changing libraries would cost. A new dependency needs a demonstrable benefit.
