# Agent instruction file

Slugs: `agents-file`, `agents-commands`, `agents-boundaries`, `agents-links`, `agents-size`, `agents-freshness`, `agents-stop`, `agents-handoff`, `agents-nested`.

## What it is

The agent instruction file is the one file the harness loads into every session, before the agent reads any code. Usually it is `AGENTS.md`. Some harnesses read their own file instead (see [../harnesses.md](../harnesses.md)). It is the **entry point**. Together with every file it points to, it forms the **instruction set**. Judge every slug below against the whole set, not only the entry point: a lean entry file that routes to `docs/testing.md` for test commands is doing its job.

A pointer only counts when it names a target and says what is in it. "Test commands are in CONTRIBUTING.md" counts. A bare "see the docs" does not. A README is not an entry point, however good, unless the entry file routes to it.

## Why it matters

The agent starts each session knowing only what the instruction set tells it, and it guesses the rest: the wrong test command, a folder it should not touch, a convention it invents. The set is also paid for in every session, so each line has to earn its place.

## How to check

**`agents-file`**
- present: an entry file exists, and every detected harness loads it. Look in the `instruction file it loads` column of [../harnesses.md](../harnesses.md) for each detected harness. Two cases trip people up. Claude Code reads `AGENTS.md` on its own only when there is no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` in the working folder or above (recent versions), and it never reads `AGENTS.local.md`, `AGENTS.override.md` or `.agents/`. Gemini CLI reads `AGENTS.md` only when `context.fileName` in `.gemini/settings.json` lists it (`contextFileName` is the legacy key).
- weak: the file exists but one detected harness does not load it (for example a `CLAUDE.md` or `CLAUDE.local.md` exists but does not import `@AGENTS.md`, so Claude Code skips `AGENTS.md`), or two entry files hold copied content that has already drifted.
- missing: no entry file for any harness.

**`agents-commands`**
- present: the set names the commands to install, build, run the tests (all and one file), lint, type check, and run every check at once, with real flags, near the top. Check each one against the manifest, Makefile or task runner, and run the cheap read-only ones (`--help`, lint on a clean tree).
- weak: some of those commands are not named, or one named command no longer exists, or they sit at the bottom under prose.
- missing: no commands, or the commands live only in the README with nothing pointing there.

**`agents-boundaries`**
- present: boundaries in three tiers. **Always** (run the checks before you finish), **ask first** (migrations, lockfiles, infra config, CI workflows, new dependencies), **never** (edit generated code, force-push, touch production data). Each has its reason, and each "don't" says what to do instead. Judge only boundaries specific to this repo: a rule every model already follows (do not commit secrets, do not delete the repo) or one a gate already enforces adds tokens and changes nothing, so its absence is not a finding.
- weak: a flat list of "never" with no reasons and no alternatives, or no ask-first tier.
- missing: no boundaries.

**`agents-links`** (when: `agents-file` is present)
- This check judges only whether the pointers that exist resolve. Whether docs are linked at all is judged under `docs-context`.
- present: every path, link and pointer in the set resolves. A set with no pointers has nothing broken and is present.
- weak: one or more broken pointers. This is the most common rot: the file points at a moved doc, the agent follows nothing, and carries on without the rules. Name each broken link.
- missing: none of the pointers resolve, so nothing past the entry file reaches the agent.

**`agents-size`** (when: `agents-file` is present)
- This check only measures size. Misplaced content and IMPORTANT or MUST shouting are judged under `layer-fit`.
- Measure it: `wc -l` and `wc -c`; bytes divided by four is a fair token estimate.
- present: the entry file is under about 200 lines and about 5k tokens, and all always-loaded instruction files together are under 32 KiB.
- weak: the entry file is over about 200 lines or about 5k tokens.
- missing: the always-loaded files together pass 32 KiB, so a harness drops part of them (Codex stops adding instruction files once they reach `project_doc_max_bytes`, 32 KiB by default), or the entry file is more than twice the line or token limit.

**`agents-freshness`** (when: `agents-file` is present)
- Compare the last commit touching the file (`git log -1 --format=%cr -- AGENTS.md`) with the repo's tempo (`git log --since=90.days --oneline | wc -l`). Then spot-check two or three claims against the code: a folder it names, a library it says is used, a command.
- present: touched within the repo's normal rhythm and the claims hold.
- weak: one claim is wrong, or the file has not moved in months while the code changed a lot.
- missing: most of the claims you checked are wrong, so the file describes a repo that no longer exists.

**`agents-stop`**
- present: a "when unsure" section lists concrete stop-and-ask triggers, for example: a test still fails after three tries, two valid approaches and no way to choose, the output contradicts the spec, the change touches data outside tests or a protected table.
- weak: only "ask if unsure", with no triggers.
- missing: no "when unsure" section and no stop-and-ask trigger anywhere in the set.

**`agents-handoff`**
- present: the set tells the agent where to keep notes on a long task (a `HANDOFF.md`, notes next to the spec, a progress file) with goal, decisions, done, next, open questions, so a fresh session can pick up.
- weak: a notes file is named but has no shape, so each session writes something different.
- missing: the set says nothing about where to keep notes on a long task.

**`agents-nested`** (when: monorepo or several packages)
- present: each package or app the agent works in has its own short instruction file with that package's commands and rules, and the root file says the closest file wins.
- weak: some packages the agent works in have one and others do not, or the nested files copy the root file instead of adding to it.
- missing: no nested files, so every package gets only the root file.

## How to add or fix

Build the file from evidence in this repo, never from a generic template. Every line should be specific enough to be wrong. If a line would read the same in any other repo, cut it.

When the file is missing, write `AGENTS.md` at the root with these sections, in this order, and keep it under 150 lines:

```markdown
# AGENTS.md

## Commands
- Install: `<exact command>`
- Build: `<command>`
- Run all checks before you finish: `<check command>`
- Test everything: `<command>` · one file: `<command> <path>`
- Lint: `<command>` · types: `<command>` · format: `<command>`

## Where things live
<3-6 lines: only what an agent would get wrong, not a tour of the tree>

## Conventions
<only the ones that are not obvious from the code, each with a pointer to a good example>

## Boundaries
- Always: <...> because <...>
- Ask first: <...> because <...>
- Never: <...> because <...>; instead <...>

## When unsure, stop and ask
- <concrete triggers>

## Docs
- <doc>: <what is in it>
```

Then add the bridges each detected harness needs. For Claude Code, a `CLAUDE.md` whose first line is `@AGENTS.md`, plus anything Claude-only below it; if a `CLAUDE.md` or `CLAUDE.local.md` already exists, add the import to it. For Gemini CLI, `{"context":{"fileName":["AGENTS.md"]}}` in `.gemini/settings.json`. For any other harness, check the `instruction file it loads` column in [../harnesses.md](../harnesses.md).

When the file exists, fix it in place:

- **Commands:** add the missing ones from the manifest, fix the dead ones, move the block to the top.
- **Size:** move area-specific rules to scoped rules, workflows to skills, and detail to linked docs. Delete overviews the agent can learn from the code, and rules a linter already enforces. Keep a short "Docs" index so nothing moved becomes unreachable.
- **Boundaries:** sort the existing don'ts into the three tiers, add the reason and the "do instead". For a never-rule a machine can check, also propose the hook or permission (under `permissions` or `hook-guards`); for a design judgment, propose an ADR plus a review check. The reason is in "Picking the layer" in [../harness-primer.md](../harness-primer.md).
- **Links:** fix or remove every broken pointer.
- **Freshness:** correct every wrong claim you found, and delete the ones you cannot verify.

Show the user the diff of the instruction file before you move on. It is the file they will read most.

## How to verify

Re-run the cheap checks: every named command exists, every link resolves (`ls` each path), `wc -c` is under the limits. If you can, open a fresh session in the harness and ask it "what command runs all the checks here?" and "what must you never do in this repo?"; the answers should come straight from the file.

## If declined

The user accepts that the agent guesses the commands and conventions in every session, and that the lessons from past mistakes have nowhere to live.
