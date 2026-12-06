# External docs and tickets

Slug: `docs-external`.

## What it is

Many teams keep their docs and tickets outside the repo (an issue tracker, a wiki, a shared drive, a notes app). This check asks whether the agent can read them, through an installed CLI or an MCP server; any system and any form of access counts, as long as every person and every session gets it.

## Why it matters

The ticket holds the acceptance criteria and the wiki holds the design, so an agent that cannot read them works from a one-line summary pasted into the chat and guesses the rest.

## How to check

This check only applies when the user says docs or tickets live outside the repo. The repo cannot tell you that, so the skill asks after the audit and before the report (Phase 4). If they name a place (for example Jira, Confluence, Azure DevOps, Notion, Google Drive, Linear, a GitHub or GitLab wiki, SharePoint, YouTrack, Shortcut):

1. **Look for access in the repo:** MCP config (look in the `MCP config` column of [../harnesses.md](../harnesses.md) for each detected harness), skills or commands that call a CLI, scripts that fetch from the system, and setup docs that explain how to connect.
2. **Look for access on this machine:** is a CLI for the system installed (for example `command -v acli jira az gh glab linear`)? Is an MCP tool for it already connected in the session you are running in?
3. **Try one read-only call** only with a CLI or MCP tool that is already connected in the running session: list one issue, read one page, `gh issue list --limit 1`. Never start an MCP server from the repo's config to test whether it is reachable. Never write, comment or change anything.

Token scope, server source and version pins are judged under `mcp-trust`, not here.

- present: the agent can reach the system with read access, and the setup lives in the repo (committed MCP config, or a skill plus documented CLI setup), so every person and every session gets it.
- weak: access works but only on this machine, or the repo has the config but no setup doc or skill says how to use it. Say it plainly in the report: "The agent can see <system> on your laptop, but a new session or a teammate cannot."
- missing: nothing in the repo gives the agent access to the system and no snapshot of its content is committed. Say it plainly: "You have docs in <system>, but the agent cannot see them."

## How to add or fix

There are two ways out. Offer both and let the user choose.

**Wire up access.** Add an MCP server or a CLI plus a skill.

- MCP: add the server to the committed MCP config of each detected harness. Prefer the vendor's official server. Use environment variables or the harness's secret mechanism for the token, never a literal value. Pin the version and ask for read-only scope, as `mcp-trust` describes.
- CLI plus skill: document how to install and sign in to the CLI in the setup guide (`dev-env`), and add a small skill that names the read commands the agent should use, for example "to read a ticket, run `<cli> issue view <id>`".
- Add one line to the instruction set: where the tickets and docs live and how the agent reads them.

**Copy what the agent needs into the repo.** When access is not possible (policy, no API, no CLI), copy the parts the agent needs into `docs/` as a sanitized, versioned snapshot: a "context lake". Remove names, customer data and secrets. Note at the top of each file where it came from and the date, so the agent knows it can be stale. Link the folder from the instruction set.

Creating tokens, apps or integrations in the outside system is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

## How to verify

1. Run one read-only call through the new path: the CLI command from the skill, or an MCP tool call in a fresh session the user starts.
2. Confirm the committed config holds no literal token (`git grep -nE '(token|secret|password|api[_-]?key)\s*[:=]' -- <config files>`). If you find one, record `path:line` and the kind of secret, never the value; it is judged under `secrets-hygiene`.
3. Ask a fresh session to summarize one real ticket or doc page by id. The answer should come from the system, not a guess.

## If declined

The user accepts that the agent works without the tickets and docs the team relies on, and that someone must paste that context by hand in every session.
