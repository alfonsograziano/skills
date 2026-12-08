# Test coverage

Slug: `coverage`.

## What it is

Coverage shows which lines and branches the tests run. The check is not about a number: it asks whether coverage is measured, whether the critical paths are covered, and whether the risky legacy parts are pinned by tests before agents change them. Any stack's coverage tool counts.

## Why it matters

An agent that changes untested code gets a green run that means nothing and trusts it; coverage shows where a green run can be trusted and where it cannot.

## How to check

If `tests` is missing, this check is `n-a` (see its when line).

Look for the coverage tool in the test config or the manifest: c8, istanbul (nyc), `vitest --coverage`, `jest --coverage`, coverage.py, pytest-cov, `go test -cover` or `-coverprofile`, JaCoCo, Kover, cargo-tarpaulin, cargo-llvm-cov, SimpleCov, coverlet, PHPUnit with Xdebug or PCOV, Devel::Cover, `mix test --cover`. Hosted services (Codecov, Coveralls, SonarQube) only show what one of these measured. Look for a threshold (`coverageThreshold`, `fail_under`, `--cov-fail-under`, JaCoCo rules, a Codecov `target` or `patch` setting) and for a coverage run in the check command or CI. If you are allowed to run the tests, run them once with coverage on.

Then find the critical paths: code that handles money, writes or deletes data, or does auth. Rank the legacy hot spots by churn, do not guess them: `git log --since=6.months --format= --name-only | sort | uniq -c | sort -rn | head -20`. Check whether each critical path and each top-churn file has tests that exercise it. In the questions round, show the user the churn list and ask which of those modules matter and will be changed by agents.

- present: coverage is measured (in the check command or CI), the critical paths and the hot spots the user confirmed have tests that exercise them, and a floor stops coverage from dropping (a ratchet, or "no new uncovered lines" on the diff).
- weak: coverage is measured but nothing fails when it drops, or there is only a high global target with no check on the critical paths, or the critical paths or confirmed hot spots have no tests. Name the files.
- missing: the suite exists but coverage is never measured.

Whether the tests themselves catch bugs is judged under `mutation`.

## How to add or fix

1. **Measure it.** Turn on the stack's coverage tool in the test config. Keep the default local test command fast; the coverage run can live in the `check-command` or CI.
2. **Set a floor, not a target.** Prefer a gate on the diff ("new and changed lines must be covered", a Codecov `patch` status, diff-cover for Python) or a ratchet (the threshold is the current value and only goes up). Avoid a high fixed number like 90% on a repo at 40%; it gets disabled within a week.
3. **Cover the riskiest files now.** Write tests for the three to five riskiest untested files: money, data, auth, and the hot spots the user confirmed. Use real inputs and assert outputs and state. List the rest as todo in the report, with the reason each is on the list.
4. **Pin the confirmed hot spots.** For old code with no tests that agents will change, write characterization tests first: call the code with real inputs, record what it returns today, and assert that. They lock current behavior, bugs included, so any change in behavior shows up as a failing test.
5. **Tell the agent.** One line in the instruction file or a scoped rule: "When you change code under `<critical path>`, add or update a test that covers the change."

In the plan block, name every test file you will write (its path) and the module it covers, so the user approves the exact list.

Changing a coverage service's settings (for example Codecov org settings) is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

## How to verify

1. Run the coverage command and confirm a report is produced and the critical files show in it with real numbers.
2. Run the new tests and confirm they pass, then break one line in a covered critical file and confirm a test fails. Revert.
3. The diff gate can only be fully proven on the next PR. Tell the user what to look for.

## If declined

The user accepts that nobody knows where the tests are blind, so a green run on an agent's change to money, data or auth code may mean nothing.
