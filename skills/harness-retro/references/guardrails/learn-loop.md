# Learn loop

Slug: `learn-loop`.

## What it is

The habit of turning what happened in agent runs into changes to the harness. After a change lands, someone asks: "Should this become a rule, a skill or a check?" A guessed convention goes into a rule or a doc, context typed by hand three times becomes a rule or a skill, and a mistake a machine could catch becomes a lint, a test or a hook. Any place the team already writes things down counts.

## Why it matters

Without a loop, every session starts from the same place and hits the same walls, and the context typed by hand in chat is lost when the session ends (why this pays off over time: see [../harness-primer.md](../harness-primer.md)).

## How to check

Use the git history. Look for commits or PRs that change harness files (the instruction file, rules, skills, hooks, permissions, the review prompt) in the same PR as a feature or fix, or right after one. Take the paths from the `instruction file it loads`, `scoped rules`, `skills and commands`, `hooks` and `permissions` columns of [../harnesses.md](../harnesses.md) for each detected harness:

```bash
git log --oneline -n 100 -- AGENTS.md <instruction file> <harness folder> <rules dir> <skills dir>
```

Compare their dates with the overall commit rate. Check the PR template, spec or plan template, the instruction file and any retro skill for a step that asks what the harness should learn.

- present: harness files change often and alongside real work, and a template or the instruction file asks the "rule, skill or check?" question.
- weak: harness files change only in rare big cleanups, or the question is asked nowhere, so lessons depend on one person remembering.
- missing: the harness files have not changed since they were created, and nothing asks for lessons.

If the repo is not a git repo, mark this `n-a` with that reason.

## How to add or fix

Add a short "Learn" step where the team already writes things down. In the PR template:

```markdown
## Learn
- [ ] Did the agent guess, retry or get corrected? If so, what should change: a rule, a skill, a check, or a doc? Link the change or say "none".
```

Add one line to the instruction file: "When you finish a task, say whether anything you had to work out should become a rule, a skill or a check, and propose the change." If the `harness-retro` skill is installed, recommend running it after agent sessions: it reads the session and lists what the next agent will trip on, with the exact change to make. Context the team keeps pasting into chat by hand is the first thing to turn into a rule or a skill.

Keep the loop two-way: a lesson can also mean deleting a rule that no longer helps.

## How to verify

Confirm the template renders on a new PR (open a draft or preview it). If `harness-retro` is installed, run it on the most recent agent session and check that it produces at least a short list, even if the answer is "no change". Whether the loop holds can only be seen over the next few weeks of git history.

## If declined

The user accepts that the harness stays as it is today, and that agents will keep hitting the same mistakes that a rule, a skill or a check could have stopped.
