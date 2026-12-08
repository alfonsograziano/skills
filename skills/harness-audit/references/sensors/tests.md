# Automated test suite

Slug: `tests`.

## What it is

An automated suite that runs the code and checks that it behaves as expected, with one command, and passes on a clean checkout. It includes unit tests and integration tests against seeded or fake data, and any ecosystem's form counts, down to a shell script that diffs output against expected files.

## Why it matters

Without tests, the agent can only read its own code and decide it looks right, which is the same judgment that wrote the bug; tests that assert real behavior point at the exact thing that changed.

## How to check

Find the test files: folders such as `test/`, `tests/`, `spec/`, `__tests__/`, `src/test/`, `t/`, and files named `*_test.go`, `*.test.ts`, `test_*.py`, `*_spec.rb`, `t/*.t`. Find the runner and its command in the manifest or task runner. Runners that count include Jest, Vitest, Mocha, `node --test`, pytest, unittest, `go test`, JUnit, TestNG, `cargo test`, RSpec, Minitest, xUnit, NUnit, MSTest, PHPUnit, Pest, `prove`, `mix test`, `rebar3 eunit`, `stack test`, `cabal test`, testthat, a `check` target in a C Makefile, and a script that runs the program and diffs its output. Look for what this ecosystem does before you call it missing.

Read two or three tests from the most important area and ask whether they assert outputs and side effects, or only that mocks were called. Then check the clean-checkout path: does the suite need a database, a queue, a browser or a cloud service? If so, is there a documented way to start it (Docker Compose, Testcontainers, a fake, a setup script)?

Run the suite only if the user allowed it in this run, with a time cap of about five minutes. If you did not run it, say so in the evidence and judge from the config and the last CI run.

- present: a suite exists for the main code, it runs with one command, it passes on a clean checkout (or its setup is documented and works), and the tests you read assert real behavior.
- weak: the suite exists but fails on a clean checkout, or needs services nobody documented, or the tests you read mostly assert that mocks were called. Name which.
- missing: no automated tests in any form. Say where you looked.

Where the tests reach (critical paths, how much of the code) is judged under `coverage`. Whether CI runs the suite is judged under `ci`.

## How to add or fix

When the suite is missing, use the stack's usual runner and add it the normal way for this ecosystem. Start where the risk is: the code that handles money, data writes, auth, and the files that change most often (`git log --format= --name-only | sort | uniq -c | sort -rn | head`). Write a few tests that pin current behavior with real inputs and real assertions. Add the test command to the manifest or task runner, to the `check-command`, and to the instruction file.

When the suite exists but is weak:

- **Fails on a clean checkout:** find out why before changing anything. If a test is broken on main, tell the user; fixing or skipping it is their call.
- **Needs services:** add a documented setup path, for example a `compose.yaml` the tests start, Testcontainers, or an in-memory fake, and one line in the instruction file on how to bring it up.
- **Mock-heavy tests:** add a short testing guide (a doc or a scoped rule for test files) that says to assert outputs and state, and to mock only at the edges (network, clock, randomness). Point to one good test in the repo as the example.

## How to verify

1. Run the test command on a clean tree and confirm it passes and that the count of tests is not zero.
2. Break one asserted behavior on purpose, confirm a test fails and names it, then revert.
3. Confirm the `check-command` runs the suite.

## If declined

The user accepts that the agent has no way to see that a change broke existing behavior, and that every change is checked only by reading it.
