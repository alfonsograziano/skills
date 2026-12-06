# Scripts for common jobs

Slug: `cli-scripts`.

## What it is

Named, runnable entry points for the jobs a developer does again and again: set up the project, run it, seed data, run migrations, reset the database, generate code, cut a release. Any ecosystem's form counts, from a task runner to a plain folder of shell scripts. For when a job belongs in a script and when in a skill, see [../harness-primer.md](../harness-primer.md).

## Why it matters

Without a script, the agent rebuilds each job from prose and gets the order or flags wrong. One named command works the same for the agent, a human and CI.

## How to check

Look in the places these commands live: `scripts` in `package.json`, a `Makefile`, a `justfile`, a `Taskfile.yml`, `[tasks]` in `mise.toml`, a `Rakefile` or `bin/` scripts in Ruby, `invoke`, `nox` or `tox` in Python, Gradle or Maven tasks on the JVM, cargo aliases or an `xtask` crate in Rust, `scripts` in `composer.json` for PHP, a `dotnet tool` or project script in .NET, and `scripts/`, `bin/`, `tools/` and `hack/` folders anywhere. Also read the CI workflows: steps that CI runs inline are often jobs that deserve a script.

Then list the common jobs this repo actually has: setup, run or dev server, seed, migrate, reset db, generate (code, types, clients), release or publish. Skip the ones that do not apply (a library has no seed or migrate). For each job that applies, ask: does one named command do it, and does that command still work?

- present: every common job that applies has a named command, and each one you can safely run works on a clean checkout.
- weak: some jobs exist only as prose steps in the README or as inline CI steps; or a named script is broken or out of date. Name each gap.
- missing: no task runner and no scripts; every job is typed by hand from docs.

Whether the instruction set names these commands is judged under `agents-commands`. The one command that runs every check is judged under `check-command`.

## How to add or fix

Use the task runner the repo already has. If there is none, pick the one native to the stack (`package.json` scripts for Node, a `Makefile` or `justfile` for most others). Do not add a second task runner next to an existing one.

For each missing job, turn the steps from the README, the CI config or the team's habits into a script. Keep each script short, make it fail fast (`set -euo pipefail` in shell), make it safe to run twice, and print what it does. A sketch for a `justfile`:

```just
setup:
    <install command>
    cp -n .env.example .env || true
    <migrate command>
    <seed command>

dev:
    <run command>

db-reset:
    <drop and recreate the local database only>
    just setup
```

Scripts that touch shared or production data (release, deploy, migrate against a remote database) must not be callable by accident. Make them ask, require an explicit flag, or leave them to CI, and list them in the ask-first tier of the boundaries.

When the repo talks to an in-house HTTP API by hand (curl lines in docs, a Postman collection), wrap the few calls the team needs in a small CLI and bundle it with a skill that says when to use each command.

If a job needs preconditions or judgment, write a skill that calls the script and states the preconditions and the order of steps. Naming the new commands in the instruction set is the fix for `agents-commands`; add it to the plan there.

## How to verify

Run each new or fixed script that is safe to run locally (setup, dev for a few seconds, generate, db-reset against the local database). Each must exit 0 on a clean checkout. Run `make help`, `just --list` or the equivalent to confirm the targets show. Do not run release or deploy scripts; check them by reading and with a dry-run flag if one exists.

## If declined

The user accepts that the agent rebuilds each common job from prose in every session, in the wrong order some of the time, and that humans, agents and CI may each do the job a little differently.
