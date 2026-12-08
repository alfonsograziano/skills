# Agent permissions

Slug: `permissions`.

## What it is

The agent's permission settings, as far as the repo can show them. This check judges two things only: that nothing committed switches the agent's approvals off, and that the agent cannot read secret files. Any harness's form counts (an allow, ask and deny list, an approval policy plus a sandbox, a cloud agent firewall, an extension that gates tool calls).

It is a nice-to-have on purpose. Most teams set permissions in each person's user settings, which this audit cannot see, and interactive agents already ask before running commands by default. So a repo with no permission config at all is not a serious gap. A committed bypass is, because it switches those defaults off for everyone who clones the repo.

## Why it matters

- **A committed bypass** (a bypass mode, a wildcard allow, `--yolo` in a script) means every agent in this repo runs commands with no human yes, including ones run by people who never chose that.
- **Secret-file reads** put real keys into the agent's context and its transcripts, where `secret-scan` never looks. A deny rule is the only thing that stops the read (an instruction is advice, a deny rule is a wall: see [../harness-primer.md](../harness-primer.md)).

## How to check

Look in the `permissions` column of [../harnesses.md](../harnesses.md) for each detected harness, and grep committed scripts, task-runner targets and docs for bypass flags. Then answer:

1. **No committed bypass?** Nothing in the repo sets a mode that skips approvals for the whole project: for example `defaultMode: "bypassPermissions"` in Claude Code settings, `approval_policy = "never"` with `sandbox_mode = "danger-full-access"` in Codex, `--dangerously-skip-permissions` or `--yolo` in a committed script or task, or a broad allow such as `Bash(*)`. A bypass inside a throwaway container or CI sandbox with no secrets is fine if it is written down; agents in CI are judged under `ci-agents`.
2. **Secret reads denied?** Where the repo has or expects secret files (`.env*`, `*.pem`, `*.key`, `id_*`, cloud credential files), a committed setting denies the agent reads of them. If the repo has no secret files of any kind and none are expected, this item holds.

- present: 1 and 2 hold.
- weak: no committed bypass, but secret-file reads are not denied (including when there is no permission config at all).
- missing: a committed bypass mode or wildcard allow.

Do not record a finding for destructive commands (`rm -rf`, `git push --force`) or for a missing ask list. Interactive agents already ask before running them, so they are not worth a scored check. Offer them as an optional extra in the plan block only if the user asks for a stricter setup.

## How to add or fix

- **A committed bypass:** remove it, or move it into the throwaway container or CI job that needs it and write down why. If someone on the team relies on it, the user decides; never remove it silently.
- **Secret reads:** add deny rules for the secret files this repo really has, in the harness's own project-level file. Keep the file small: deny the secret files, and allow only the repo's own check, test, lint, format and build commands if the team wants fewer prompts.

An example (Claude Code shown, `.claude/settings.json`). Check the exact rule syntax against the current docs from the best practices lookup before you write it, since the syntax has changed over time. In path rules, `./path` resolves against the current folder, so use `/path` for the project root and unanchored globs for secrets, which then match in any folder:

```json
{
  "permissions": {
    "allow": ["Bash(npm run check)", "Bash(npm test:*)", "Bash(npm run lint:*)"],
    "deny": ["Read(.env)", "Read(.env.*)", "Read(*.pem)", "Read(*.key)"]
  }
}
```

For Codex, the same intent is a project `config.toml` with an approval policy that asks for anything outside the workspace and a `workspace-write` sandbox. For other harnesses, use the lookup to find the current form. If a harness has no project-level permission settings, say so in the report and block secret reads with a `hook-guards` pre-action hook where hooks exist.

Rules for applying this check:

- Only ever make the settings stricter, or swap a broad allow for a narrow one. Never add a bypass mode or a wildcard allow, even if the user's own config has one.
- Never add allow rules beyond the repo's own check, test, lint, format and build commands, and derive those from the repo's real commands, not from a generic list.
- Keep personal preferences out of the shared file. Most harnesses have a local, gitignored settings file for that; point the user to it.
- If a deny rule could break a workflow the team relies on (a script that needs `.env`), say so in the plan block and let the user decide.
- Apply this block last, because it changes the running agent's own settings.

## How to verify

1. Parse the file (`node -e "JSON.parse(require('fs').readFileSync('.claude/settings.json','utf8'))"`, or the TOML equivalent).
2. Read it back and confirm each deny rule matches secret files that really exist or are expected in this repo, and that no bypass is left.
3. Ask the user to try reading `.env` in a fresh session and confirm it is refused. You cannot fully test your own permission settings from inside the session that runs under them.

## If declined

The user accepts that secret files are protected only by each person's local settings, and, if a bypass stays committed, that everyone who clones the repo runs the agent without approvals.
