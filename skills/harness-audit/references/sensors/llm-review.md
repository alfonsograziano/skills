# LLM review

Slug: `llm-review`.

## What it is

A model that reviews each change against a written, repo-specific checklist and returns a fixed verdict. It covers what a rule cannot encode: fit with the architecture and the ADRs, the spec's acceptance criteria, whether the tests really test something, risky intent, the OWASP Top 10 and the OWASP LLM Top 10, PII and privacy, cost, docs that should have changed, and leftover code. Any form counts: a review skill or command, a saved prompt the team runs, or a PR bot.

## Why it matters

An agent can pass every deterministic gate and still skip an acceptance criterion, write a test that asserts nothing, or log a user's email. A tuned reviewer gives every diff a first pass on these judgment calls, with feedback the author agent can act on before a human looks.

## How to check

Look for a review skill or command in the `skills and commands` column of [../harnesses.md](../harnesses.md) for each detected harness, a prompt file (`REVIEW.md`, `docs/review-checklist.md`, `.github/review-prompt.md`, `.coderabbit.yaml`), and CI workflows that call a model on pull requests (the Claude Code GitHub Action, Copilot code review, CodeRabbit, or a custom action with a model API key in its env). Then read the prompt:

1. **A checklist, not "review this".** Concrete items specific to this repo: its conventions, its past incidents, its glossary.
2. **A fixed output format.** Findings rated blocker, warning or nit, and a final verdict such as APPROVE or REQUEST_CHANGES.
3. **Scope.** Paths not to review are listed (generated code, vendor folders, `*.snap`, lockfiles).
4. **Independence.** It runs in a fresh session, ideally on a different model than the one that wrote the code.

- present: a reviewer exists, runs on changes (by habit in the instruction set, or in CI), and its prompt has a repo-specific checklist and a fixed verdict format.
- weak: a reviewer exists but the prompt is generic ("look for bugs and best practices"), has no fixed verdict, reviews generated files, or nothing tells the agent or the team to run it.
- missing: no review skill, command, prompt file or review bot of any kind.

## How to add or fix

Start with one checklist reviewer. Add specialist reviewers (usually security) only when the single one keeps missing a class of problem. Write the prompt file first, then wire it in.

```markdown
# Review checklist

Review the diff in a fresh session. You did not write this code. Assume it has a bug until you prove it does not.

For each item answer PASS, FAIL or N/A, with the file and line for every FAIL:
- Fits the architecture and the ADRs in <docs/adr/>: <the two or three rules that matter most here>
- Meets every acceptance criterion in the linked spec
- Tests fail if the code is wrong (no tests that only assert mocks)
- Security: OWASP Top 10; for LLM features, the OWASP LLM Top 10 (prompt injection, data leaks)
- No PII in logs, errors or analytics events
- Cost: no new paid call in a loop, no unbounded query
- Docs and the instruction file updated when behaviour changed
- No leftover code: debug output, commented-out code, unused helpers
- Past incidents: <incident ids and the pattern each one taught>

Glossary: <terms with a meaning special to this repo>
Do not review: <generated/>, <vendor/>, `*.snap`, lockfiles

Output: findings as BLOCKER, WARNING or NIT, then one last line: APPROVE or REQUEST_CHANGES.
```

Then wire it where the team works: as a repo skill or command that points at this file (in the `skills and commands` location of each detected harness, or one shared skill), as a line in the instruction file ("Before you finish, run the `review` skill and fix every BLOCKER"), and, if the team wants, as a CI job on pull requests. Check the current docs for the action or bot the team picks, and pin its version.

Rules that keep the reviewer useful:

- Run it in a fresh session, on a different model than the author where you can, with a hostile brief like the one above.
- Cap it at two or three passes. After that, it starts inventing problems.
- A human filters the findings. Define up front what "pass" means (for example: no BLOCKER left).
- Roll a CI bot out in stages: shadow (it runs, nobody sees it), then advisory (it comments, it does not block), then autonomous only on low-risk paths.
- Making it a required check is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).
- An optional LLM risk scorer can rate a change low, medium or high and route it (auto_merge, one_human, multiple_humans). It must escalate when unsure, and it can never override the `review-paths` must-review list.

## How to verify

Run the reviewer on a recent merged PR or on a small change you seed with a known problem (a `console.log`, a test with no assertion, a hardcoded email). A pass is a FAIL on that item, a fixed-format output, and a final verdict line. If you wired it into CI, the first real run is the next PR; tell the user what to look for.

## If declined

The user accepts that judgment calls (architecture fit, test quality, privacy, unmet acceptance criteria) are checked only by whichever human reads the diff, and only as closely as they have time for.
