# Linter and static analysis

Slug: `lint`.

## What it is

A tool that reads the code without running it and flags bugs, risky patterns and broken conventions: unused variables, unreachable code, a missing `await`, a shadowed name. One is needed for each main language in the repo, it must pass on a clean checkout, and any ecosystem's linter counts.

## Why it matters

A linter catches in seconds the mistakes agents make often (an import that does not exist, a forgotten `await`, a banned pattern), and every convention a lint rule enforces is one less instruction line the agent may skip.

## How to check

List the main languages (by file count or by what the build compiles). For each one, look for a linter and its config: ESLint (`eslint.config.*`, `.eslintrc*`), Biome (`biome.json`), oxlint (`.oxlintrc.json`), Ruff (`[tool.ruff]`, `ruff.toml`), flake8 (`.flake8`, `setup.cfg`), pylint (`[tool.pylint]`), golangci-lint (`.golangci.yml`) or `go vet` and staticcheck, Clippy (`clippy.toml`, `[lints]` in `Cargo.toml`), RuboCop or Standard (`.rubocop.yml`), Checkstyle, PMD, SpotBugs, Error Prone or detekt (`checkstyle.xml`, `detekt.yml`), PHPStan, Psalm or PHP_CodeSniffer (`phpstan.neon`, `psalm.xml`), the Roslyn analyzers for .NET (`.editorconfig` severities, `Directory.Build.props`), Credo (`.credo.exs`), Perl::Critic, clang-tidy or cppcheck, SwiftLint. For the files around the code: shellcheck (`.shellcheckrc`), hadolint (`.hadolint.yaml`), actionlint, and markdownlint or Vale in docs-heavy repos. Then find the lint command, run it on the clean tree (it is read-only and usually fast), and check that the `check-command` runs it.

- present: each main language has a linter, the config is committed, and the lint command passes on a clean checkout. Whether the check command runs it is judged under `check-command`, not here.
- weak: a linter exists but fails on a clean checkout (with many errors nobody fixes), or covers only one of several main languages, or most rules are turned off. Name which.
- missing: no linter for the main language. Say where you looked.

Whether CI runs it is judged under `ci`.

## How to add or fix

Use the linter most common for this stack, with its recommended preset, and commit the config. Add a `lint` script to the manifest or task runner, then add it to the `check-command`, to the pre-commit hook on staged files (see `pre-commit`), and to the commands block in the instruction file.

When a legacy repo has many errors, do not leave the linter off and do not turn rules off until it passes. Block new errors first:

- ESLint: lint only changed files, or use bulk suppressions where the version supports them; check the current docs.
- Ruff and flake8: a per-file ignore list generated from today's errors, or `ruff check --add-noqa` once.
- PHPStan, Psalm, detekt, RuboCop: their baseline file (`phpstan-baseline.neon`, `--set-baseline`, `detekt-baseline.xml`, `.rubocop_todo.yml`).
- golangci-lint: `new-from-rev` or `new-from-merge-base` to report only new issues.

Commit the baseline, and say in the plan block that it should shrink over time and never grow.

When the repo has a convention written in the instruction file that a lint rule can enforce (a banned import, a naming rule), propose the rule and remove the instruction line once the rule is on.

## How to verify

1. Run the lint command on the clean tree. It must exit zero.
2. Add an obvious problem in a scratch change (an unused variable, a banned import), run lint, confirm it fails and names the file and line. Revert.
3. Confirm the `check-command` (and the hook, if there is one) call the same lint command.

## If declined

The user accepts that common mistakes and banned patterns are caught only by review, and that conventions live only as instructions the agent may skip.
