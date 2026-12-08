# Repo skills

Slug: `skills`.

## What it is

A skill is a packaged workflow the agent loads when a task needs it: the steps, the judgment calls, and the scripts or templates that go with them. Most harnesses use the Agent Skills format, a folder `<name>/SKILL.md` with `name` and `description` in the frontmatter plus optional resource files. Older and harness-specific forms count too: saved prompts, slash commands, and the spec, plan and task metaprompts of a spec-driven framework. A "command" is just a skill the user invokes by name.

## Why it matters

Without skills, a repeated workflow lives in someone's head or in the always-loaded file, and the agent redoes it from scratch each time, missing a step (the migration, the changelog entry, the generated client) or doing it differently from last time. How skills load on demand is in [../harness-primer.md](../harness-primer.md).

## How to check

Look in the `skills and commands` column of [../harnesses.md](../harnesses.md) for each detected harness. For each skill or command found, read the frontmatter and skim the body.

Third-party skills (vendored, or listed in a lock file such as `skills-lock.json`) count here when a detected harness loads them, but only if they fit this repo. A skill that tells the agent to use a tool, a subagent or a folder this repo and its harnesses do not have (for example a `task` tool from another agent framework, or an output folder that does not exist) makes this check weak. Where third-party skills come from and how they are pinned is judged under `skill-trust`; evals are judged under `skill-evals` for team-written skills only.

Then find the workflows the team repeats by hand. Look in `git log` for commits that touch the same set of files together again and again (a new endpoint plus its route, test and docs; a migration plus a model change; a version bump plus a changelog), in PR titles and templates, in the contributing guide, and in long how-to sections of the instruction file. Typical candidates: adding an endpoint or a component, writing a migration, cutting a release, reviewing a PR, writing a spec, a plan or a task list.

Judge each skill's description. It must be a concrete trigger that says when to use it, for example "Use when adding or changing a test file in api/ ..." A description like "Helps with tests" will not fire at the right time.

- present: the two or three most repeated workflows each have a skill or command; each description says when to use it in concrete terms; the body is a few thousand tokens at most, with detail in resource files.
- weak: skills exist but miss the main repeated workflows; or descriptions are vague; or a body is a huge dump with no resource files; or a skill sits in a folder no detected harness loads. Name each one.
- missing: no skills or commands, and the repo has workflows the team repeats.

If the repo has no repeated workflows worth a skill (a tiny library, a one-off script), say so and mark it present with that reason. "Add a new X" boilerplate tasks are judged under `scaffolds`, not here. Third-party skills and their safety are judged under `skill-trust`. The catalog's share of the context is judged under `context-budget`.

## How to add or fix

Pick the one to three workflows with the most evidence of repetition. For each, write a skill from what the repo really does, not from a generic recipe:

```markdown
---
name: <kebab-case-name>
description: Use when <concrete trigger, naming paths, file types or user phrases>. Do not use for <nearby task that belongs elsewhere>.
---

# <Name>

1. <step, with the exact command or script>
2. <step that needs judgment, with what to look at to decide>
3. Run `<check command>` before you finish.

For <detail>, read [reference.md](reference.md).
```

Put fixed steps in a script the skill calls (see `cli-scripts` and the primer). Put the skill where every detected harness loads it, per the `skills and commands` column of [../harnesses.md](../harnesses.md). If two harnesses use different folders, keep one copy and point the other at it if the harness allows it; check the current docs before you rely on a symlink or a shared folder.

Decide how each skill activates: model-driven from the catalog (the default), user-explicit as a slash command, or hidden from the model and only invoked by name. A skill that changes shared state (a release) is a good fit for user-explicit only. Check the current docs for the frontmatter that controls this.

Fix vague descriptions in place. Split a huge body into the steps plus resource files.

## How to verify

Parse each `SKILL.md` frontmatter (valid YAML, `name` matches the folder). In a fresh session of the detected harness, check that the skill shows in its list, then give it a prompt that should trigger it and one that should not, and see which way it goes. For a real test suite, see `skill-evals`.

## If declined

The user accepts that the agent redoes the team's repeated workflows from scratch in each session, with steps missed or done differently each time, or that those workflows keep costing context in the always-loaded file.
