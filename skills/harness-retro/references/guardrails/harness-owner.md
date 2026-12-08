# Harness owner

Slug: `harness-owner`.

## What it is

A named owner, a person or a team, who reviews changes to the harness files: the instruction file, scoped rules, skills and commands, the MCP server list, permission settings, hooks, custom agents, and the LLM review prompt. Code-owner entries on any code host count, and so does a line in the instruction file or contributing guide that names the owner.

## Why it matters

Without an owner, anyone can add a rule, widen a permission or add an MCP server unreviewed, and the agent follows whatever contradictory mix is left.

## How to check

Read the code-owners file (`.github/CODEOWNERS`, `CODEOWNERS` or `docs/CODEOWNERS` on GitHub; the same file on GitLab; required reviewers in Azure DevOps or Bitbucket). For each detected harness, list the harness paths that exist in this repo: look in the `instruction file it loads`, `scoped rules`, `skills and commands`, `hooks`, `permissions`, `MCP config` and `custom agents` columns of [../harnesses.md](../harnesses.md), and add the LLM review prompt wherever it lives. Check that each path matches an entry. A wildcard `*` owner covers them only if it is a real team, not the whole org. If there is no code-owners file, look for an owner named in the instruction file, `CONTRIBUTING.md` or the docs.

Sensitive product paths, CI workflow paths and the code-owners file itself are judged under `review-paths`, not here.

- present: every harness path that exists has a named owner, through code-owner entries or a written line that names them.
- weak: an owner exists for some harness paths but not others (often the MCP config, hooks or the review prompt), or the only owner is a catch-all wildcard.
- missing: no code-owner entry and no written line names anyone for the harness files.

## How to add or fix

Ask the user who should own the harness. Then add code-owner lines for the harness paths that exist in this repo, using the real paths you found, for example:

```
/AGENTS.md               @<org>/<harness-owners>
/<instruction file>      @<org>/<harness-owners>
/<harness folder>/       @<org>/<harness-owners>
/<MCP config file>       @<org>/<harness-owners>
/<review prompt file>    @<org>/<harness-owners>
```

For Claude Code, `<instruction file>` is `CLAUDE.md`, `<harness folder>` is `.claude/` and `<MCP config file>` is `.mcp.json` (Claude Code shown). Editing the code-owners file changes who must approve PRs, and it only blocks merges when branch protection requires code-owner review. This is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

If the team does not use code owners, add one line to the instruction file: "The harness files (this file, rules, skills, MCP config, permissions, hooks, review prompt) are owned by <owner>; ask them before you change these files."

For organizations with many repos, shared rules and skills are easier to keep in one place as a versioned, pinned dependency (a package, a git submodule or a harness plugin) than copied into each repo. Mention it as an option; it is not needed to pass this check.

## How to verify

On GitHub, check that the file has no errors with `gh api repos/<owner>/<repo>/codeowners/errors`. Confirm each harness path matches an entry. The routing itself is proven on the next PR that touches a harness file: the named owner should be requested as a reviewer.

## If declined

The user accepts that nobody reviews changes to the instructions, permissions and tools the agent runs with, and that the harness will grow and drift until it contradicts itself.
