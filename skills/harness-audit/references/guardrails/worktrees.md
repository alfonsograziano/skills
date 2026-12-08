# Parallel agents in worktrees

Slug: `worktrees`.

## What it is

A way to run several agents on the same repo at the same time without them stepping on each other: each agent works in its own git worktree (a second checkout on its own branch, in its own folder) and owns a separate set of files. Any form counts: a script, a task-runner target, a skill, a doc section, or the harness's own built-in worktree support.

## Why it matters

Parallel agents in one checkout overwrite each other's edits and fight over ports, and an agent in a bare worktree wastes its first minutes on a missing `.env` or missing dependencies, or "fixes" them by inventing config.

## How to check

Ask whether agents run in parallel here (the user says so, the harness config enables it, or `git branch -a` shows many agent branches at once). If not, the check is `n-a`. Then look for a helper and read what it covers: `git worktree list`, scripts or targets with `worktree` or `wt` in the name (`scripts/worktree.sh`, `bin/new-agent`, `make worktree`, `just wt`, `npm run wt`), a `.worktreeinclude` file or an env-copy step, a skill, and any worktree section in the instruction file. Some harnesses and desktop apps create and clean up worktrees for you; check the current docs for each detected harness (see [../harnesses.md](../harnesses.md)). Plain `git worktree add` with a written checklist also counts.

The helper or doc should cover five things:

1. **Create** the worktree on a new branch.
2. **Copy ignored env files** into it (a `.worktreeinclude` list or a copy step), never commit them.
3. **Install dependencies** with the repo's normal setup command.
4. **Pick free ports** so two dev servers or databases do not collide.
5. **Clean up** the worktree and its branch when the work is merged or dropped.

It should also say that each agent owns its own files, and that one person can review about 3 to 5 parallel agents before review becomes the bottleneck.

- present: a helper or doc covers all five steps and the file ownership rule.
- weak: a helper or doc exists but skips env files, ports or cleanup, or nothing says who owns which files. Name what is missing.
- missing: agents run in parallel and there is no helper, no doc and no built-in worktree support in use.

## How to add or fix

Prefer the harness's built-in worktree support if it has one, and add only what it does not cover (usually env files and ports). Otherwise add a small script and point to it from the instruction file. A sketch:

```bash
#!/usr/bin/env bash
# usage: scripts/worktree.sh <name>
set -euo pipefail
name="$1"; dir="../$(basename "$PWD")-$name"
git worktree add -b "agent/$name" "$dir"
while read -r f; do [ -f "$f" ] && cp "$f" "$dir/$f"; done < .worktreeinclude
cd "$dir" && <install command>
echo "PORT=$(( 3000 + RANDOM % 1000 ))" >> .env.local   # or the repo's own port scheme
```

Add a `.worktreeinclude` with the ignored files a worktree needs (for example `.env.local`), a cleanup line (`git worktree remove <dir> && git branch -d agent/<name>`), and one line in the instruction file: "Parallel agents: run `scripts/worktree.sh <name>`; each agent owns its own files; remove the worktree when merged." Make sure the copied env files stay gitignored in the new folder.

## How to verify

Run the helper with a test name, then run the check command inside the new worktree; it must pass. Start the dev server in both checkouts at once and confirm the ports differ. Run the cleanup step and confirm `git worktree list` no longer shows it.

## If declined

The user accepts that parallel agents can overwrite each other's work and waste time on missing env files and port clashes, and that old worktrees and branches will pile up.
