# Agent permissions

Slug: `permissions`.

## What it is

The project settings, committed in the repo, that decide what the agent may do without asking: which commands it can run, which files it can read or edit, and which actions always need a human yes. Any harness's form counts (an allow, ask and deny list, an approval policy plus a sandbox, a cloud agent firewall, an extension that gates tool calls), as long as it is committed so every person and every run gets the same limits.

## Why it matters

A steered or confused agent can delete data, force-push over someone's work or read a key and send it out, and only a deny rule stops it (an instruction is advice, a deny rule is a wall: see [../harness-primer.md](../harness-primer.md)).

## How to check

Look in the `permissions` column of [../harnesses.md](../harnesses.md) for each detected harness. This check owns whether dangerous commands and secret-file reads are blocked; `hook-guards` covers them only where the harness's permissions cannot express the block. Then answer:

1. **Committed?** A permission config exists in the repo, not only in the user's home folder.
2. **No bypass by default?** Nothing sets a mode that skips approvals for the whole project: for example `defaultMode: "bypassPermissions"` in Claude Code settings, `approval_policy = "never"` with `sandbox_mode = "danger-full-access"` in Codex, `--dangerously-skip-permissions` or `--yolo` in a committed script or task, or a broad allow such as `Bash(*)`. A bypass inside a throwaway container or CI sandbox with no secrets is acceptable if it is written down; anywhere else it is a finding.
3. **Secrets denied?** Reads of `.env*`, key files (`*.pem`, `*.key`, `id_*`), cloud credential files and secret folders are denied.
4. **Destructive commands denied or gated?** `rm -rf` outside the workspace, `git push --force`, `git reset --hard` on shared branches, dropping or truncating databases, deploy and release commands, and anything that touches production.
5. **Risky actions ask first?** Migrations, lockfile changes, infra config, CI workflow edits, installing new dependencies.
6. **Network and sandbox?** Where the harness supports it, network access is limited and the agent runs sandboxed to the workspace.

- present: 1, 2, 3 and 4 hold, and 5 and 6 are covered where the harness supports them.
- weak: a committed config exists but misses secret files or destructive commands, or allows too broadly (a wildcard allow on a shell or a whole tool), or the only config is a doc telling each person to set it on their own laptop.
- missing: no committed permission config for any detected harness, or a committed project-wide bypass mode.

## How to add or fix

Write the config in the harness's own format, in the project-level file, and keep it small. The shape is the same everywhere:

- **deny:** secret files, destructive commands, production commands.
- **ask:** migrations, lockfiles, infra and CI files, new dependencies, `git push`.
- **allow:** only the repo's own check, test, lint, format and build commands, so the agent is not stopped on every routine step.

An example (Claude Code shown, `.claude/settings.json`). Check the exact rule syntax against the current docs from the best practices lookup before you write it, since the syntax has changed over time. In path rules, `./path` resolves against the current folder, so use `/path` for the project root and unanchored globs for secrets, which then match in any folder:

```json
{
  "permissions": {
    "allow": ["Bash(npm run check)", "Bash(npm test:*)", "Bash(npm run lint:*)"],
    "ask": ["Bash(git push:*)", "Bash(npm install:*)", "Edit(/migrations/**)", "Edit(/.github/workflows/**)"],
    "deny": ["Read(.env)", "Read(.env.*)", "Read(*.pem)", "Bash(rm -rf:*)", "Bash(rm -fr:*)", "Bash(git push --force:*)", "Bash(git push -f:*)", "Bash(git reset --hard:*)"]
  }
}
```

Bash deny rules match command prefixes only, and do not catch every spelling (`git push origin main --force`, `rm -r -f`, commands inside `sh -c`). Pair them with a `hook-guards` pre-action hook or the harness sandbox for anything that must hold.

For Codex, the same intent is a project `config.toml` with an approval policy that asks for anything outside the workspace and a `workspace-write` sandbox. For other harnesses, use the lookup to find the current form. If a harness has no project-level permission settings, say so in the report and fall back to `hook-guards` where hooks exist.

Rules for applying this check:

- Only ever make the settings stricter, or swap a broad allow for a narrow one. Never add a bypass mode or a wildcard allow, even if the user's own config has one.
- Never add allow rules beyond the repo's own check, test, lint, format and build commands, and derive those from the repo's real commands, not from a generic list.
- Keep personal preferences out of the shared file. Most harnesses have a local, gitignored settings file for that; point the user to it.
- If a deny rule could break a workflow the team relies on (a script that needs `.env`), say so in the plan block and let the user decide.
- Apply this block last, because it changes the running agent's own settings.

## How to verify

1. Parse the file (`node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'))"`, or the TOML equivalent).
2. Read it back and confirm each deny and ask rule matches the paths and commands that really exist in this repo.
3. Ask the user to try one command that should now be blocked, in a fresh session, and one that should be allowed. You cannot fully test your own permission settings from inside the session that runs under them.

## If declined

The user accepts that the agent's reach is limited only by the instructions it reads and by each person's local settings, and that a steered or confused agent can run destructive commands or read secrets without being stopped.
