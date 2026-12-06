# Third-party skill trust

Slug: `skill-trust`.

## What it is

The rules for skills the team did not write (copied from a public repo, installed from a marketplace or plugin, or pulled in as a submodule): each one is vendored or pinned, arrives through a PR so a human reads it, and cannot trigger a side effect on its own. Any harness's skill, command or plugin format counts.

## Why it matters

A skill loads when the model thinks the task matches and often ships scripts the agent runs, so an unread or silently updated one can steer the agent or run code with its permissions without anyone asking for it.

## How to check

Look in the `skills and commands` column of [../harnesses.md](../harnesses.md) for each detected harness, plus any plugin or marketplace entries in the harness settings. Tell team-written skills apart from third-party ones (a `source` or license line, a submodule, a vendor folder, a commit that says "add skill from").

For each third-party skill:

1. **Pinned or vendored.** It is copied into the repo, or pinned to a tag or commit SHA. A plugin entry or submodule that follows a branch is not pinned.
2. **Arrived through review.** `git log --follow <path>` shows it came in through a PR or a reviewed commit, not a direct push.
3. **Side effects fenced.** Skills that deploy, send, publish or delete are set to run only when the user invokes them, not when the model decides (check the current docs for the field each harness uses, for example a frontmatter flag that turns off model triggering), and the commands they run are also gated by `permissions`.
4. **Scripts read.** Bundled scripts were read for network calls (`curl`, `wget`, `fetch`, `requests`, `http`) and for writes outside the workspace.

A key or token found in a skill is judged under `secrets-hygiene`: record `path:line` and the kind of secret, never the value, and report it there.

- present: 1 to 4 hold for every third-party skill.
- weak: some third-party skill is unpinned, came in without review, has a side effect the model can trigger, or ships scripts with unexplained network calls.
- missing: no third-party skill is pinned or vendored; each follows a branch, `latest` or a marketplace default.

## How to add or fix

- **Pin or vendor.** Copy the skill into the repo with a short header noting its source and the commit it came from, or pin the submodule or plugin entry to a SHA. Vendoring is simpler to review; pinning is simpler to update. Let the user choose.
- **Review path.** The skills folders are harness files, so routing them to a human is part of the `harness-owner` fix.
- **Fence side effects.** Mark deploy, send and delete skills as user-invoked only, in the harness's own format, and make sure the commands they run are in the `ask` or `deny` list of `permissions`.
- **Read the scripts.** Grep bundled scripts for network calls and writes outside the workspace. List what you found in the plan block so the user can decide.
- Add one line to the agent instruction file: "Install new skills only through a PR; never run a skill's script you have not read."

## How to verify

1. Every third-party skill shows a pinned SHA or a vendored source note.
2. The network-call grep returns nothing unexplained on the skill folders.
3. In a fresh session, a side-effect skill does not run when the user describes its task loosely, and does run when invoked by name.

## If declined

The user accepts that outside skills can change without review and can steer the agent or run code with its permissions, including actions with side effects.
