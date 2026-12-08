# Fast, clear test feedback

Slug: `tests-fast`.

## What it is

The test suite gives the agent quick and useful feedback: it can run one file or one pattern instead of everything, a failure says what broke and why, and the same test gives the same result every time. Every runner can do this in some form.

## Why it matters

The agent runs the tests many times per task, so a full-suite-only loop, vague failure messages or random failures cost it time and lead it to fix code that was never broken.

## How to check

If `tests` is missing, this check is `n-a` (see its when line).

Time the whole suite first. If it runs in under about 10 seconds, a scoped run adds nothing: skip that part and judge only the failure messages and the retries and skips.

Find the runner's scoped run and try it on one file: `npx vitest run <file>`, `npx jest <pattern>`, `node --test <file>`, `pytest path::test_name` or `pytest -k <pattern>`, `go test ./pkg/... -run <Name>`, `mvn -Dtest=<Class>#<method> test`, `./gradlew test --tests <pattern>`, `cargo test <name>`, `rspec path:line`, `dotnet test --filter <expr>`, `phpunit --filter <name>`, `prove t/<file>.t`, `mix test path:line`. If the repo wraps the runner in a script, check that the wrapper passes the arguments through. Note how long one file takes.

Read a few assertions: do they use the runner's rich matchers (`toEqual`, `assert x == y` with pytest's rewriting, `assertEquals` with a message, table tests that print the case name) or bare booleans? Search for retries and skips (`retry`, `--reruns`, `@flaky`, `skip`, `xit`, `t.Skip`, `@Disabled`, `[Ignore]`) and check each has a tracking marker: a `@flaky` tag, a quarantine list or folder, or an issue link next to it.

- present: a scoped run works and runs only what was asked, failures show expected versus actual values and the case name, and every retry or skip carries a tracking marker (`@flaky`, a quarantine list, an issue link).
- weak: the scoped run works but one file still takes minutes (it starts every service, or rebuilds everything), or many assertions are bare booleans with no message, or tests are retried or skipped with no tracking marker. Name which.
- missing: there is no way to run less than the full suite (the runner or the wrapper ignores file and name arguments).

Whether the instruction set names the scoped command is judged under `agents-commands`.

## How to add or fix

- **Make the scoped run work.** If a wrapper script drops the arguments, make it pass them through (`"$@"` in shell, `--` in npm scripts). Test the exact command, then name it in the commands block of the instruction file: "One file: `<command> <path>`. One test: `<command> -k <name>`."
- **Speed up the loop.** If one file is slow, find why (global setup that starts every service, a full build before each run) and offer a fast subset: unit only, or tests for changed files (`vitest related`, `jest --onlyChanged`, `pytest --lf`). Leave the full run to the `check-command`.
- **Better failure messages.** Add a line to the testing guide or a scoped rule for test files: use the runner's equality matchers, add a message to custom assertions, name table cases. Do not rewrite the whole suite.
- **Structured output.** Turn on a JUnit XML, TAP or JSON reporter in the CI run so failures are easy to parse and to show on the PR.
- **Untracked retries and skips.** Add a quarantine convention: a `@flaky` tag or a `flaky/` folder, excluded from the blocking run, each with an issue link and an owner. Tag every existing retry and skip with it or remove it. A quarantined test is a tracked cost; a silently retried one is a hidden one.
- **Isolation.** Turn on random test order where the runner supports it (`--shuffle`, `pytest-randomly`, `-shuffle=on`, RSpec `--order random`), to flush shared state between tests. Do it in a separate block, since it may expose existing order bugs.

## How to verify

1. Run the scoped command on one file and confirm only that file runs, quickly.
2. Make one assertion fail on purpose and read the message: it should say what was expected and what came back. Revert.
3. Search again for retries and skips and confirm each one has a tracking marker.
4. If random order was turned on, run the suite twice and confirm both pass.

## If declined

The user accepts that the agent either runs the full suite on every small change or skips tests, and that vague or flaky failures will cost it time and lead it to wrong fixes.
