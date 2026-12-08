# Mutation testing

Slug: `mutation`.

## What it is

A tool that makes small changes to the code (flips a `>` to `>=`, removes a line, returns null) and runs the tests against each change. If the tests still pass, the mutant "survived", and the tests do not really check that code. Coverage says a line ran; mutation testing says a bug in that line would be caught.

## Why it matters

Agents write tests that raise coverage and assert very little, such as a test that only checks the function did not throw. On code where a bug costs money or data, mutation testing is the gate that can tell those tests from real ones.

## How to check

If `tests` is missing, this check is `n-a` (see its when line).

Look for Stryker (`stryker.config.*` or `stryker-config.json`, JS/TS and C#), the PIT plugin in `pom.xml` or `build.gradle` (Java), mutmut (`[tool.mutmut]` or a `setup.cfg` section) or cosmic-ray (Python), `cargo-mutants` in CI (Rust), go-mutesting (Go), Infection (`infection.json*`, PHP). Then check whether it runs in CI and on which files.

- present: mutation testing runs on the files a PR touches in the critical paths (payments, auth, core logic), with a minimum score that fails the build.
- weak: it is configured but runs only by hand, or on the whole codebase so rarely that nobody reads the result, or has no minimum score.
- missing: the repo has critical logic and no mutation tool is configured.

## How to add or fix

Do not run it on the whole repo; it is slow. Scope it two ways:

1. **Paths:** only the critical folders (`<payments>`, `<auth>`, `<core>`).
2. **Changed files:** only files the PR touches. Most tools take a file list or a diff (for example cargo-mutants `--in-diff`, PIT's SCM goal, or a file list from `git diff --name-only origin/<main>...HEAD`). Check the current docs for the tool.

Give the CI job a time limit (for example 10 to 15 minutes). If a changed-files run is still too slow, run the critical folders on a nightly schedule instead and report the score.

Set the minimum score at or a little below today's score on those paths, so it blocks regressions without blocking every PR on day one. Add a script (`test:mutation`) and name it in the instruction file with a line such as: on critical paths, a surviving mutant means a missing assertion; add the test, do not lower the threshold.

## How to verify

Run it on one critical file and read the report: surviving mutants should point at real gaps. Then delete an assertion from a test that covers that file and confirm the score drops and the gate fails.

## If declined

The user accepts that tests on critical code may run every line and still miss the bug, and that coverage numbers can hide it.
