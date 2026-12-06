# One check command

Slug: `check-command`.

## What it is

One command that runs every check the repo has, in one go, and exits non-zero if any of them fails: lint, type check, tests, build, and the scanners that can run on a laptop. It is the single answer to "am I done?", and any ecosystem's form of it counts, whatever it is called.

## Why it matters

When "check" means five commands, the agent forgets one or stops after the tests pass and never sees the lint error; with one command it can say "done" only after one green run.

## How to check

Look in the manifest scripts (`package.json` `scripts`, `composer.json` `scripts`, `pyproject.toml` with `tox.ini` or `noxfile.py`), the task runner (`Makefile`, `justfile`, `Taskfile.yml`, `Rakefile`, `mise.toml` tasks, `xtask/`, a `cargo make` file), and a `scripts/` or `bin/` folder. Common spellings: `make check`, `npm run ci`, `pnpm check`, `just check`, `task check`, `./scripts/check`, `bin/check`, `tox`, `nox`, `mvn verify`, `./gradlew check`, `cargo xtask ci`, `composer check`, `rake ci`, `mix check`, or `dotnet build && dotnet test` wrapped in a script. Read what the candidate runs and compare it with the checks this repo has (tests, lint, types, format in check mode, build, local scanners). Check how the steps are chained: `;` or `|| true` lets a failure through. Run it on the clean tree if the user allowed it.

- present: one command runs every check the repo has, it exits non-zero on any failure, and it passes on a clean tree.
- weak: the command exists but skips checks the repo has (name them), or a failure does not make it exit non-zero (`;` chaining, `|| true`, warnings only), or it fails on a clean tree. Name which.
- missing: no single command; the checks exist only as separate commands, or only inside the CI file. A repo with no checks at all is also `missing`; the plan then adds `tests` and `lint` first.

Whether the instruction set names the command is judged under `agents-commands`. Whether CI calls it is judged under `ci`.

## How to add or fix

Use the task runner the repo already has. Do not add a new tool just for this. Chain the checks so the fast ones fail first: format check, lint, types, tests, build, then the local scanners. An example in `package.json`:

```json
{
  "scripts": {
    "check": "npm run format:check && npm run lint && npm run typecheck && npm test && npm run build"
  }
}
```

The same in a `Makefile`:

```make
.PHONY: check
check:
	<format check command>
	<lint command>
	<type check command>
	<test command>
	<build command>
```

Then wire it into the rest, each under its own check: one line in the commands block of the instruction file, for example "Run `make check` before you say you are done. It must pass." (`agents-commands`); CI calls the same command instead of its own list of steps (`ci`); the pre-commit hook runs only the fast subset if the full command takes more than about 30 seconds (`pre-commit`).

Keep slow scanners that need network or a built image in CI only, and say so in a comment next to the command, so nobody thinks they were forgotten.

## How to verify

1. Run the command on a clean tree. It must pass. If it fails, tell the user before you finish, since fixing the existing failures is a separate decision.
2. Break one thing on purpose in a scratch change (an unused variable, a wrong type), run the command, confirm it exits non-zero and names the problem, then revert.
3. Compare the steps the command runs with the list of checks you found, and confirm none is left out.

## If declined

The user accepts that the agent decides on its own which checks to run before it says it is done.
