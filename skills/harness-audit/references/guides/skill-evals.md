# Skill evals

Slug: `skill-evals`.

## What it is

A small test set for each skill the repo owns. For every skill: three to five prompts that should trigger it, one or two nearby prompts that should not, and a short note on what a good result looks like. It can live in an `evals/` folder inside the skill, in a shared `evals/` folder at the repo root, as test cases in a JSON or YAML file next to `SKILL.md`, or in whatever eval format the harness or a skill-testing tool supports.

## Why it matters

Whether a skill fires depends on its description, and descriptions get edited; without a few saved prompts, nobody notices when a skill stops firing or starts firing on the wrong task until the agent does the work the wrong way.

## How to check

This check applies only when the repo has its own skills; with none it is `n-a`, and the gap is reported under `skills`. Third-party skills do not count here. For each repo skill, look for test prompts: an `evals/` or `tests/` folder in the skill, an `evals.json` or similar file, a shared eval folder at the root, or a section in the skill or a doc that lists trigger and non-trigger prompts.

- present: each repo skill has three to five should-trigger prompts, one or two should-not prompts, and what a good result looks like, and there is a known way to run them (a script, a command, or written steps).
- weak: only some skills have evals; or there are only should-trigger prompts and no near misses; or there is no note on what good looks like. Name the skills that fall short.
- missing: no skill has any test prompts.

## How to add or fix

For each repo skill, write the cases from real use. Good should-trigger prompts come from how people on the team actually ask (PR descriptions, issue titles, chat). Good should-not prompts are near misses: a task in the same area that belongs to another skill or to no skill.

```yaml
# .claude/skills/<name>/evals/cases.yaml   (Claude Code shown; use the skills folder of each detected harness)
skill: <name>
should_trigger:
  - "<a real request that needs this skill>"
  - "<the same need, phrased differently>"
  - "<the same need, with a path or file name in it>"
should_not_trigger:
  - "<a nearby task that belongs to another skill>"
good_result:
  - "<what the agent must do, for example runs the generator, adds a test, runs the check command>"
  - "<what it must not do>"
```

Keep the format plain unless the harness or a skill-testing tool the team already uses has its own format; then use that, and check the current docs for its shape. Add one line to the skill-authoring notes (or the instruction file) that says: after you change a skill's description, run its evals.

## How to verify

Run the evals for one skill: start a fresh session of the detected harness for each prompt and record whether the skill loaded and whether the result matches the good-result note. All should-trigger prompts should load it; no should-not prompt should. If the harness has no way to see which skill loaded, say so and judge by the result. Running them costs model calls, so ask before running the whole set.

## If declined

The user accepts that a change to a skill's description can silently stop it from firing, or make it fire on the wrong tasks, and nobody will know until the agent does the work the wrong way.
