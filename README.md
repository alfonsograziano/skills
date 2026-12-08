# Skills

A collection of some of the [Claude](https://claude.com/claude-code) skills I use in my daily life. I add them here as they prove themselves useful enough to keep around.

## What's in here

| Skill | What it does |
| --- | --- |
| [write-without-slop](skills/write-without-slop/) | Rules to hold while composing prose, so the first draft doesn't read as AI-written. No reports, no scans — just the writing. |
| [remove-ai-slop](skills/remove-ai-slop/) | Detects AI-sounding passages in existing text, fixes them, and re-scans to verify. Comes with a pattern scanner and a fix playbook. |
| [node-cli-script](skills/node-cli-script/) | Writes Node.js CLI scripts and one-off automation with zero dependencies: `parseArgs`, `util.styleText`, and the rest of the built-in APIs. |
| [aine-readiness-analyzer](skills/aine-readiness-analyzer/) | Audits how ready a repo is for AI coding agents — 46 evidence-backed checks on agent instructions, specs, tests, CI gates, tooling and safety — and writes a full `AINE-REPORT.md` with fixes ranked by priority. |
| [create-html-report](skills/create-html-report/) | Turns a request, data or research into one highly visual HTML report in a Swiss-modernist style. The page links a hosted stylesheet and script, so it is just content: KPI tiles, CSS charts, themed Chart.js, Mermaid and Excalidraw, timelines, roadmaps, 2x2 matrices, what-if calculators, dark mode and print. Ships a browser checker that screenshots desktop and phone in light and dark. |
| [harness-audit](skills/harness-audit/) | Audits a repo's agent harness and proposes the fixes that matter most; it changes nothing until you pick them. It checks 70 slugs across guides (`AGENTS.md`, rules, docs, specs, skills, scripts, MCP), sensors (tests, coverage, lint, types, scanners, pre-commit, CI, LLM review) and guardrails (permissions, hooks, review paths, safe rollout). It detects the coding agent the repo is set up for and checks it against that tool's current best practices, then scores the harness 0-100. Findings and the score are written to a `.harness/` folder. You pick fixes by slug, edit the plan, and only then does it apply and verify them. Works with Claude Code, Codex, Cursor, Copilot, Gemini CLI, Kiro, OpenCode, Pi and Devin. |
| [harness-retro](skills/harness-retro/) | Looks back at an agent session (the conversation, sub-agent reports and past sessions) and proposes fixes to the repo's harness, so the next agent does not hit the same wall. Each finding comes with a severity, the evidence, the check that owns the gap, and the layer the fix belongs in: an `AGENTS.md` line, a rule, a skill, a script, a CLI or MCP tool, a gate, the LLM reviewer or a guardrail. After you apply a fix, it replays the original task in a fresh agent to prove the fix works. Zero findings is a valid answer. Works with any agent. |

The first two are counterparts: one prevents the problem, the other repairs it.

`harness-audit` and `harness-retro` are counterparts too: the audit sees what the repo has, the retro sees where real sessions struggled. They work from the same check catalog and write to the same `.harness/` folder in your repo, so each one reads what the other found. Install both.

## Installing

The easiest way is the [`skills`](https://github.com/vercel-labs/skills) CLI, which works with Claude Code and most other agents:

```sh
# pick what you want, interactively
npx skills add alfonsograziano/skills

# or grab one directly
npx skills add alfonsograziano/skills --skill node-cli-script
```

You can also just copy (or symlink) a skill folder into your skills directory:

```sh
# available in every project
cp -R skills/write-without-slop ~/.claude/skills/

# or scoped to one project
cp -R skills/write-without-slop /path/to/project/.claude/skills/
```

Each skill is a self-contained folder with a `SKILL.md` and whatever references or scripts it needs, so nothing else has to be installed.

## Working on the harness skills

The check catalog, the primer and the per-check files live in `skills/harness-audit/references/`. `harness-retro` ships a copy, so each skill still installs as one folder. Edit the source, never the copy, then run:

```sh
node scripts/sync-shared.mjs
```

CI runs `node scripts/sync-shared.mjs --check` and fails when the copy has drifted.

## License

[MIT](LICENSE)
