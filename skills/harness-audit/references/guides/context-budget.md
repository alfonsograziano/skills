# Context budget

Slug: `context-budget`.

## What it is

The always-on cost is the context the agent pays for at the start of every session, before it reads a line of code. This check sums three parts: the always-on rules, the skill catalog (only names and descriptions until a skill loads, about 50 to 100 tokens per skill), and the tool schemas of every MCP server configured in the repo. The entry file is the fourth part, but its size is judged under `agents-size`; cite that result here and do not count it again.

## Why it matters

Context spent on setup is context the agent cannot spend on the task, and past about 40 tools the agent picks the wrong tool or misses the right one more often.

## How to check

If there is no instruction file and no rules, skills or MCP config at all, this check is `n-a` (see its when line).

Measure each part. Count tokens as bytes divided by four.

1. **Always-on rules:** rules with no scope or an always-apply flag (`alwaysApply: true`, `trigger: always_on`, rules with no `paths` or `applyTo`). Sum their size.
2. **Skill catalog:** count the repo skills and commands, and measure their description lines. Each costs about 50 to 100 tokens in every session.
3. **MCP tools:** look in the `MCP config` column of [../harnesses.md](../harnesses.md) for each detected harness (Pi included: `.pi/mcp.json`). Count only servers configured in the repo, never the user-level servers of the session you are running in. For each server, count its tools if you can list them from its docs or its source.

Add it up, note whether the harness defers tool loading, and add the entry file's number from `agents-size` for the total.

- present: always-on rules are few and short, skill descriptions are one or two lines each, fewer than about 40 MCP tools are active in a normal session, and the total always-on cost is a small share of the window.
- weak: one part is heavy. Name it: more than about 40 MCP tools active by default, servers that most tasks never use, long skill descriptions, or always-on rules that only apply to one area. Also weak when you cannot count the tools of a server and it is known to expose many.
- missing: two or more parts are heavy at once, and nothing is scoped, deferred or loaded on demand.

## How to add or fix

Fix the heaviest part first. Write the numbers before and after into the plan block.

- **Too many MCP tools:** split servers into per-task profiles, so a session for frontend work does not load the database and cloud servers. Turn on deferred tool loading where the harness supports it (check the current docs). Move rarely used servers to a CLI plus a skill: the skill names the commands, and nothing loads until the task needs it. Disable the tools of a server the team never calls, if the harness allows a per-tool allow list.
- **Always-on rules that apply to one area:** scope them (see `rules`).
- **Long skill descriptions:** cut each to one or two lines that say what the skill does and when to use it. The body holds the detail.

The entry file is trimmed under `agents-size`, and content moved out of it as `layer-fit` says.

## How to verify

Re-measure every part with the same commands and compare with the numbers before. Where the harness can show the context in use (a context or token view in the session), ask the user to open a fresh session and read it. Check that the MCP tools the team really uses still load in the profile that needs them.

## If declined

The user accepts that every session starts with part of its window already spent, and that the agent picks tools less reliably as the list grows.
