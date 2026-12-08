# Code formatter

Slug: `format`.

## What it is

A tool that rewrites code into one fixed style (spacing, line breaks, quotes, import order) with no choices left to the person or the agent, with its config committed and a check mode that fails on unformatted code. Any ecosystem's formatter counts, plus an `.editorconfig` for the basics.

## Why it matters

Without a formatter, an agent's diff mixes real changes with style changes, so reviewers read noise to find the logic and parallel agents fight over the same lines.

## How to check

Look for a formatter and its config: Prettier (`.prettierrc*` or `prettier` in `package.json`), Biome (`biome.json`), Black or Ruff format (`[tool.black]`, `[tool.ruff.format]` in `pyproject.toml`), gofmt or gofumpt (Go needs no config; gofmt is the standard), rustfmt (`rustfmt.toml`), google-java-format, palantir-java-format or Spotless (in `build.gradle*` or `pom.xml`), ktlint or ktfmt, `dotnet format`, php-cs-fixer (`.php-cs-fixer.php`) or Laravel Pint (`pint.json`), RuboCop or Standard, `mix format` (`.formatter.exs`), clang-format (`.clang-format`), shfmt, `terraform fmt`, and `.editorconfig`. Then find the check-mode command and run it on the clean tree: `prettier --check .`, `biome format`, `black --check .`, `ruff format --check`, `test -z "$(gofmt -l .)"` (plain `gofmt -l .` always exits 0, it only lists files), `cargo fmt --check`, `spotless:check`, `dotnet format --verify-no-changes`, `php-cs-fixer fix --dry-run`, `mix format --check-formatted`. Check that the `check-command` runs it.

- present: a formatter config is committed (or the language has one standard style), and the check-mode command passes on a clean checkout. Whether the check command runs it is judged under `check-command`, not here.
- weak: a formatter is set up but has no check mode, or the tree is not formatted today, or it covers only some of the main languages. Name which.
- missing: no formatter for the main language.

Whether CI runs it is judged under `ci`.

## How to add or fix

Use the formatter that is standard for the stack, with its defaults. Defaults avoid a style debate. Commit its config and an `.editorconfig`. Add two scripts, one that writes (`format`) and one that checks (`format:check`). Then:

- Add `format:check` to the `check-command`.
- Add the formatter to the pre-commit hook on staged files only, so it stays fast (see `pre-commit`).
- Add one line to the commands block of the instruction file: "Format: `<command>`."

The first run on an existing repo touches many files. Do it in its own commit with nothing else in it, and suggest adding that commit's SHA to `.git-blame-ignore-revs` so `git blame` stays useful. Ask the user before you run it, since it causes merge conflicts for open branches. Tell them in the plan block.

## How to verify

1. Run the check-mode command on the clean tree. It must exit zero.
2. Mis-format one line in a scratch change, run the check, confirm it fails and names the file. Revert.
3. Confirm the `check-command` (and the hook, if there is one) call the same command.

## If declined

The user accepts that agent diffs will carry style noise, and that review time goes to formatting instead of logic.
