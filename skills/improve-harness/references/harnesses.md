# Agent harnesses

The checks in this skill ask about capabilities, not tools. But to judge a check like `agents-file` or `permissions`, you need to know which coding agent the team uses, because each one keeps its files in different places. This file is the map you use to detect the harness. It is a starting point, not the truth: these tools change every few months. After you detect a harness, look up its current official docs (see "Best practices lookup" below) and trust them over this table when they disagree.

## How to detect

1. **Files in the repo.** Walk the signals in the table. Each signal found is evidence that a harness is in use by someone on the team. A repo often has more than one. These are the detected harnesses.
2. **The agent running this skill.** Note it separately. It tells you what this user runs, not what the repo is set up for, so it counts as detected only when the user confirms the team uses it.
3. **When the repo has no signals.** Say so plainly in the report: "I could not tell which coding agent this repo is set up for." Ask the user in the up-front questions, and until they answer, judge the harness-specific checks against the agent running this skill.

Record every detected harness in `state.json` under `harnesses`, with the signal that proved it.

## The map

| harness | signals in the repo | instruction file it loads | scoped rules | skills and commands | hooks | permissions | MCP config | custom agents |
|---|---|---|---|---|---|---|---|---|
| Claude Code | `CLAUDE.md`, `.claude/`, `.mcp.json` | `CLAUDE.md` (root and nested), `CLAUDE.local.md`; recent versions read `AGENTS.md` only when no `CLAUDE.md` or `CLAUDE.local.md` exists in the folder or above it, so when one exists it must import `@AGENTS.md`; never reads `AGENTS.local.md`, `AGENTS.override.md` or `.agents/` | `.claude/rules/*.md` with `paths` frontmatter | `.claude/skills/<name>/SKILL.md`, `.claude/commands/` | `hooks` in `.claude/settings.json` | `permissions` (allow, ask, deny, defaultMode) in `.claude/settings.json` | `.mcp.json` | `.claude/agents/*.md` |
| Codex | `.codex/`, `AGENTS.override.md`, `codex` in CI workflows | `AGENTS.md` (root down to the working folder), `AGENTS.override.md`; stops adding files once they reach `project_doc_max_bytes` (32 KiB by default) | nested `AGENTS.md` files | `.agents/skills/` | `.codex/hooks.json` or `[hooks]` in `config.toml` | `approval_policy` and `sandbox_mode` in `config.toml` | `[mcp_servers]` in `config.toml` | `.codex/agents/*.toml` |
| Cursor | `.cursor/`, `.cursorrules` (legacy) | `AGENTS.md`, `.cursor/rules` with `alwaysApply` | `.cursor/rules/*.mdc` with `globs` | `.cursor/skills/`, `.agents/skills/`, `.cursor/commands/` | `.cursor/hooks.json` | check the current docs | `.cursor/mcp.json` | `.cursor/agents/*.md` |
| GitHub Copilot | `.github/copilot-instructions.md`, `.github/instructions/`, `.github/agents/`, `copilot-setup-steps.yml` | `.github/copilot-instructions.md`, `AGENTS.md` | `.github/instructions/*.instructions.md` with `applyTo` | `.github/prompts/*.prompt.md`, `.github/skills/` | `.github/hooks/*.json` (read from the default branch) | coding agent firewall and repo settings | `.vscode/mcp.json`, repo settings | `.github/agents/*.agent.md` |
| Gemini CLI | `GEMINI.md`, `.gemini/` | `GEMINI.md`, or `AGENTS.md` when `context.fileName` in `.gemini/settings.json` lists it (`{"context":{"fileName":["AGENTS.md"]}}`; `contextFileName` is the legacy key) | nested context files | `.gemini/commands/*.toml` | check the current docs | `.gemini/settings.json` | `mcpServers` in `.gemini/settings.json` | check the current docs |
| Kiro | `.kiro/` | `.kiro/steering/*.md`, `AGENTS.md` (always included) | steering files with an inclusion mode | `.kiro/skills/<name>/SKILL.md` (specs live in `.kiro/specs/`) | `.kiro/hooks/` | check the current docs | `.kiro/settings/mcp.json` | check the current docs |
| OpenCode | `opencode.json`, `.opencode/` | `AGENTS.md` | check the current docs | `.opencode/commands/` (legacy `.opencode/command/`) | plugins | `permission` in `opencode.json` | `mcp` in `opencode.json` | `.opencode/agents/` |
| Pi | `.pi/` | `AGENTS.md` (global, parent folders and the current folder, joined), falls back to `CLAUDE.md`; `.pi/SYSTEM.md` replaces the base prompt | none built in | `.pi/skills/`, `.agents/skills/` | TypeScript extensions with event hooks | through extensions | `.pi/mcp.json` (loads after the user trusts the project; user level `~/.pi/agent/mcp.json`) | through extensions |
| Devin (formerly Windsurf) | `.devin/`, `.windsurf/`, `.windsurfrules` | `AGENTS.md`, `AGENTS.local.md`, `.windsurfrules`; `.devin/` wins over `.windsurf/` | `.devin/rules/` (or legacy `.windsurf/rules/`) with a `trigger` such as `always_on` or `glob` | skills, per the current docs | check the current docs | check the current docs | check the current docs | check the current docs |

"check the current docs" means the feature may exist, but its location was not stable enough to write down. Find it in the lookup.

## Things that hold across harnesses

- **`AGENTS.md` is the shared format.** Most harnesses read it. When a repo serves several harnesses, keep the content in `AGENTS.md` and make every other entry file a thin bridge to it (an `@AGENTS.md` import, a `contextFileName` setting, or a one-line pointer). Two files with copied content will drift.
- **A rule a harness never loads does not exist.** The first question for every instruction check is "does the harness in use actually read this file?"
- **Shared skill installers.** `npx skills` (and similar tools) put skills in `.agents/skills/<name>/`, record each source and hash in `skills-lock.json`, and symlink them into a harness folder such as `.claude/skills/`. `.agents/skills/` and `skills-lock.json` are not a harness signal by themselves: the symlink folders say which harnesses load them. A lock file means the skills are third-party (see `skills` and `skill-trust`).
- **Agents that run only in CI.** An agent found only in a workflow (for example `opencode run`, `claude-code-action` or a review action that runs a model) is not a detected harness unless the repo also has its files. Judge it under `ci-agents` and, if it reviews PRs, `llm-review`, and name it in the report's Harness line as "in CI".
- **Skills follow the Agent Skills format** (`<name>/SKILL.md` with `name` and `description` frontmatter) in most harnesses. Only the location differs.
- **Session history** lives outside the repo (for example `~/.claude/projects/` or `~/.pi/agent/` sessions). The `harness-retro` skill reads it. This skill does not.

## Best practices lookup

Run this once per detected harness, right after detection, and keep it short. The goal is a handful of current, specific practices to check this repo against, not a literature review.

1. Search the web for that harness's official docs on: the instruction file (name, size limits, nesting), rules, skills, hooks, permissions, and MCP config. Prefer the vendor's own docs. Skip blogs unless the docs are silent.
2. Pull out three to six practices that a repo-level check can test, for example "rules files load only when their glob matches" or "context files past 32 KiB are silently dropped".
3. Use them two ways: to sharpen the checks above (fix this table in your head when the docs disagree with it), and as a short "Best practices for <harness>" section in the report, each with its status in this repo and the doc link.
4. If you have no web tool, or the search returns nothing usable, say so in that section and judge from this table alone.

Print one progress line when you start the lookup and one when it is done, because it can take a minute.
