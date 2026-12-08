# Harness plan: <repo>

**Written:** <date> · **Picked:** <slugs, in the order below>

This is what will change, block by block, in the order it will be applied. Edit anything you want: change a command, cut a step, or delete a whole block to skip that slug. Nothing changes in the repo until you say "go". "Go" approves the project changes and project dependencies below. Machine-wide installs and shared settings are asked about one by one before they run.

---

## `<slug>`: <short title>

- **Change:** <what will be added or changed, in one or two sentences>
- **Files:** <each file created or edited>
- **Project dependencies:** <dev dependencies added to the repo, or "none">
- **Machine-wide installs:** <exact commands that install outside the repo, or "none"; each one gets its own yes before it runs>
- **Shared settings:** <exact command or settings path for branch protection, required checks, org or code-host settings, or "none"; each one gets its own yes>
- **Details:** <the exact lines, config or outline: the AGENTS.md lines word for word, the workflow, the hook>
- **Verify:** <the command that proves it works, and what a pass looks like>
- **Undo:** <how to take it back>
- **Depends on:** <slugs that must be applied first, or leave the line out>
