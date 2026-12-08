# Reproducible dev environment

Slug: `dev-env`.

## What it is

A way to bring a fresh checkout to a working state the same way every time: the right tool versions, the services the app needs, and the setup steps, done by a file or a script rather than by memory. Any ecosystem's form counts, from a devcontainer or Nix flake to version files plus a setup script.

## Why it matters

An agent in a fresh worktree, container or cloud sandbox starts from nothing, so without a working setup path it installs the wrong versions, skips a service, and may change code or tests to work around a broken environment.

## How to check

Look for these files: a devcontainer (`.devcontainer/devcontainer.json`), a Nix flake (`flake.nix`) or `shell.nix`, Docker Compose for databases and queues (`compose.yaml`, `docker-compose.yml`), version files (`.tool-versions` for asdf, `mise.toml`, `.nvmrc`, `.node-version`, `.python-version`, `.ruby-version`, `rust-toolchain.toml`, the `toolchain` line in `go.mod`, `global.json` for .NET, the Gradle or Maven wrapper), a setup script (`scripts/setup`, `bin/setup`, `make setup`, `just setup`), and seed data. For cloud agents, look for their setup file: a devcontainer, `copilot-setup-steps.yml` for the Copilot coding agent, or the environment setup script for Codex cloud (check the current docs). Then answer:

1. **Versions pinned?** The runtime and key tools have a version file, and it matches what CI uses (compare with the CI setup steps).
2. **Services covered?** If the app needs a database, cache or queue, a Compose file, devcontainer or script starts it.
3. **One setup path that works?** A script or a short documented list of steps gets from clone to passing tests. Read it and trace each step against the repo.
4. **Cloud agents?** If a cloud agent is detected (a Copilot setup file, Codex cloud, a remote devcontainer), it has a setup file that installs the same things.

- present: 1, 2 (if services are needed) and 3 hold, and 4 holds where a cloud agent is used.
- weak: versions are not pinned or differ from CI; or setup steps exist only as prose that no longer matches the repo; or a service has to be started by hand with no doc; or a cloud agent has no setup file. Name each.
- missing: no version files, no setup script, and no setup docs that work.

Whether the instruction set names the setup command is judged under `agents-commands`. If setup needs a secret, it should read it from an env file built from an example; that is judged under `secrets-hygiene`.

## How to add or fix

Build on what exists. If the team already uses mise, asdf, Nix or a devcontainer, extend it; do not add a second system.

1. Pin versions in the file the stack expects, matching CI. If CI pins a different version, ask the user which one is right before you change either.
2. Put services in a Compose file (or the devcontainer), with pinned image tags and a health check.
3. Write one setup script that installs dependencies, copies the example env file if `.env` is missing, starts services, runs migrations and seeds. Make it safe to run twice. Expose it through the task runner (see `cli-scripts`).
4. Have the pre-commit hook installed by this script if the repo has one (see `pre-commit`).
5. For a cloud agent, add its setup file and make it call the same script, so local, cloud and CI share one path.

A minimal `scripts/setup`:

```sh
#!/usr/bin/env bash
set -euo pipefail
<version manager install, for example: mise install>
<dependency install command>
[ -f .env ] || cp .env.example .env
docker compose up -d --wait
<migrate command>
<seed command>
```

Naming the setup command in the instruction set is the fix for `agents-commands`; add it to the plan there.

## How to verify

Run setup on a clean checkout: a new worktree (`git worktree add`), a fresh container, or `devcontainer up` if the CLI is there. Then run the check command. Both must pass with no manual step. Compare the versions the setup installed with the versions in CI. For a cloud agent setup file, say that it is proven only on the next cloud agent run, and tell the user what to look for in its log.

## If declined

The user accepts that every fresh checkout, worktree or cloud run may set itself up differently, and that the agent will spend time on environment failures and may change code to work around them.
