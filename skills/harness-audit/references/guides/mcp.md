# MCP servers and outside systems

Slug: `mcp`.

## What it is

The way the agent reaches systems outside the repo: a database, the issue tracker, a browser, library docs, logs and metrics, a cloud account. Two forms count: an MCP server in a committed config, or a mature CLI (`gh`, `glab`, `psql`, `aws`, `gcloud`, `kubectl`, a vendor CLI) plus a skill that says when and how to use it.

## Why it matters

Without access, the agent guesses what it could look up (a table's columns, a ticket's text, a library's current API) or asks the human to copy and paste.

## How to check

Read config files only. Never start an MCP server from the repo's config during the audit: a committed config can run any command.

A system the detected harnesses already provide built in (for example a browser tool that ships with the agent) is covered when the instruction file says to use it for that job; if the instruction file is silent, it is a `weak` gap here, not `missing`. If every needed system is built in, the check is `n-a`. Built in means in the form the team actually runs: the Claude Code CLI has no browser of its own while the desktop app does, and an IDE agent may ship tools its CLI lacks. When the repo does not show which form the team uses and it changes the answer, mark the slug pending and ask in Phase 4.

First find which outside systems the agent needs, from the code and docs (a database driver, a tracker linked in the PR template, a UI, a cloud SDK) and from the user's answers. Then look in the `MCP config` column of [../harnesses.md](../harnesses.md) for each detected harness, and for CLIs plus skills that cover the same systems.

For each needed system, answer:

1. **Covered?** A server in a committed config, or a CLI plus a skill, reaches it.
2. **Stated use case?** It is clear what each server is for (a comment, a doc, or the instruction file). A server nobody can explain is a finding.
3. **Shared?** The access works for every team member from committed files, not only from one person's user-level config.

- present: every needed system is covered, each server has a stated use case, and the access is committed.
- weak: a needed system has no access; or a server has no clear use; or access depends on one person's local config. Name each.
- missing: the agent needs outside systems and has no committed server and no CLI plus skill for any of them.

Judged elsewhere, not here:

- A literal token or password in a committed MCP config is judged under `secrets-hygiene`. If you see one, record `path:line` and the kind of secret, never the value, and point to `secrets-hygiene`.
- Where a server comes from, its version pin, its token scope and its tool allow or deny list are judged under `mcp-trust`.
- How many tools the servers add to every session is judged under `context-budget`.

## How to add or fix

Prefer a mature CLI plus a skill when one exists; when to pick MCP instead is in [../harness-primer.md](../harness-primer.md). Useful servers by need:

- UI work: browser automation (for example Playwright MCP) so the agent can see and click the page.
- Database: a read-only connection, ideally to a replica or a local copy.
- Issue tracker: read the ticket and its comments.
- Library docs: a docs lookup server (for example Context7) so the agent reads the current API, not its memory.
- Observability: read logs, traces and errors.

A shape for a committed config (Claude Code `.mcp.json` shown; check the current docs for each harness's file, syntax and env var form):

```json
{
  "mcpServers": {
    "<name>": {
      "command": "<launcher>",
      "args": ["<package>@<pinned-version>"],
      "env": { "DATABASE_URL": "${<READ_ONLY_DB_URL>}" }
    }
  }
}
```

Tokens come from env vars or input prompts, never from the committed file. Add one line per server to the instruction file: what it is for and when not to use it. If the team writes its own server, each tool needs an action-verb name, a description that says what it does, when to use it and when not, and what it returns; small outputs; and no two tools that do the same job.

Creating tokens, OAuth apps or read-only database users is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

## How to verify

Parse each config file. After the fix, and only for servers the plan added or the user approved, start the harness and confirm each server connects and lists its tools; for a custom server, use MCP Inspector to call each tool once. Ask the agent one real question that needs the system (the columns of a table, the text of a ticket) and check it answers from the server or CLI, not from a guess.

## If declined

The user accepts that the agent guesses what it could look up in the database, the tracker, the browser or the library docs, or that access stays on one person's machine.
