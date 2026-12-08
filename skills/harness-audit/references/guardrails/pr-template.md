# Pull request template

Slug: `pr-template`.

## What it is

A template the code host fills in when someone opens a pull or merge request, so every change arrives with the same few facts. Any host's form counts, including a commit message template or a bot comment that asks the same questions.

## Why it matters

An agent that opens a PR fills in whatever the template asks for, so with a good one it links the spec, names the test for each acceptance criterion and states the risk, and the reviewer checks claims instead of guessing intent.

## How to check

This check owns the template's content: the spec link, the criterion-to-test table, and risk and rollback. Whether specs change in the same PR as the code is judged under `spec-in-pr`.

Find the template: on GitHub `.github/pull_request_template.md`, `PULL_REQUEST_TEMPLATE.md` at the root or in `docs/`, or several files in `.github/PULL_REQUEST_TEMPLATE/`; on GitLab `.gitlab/merge_request_templates/`; on Azure DevOps `pull_request_template.md` in `.azuredevops/`, `.vsts/`, `docs/` or the root; elsewhere a commit message template or a bot config. Then see whether it asks for:

1. The spec, ticket or issue link.
2. How each acceptance criterion is tested (a test name, a command, or a manual step).
3. Risk and rollback: what could break and how to undo it.
4. Whether an agent wrote it, and any harness lesson: "Should anything from this change become a rule, skill or check?"

Also check the length. A template longer than about 25 lines, or with long checklists of generic items, gets skipped or ticked blindly.

- present: a template exists, asks for 1, 2 and 3, and stays short. Item 4 is a bonus.
- weak: a template exists but asks only for a summary, or misses the spec link, the test for each criterion or the risk, or is so long that recent PRs leave it blank (look at three recent PR descriptions with `gh pr list --state merged --limit 3 --json body` or the host's equivalent).
- missing: no template in any location the host reads.

## How to add or fix

Write a short template in the host's location. Match the team's language and the spec system they use (see `sdd`). For example:

```markdown
## What and why
<one or two lines; link the spec or ticket: specs/<name>/SPEC.md or <TICKET-123>>

## How each acceptance criterion is tested
| criterion | test name, command or manual step |
|---|---|
| <criterion> | <test> |

## Risk and rollback
<what could break, who is affected, how to undo it>

## Agent and harness
- [ ] An agent wrote most of this change (which one: <harness>)
- Should anything here become a rule, skill or check? <yes: what / no>
```

Add one line to the agent instruction file: "When you open a PR, fill in every section of `<template path>`; link the spec and name the test for each acceptance criterion."

## How to verify

1. The file is in a path the host reads. On GitHub, open a new PR page for a branch and the body should be filled in.
2. Ask an agent to draft a PR description for the current branch and check that it fills each section.
3. The full proof is the next few real PRs: their bodies should follow the template.

## If declined

The user accepts that PRs, especially agent-written ones, may arrive without a spec link, test evidence or a rollback plan, and that harness lessons from each change are left to memory.
