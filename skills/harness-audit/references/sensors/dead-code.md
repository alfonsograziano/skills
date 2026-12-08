# Dead code detection

Slug: `dead-code`.

## What it is

A tool that finds unused files, unused exports and functions, and dependencies listed in the manifest that nothing imports. Any ecosystem's form counts. Many linters catch unused locals and imports, but not unused files or packages, so a linter alone is not this check.

## Why it matters

Agents leave the old helper next to the new one after a refactor. The next agent reads that code, treats it as live, and copies its pattern or fixes bugs in it.

## How to check

Look for knip (`knip.json` or a `knip` key in `package.json`; ts-prune in older repos, which is in maintenance mode) for JS/TS, vulture in the pre-commit config or `pyproject.toml` (Python), `deadcode` or the staticcheck `unused` check in `.golangci.yml` (Go), cargo-udeps (needs a nightly toolchain) or cargo-machete in CI (Rust), debride (Ruby), the PMD unused rules (Java). Check whether it runs in the check command or CI, and whether it fails.

- present: a dead code check runs in CI or the check command and fails on new unused files, exports or dependencies.
- weak: it exists but only reports, with a backlog nobody reads, or covers only unused dependencies.
- missing: no dead code tool is configured anywhere in the repo.

## How to add or fix

Run the tool once and show the user the count. On legacy code, start report-only, then fail only on new findings: keep the current list as a baseline or an ignore file, and block anything new. Examples:

```sh
npx knip
vulture <src> --min-confidence 80
cargo machete
```

Never delete what the tool reports without checking it first. Code loaded by reflection, plugins, public library exports and files used only by scripts can look unused and are not.

Tune the config for entry points the tool cannot see (CLI scripts, framework conventions, files loaded by name) before you trust the result. Add it to the check command and CI. Add one line to the instruction file: when you replace code, delete the old code and any dependency it alone used.

## How to verify

Run the tool on the current tree: it passes against the baseline. Then add an unused exported function in a scratch change and confirm it is reported as new.

## If declined

The user accepts that dead code builds up after each refactor, and that agents will read it, copy it and maintain it as if it were live.
