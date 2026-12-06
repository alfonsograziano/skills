# Custom subagents

Slug: `subagents`.

## What it is

Custom agents the main agent can hand work to, each defined for one repeated role: a role description, a scoped list of tools, and optionally the model it runs on. Each runs in its own context and reports back a summary, so its file reads and tool output do not fill the main session.

## Why it matters

Without defined subagents, review and research are improvised in the author's own context, with its full tool set and the same model, so the review mostly agrees with the author and big searches crowd out the main task.

## How to check

This check applies when a detected harness supports custom agents; otherwise it is `n-a`. Look in the `custom agents` column of [../harnesses.md](../harnesses.md) for each detected harness. Several harnesses have them only in some versions or under another name, so check the current docs. For each definition found, read its role, its tool list and its model, if set.

- present: at least one subagent covers a role the team repeats, and its tools are scoped to the role (a reviewer or explorer has read-only tools; a write-capable one has only what it needs).
- weak: subagents exist but have every tool, or a vague role ("helper"), or a reviewer runs on the same model as the author with a friendly brief. Name each.
- missing: a detected harness supports custom agents, and the repo defines none.

## How to add or fix

Good first subagents:

- **Reviewer:** read-only tools, a different model from the one that usually writes the code, and a hostile brief: assume the change is wrong and prove it, check it against the spec, the conventions and the must-review paths, return a fixed verdict. It can share its checklist with `llm-review`.
- **Explorer or researcher:** read-only tools, returns a short answer with file paths, not file dumps.

Subagents also allow model routing: the strongest model for spec and plan, a cheaper one for execution, a different one for verification.

Recommended, not part of the bar: end every subagent brief with a fixed report shape, so problems come back to the main session and can turn into harness fixes.

```markdown
---
name: <role>
description: Use when <concrete trigger>.
tools: <only the tools this role needs; read-only for reviewer and explorer>
model: <optional; a different model from the author for a reviewer>
---

<role and brief>

Report back:
- What you did, and the result.
- Odd things: commands that failed and how you fixed them, steps you repeated by hand, conventions you had to guess, anything you had to ask a human, anything risky.
```

The frontmatter keys above follow Claude Code's format (`.claude/agents/<role>.md`). Check the current docs for each detected harness before you write the file, since the keys and tool names differ.

## How to verify

Parse the frontmatter. In a fresh session, confirm the harness lists the subagent. Hand it a small real task (review the last commit, find where a function is called) and check three things: it used only its scoped tools, it ran on the model you set, and, if you gave it the report shape, its report has the "Odd things" list.

## If declined

The user accepts that reviews and research run in the author's own context, with its full tools and the same model, so reviews tend to agree with the author and big searches crowd out the main task.
