# Layer fit

Slug: `layer-fit`.

## What it is

Every piece of guidance has a layer where it works best: workflows in skills, constraints for one area in scoped rules, musts a machine can check in hooks, gates or permissions, design judgments in an ADR plus a rule with its reason and the review checklist. The reasoning behind each layer is in "Picking the layer" in [../harness-primer.md](../harness-primer.md).

This check does not ask whether each layer exists. Other slugs do that (`skills`, `rules`, `hook-guards`, `permissions`, `docs-architecture`, `llm-review`, `arch-fitness`). It asks whether the guidance the repo already has sits in the right one. It owns misplaced guidance, area rules in the root file, and IMPORTANT or MUST shouting. It does not count size: that is `agents-size`.

## Why it matters

Guidance in the wrong layer is paid for in sessions that do not need it, or stays advice the agent can skip when a hook could have made it a wall. When it does not work, teams shout it louder (IMPORTANT, MUST, NEVER in capitals) instead of moving it, and the agent follows it no better.

## How to check

If there is no instruction file and no rules, skills or MCP config at all, this check is `n-a` (see its when line).

Read the instruction set, the rules, the skills, the hook and permission config, and the docs it links. Sort each piece of guidance by what it is (a workflow, an area constraint, a checkable must, a design judgment, a fact the agent needs nearly every time) and compare with where it lives.

Use the always-on test for anything in the entry file or in always-on rules: how often does this line change the output, and what breaks without it? If the answers are "rarely" and "nothing obvious", it should load on demand.

Signs of bad fit:

- Long step-by-step workflows in `AGENTS.md` or the harness's entry file.
- Path-specific rules in the root file ("in `api/` always...").
- Many IMPORTANT, MUST or NEVER markers.
- Rules the agent keeps ignoring (ask the user, or look for the same correction repeated in review comments and commit messages).
- Never-rules in prose that a hook, permission or lint rule could enforce, with no such enforcement in place.
- Design judgments enforced nowhere: no ADR, no rule with a reason, no line in the review checklist.

Verdicts:

- present: each piece of guidance sits in its layer, the entry file holds only commands, boundaries, links and facts needed nearly every time, and checkable musts are enforced by a machine.
- weak: one or more signs of bad fit. Name each piece and the layer it should move to.
- missing: almost all guidance sits in one long entry file, with nothing scoped, on demand or enforced.

## How to add or fix

Write a short move list into the plan, one line per piece: what it is, where it is now, where it goes, and why. For example:

- "Release steps (40 lines in AGENTS.md) → a `release` skill, because only release tasks need them."
- "`api/` error format rule in AGENTS.md → a rule scoped to `api/**`."
- "Never edit `src/generated/` → a pre-action hook under `hook-guards`, plus a deny rule under `permissions`; keep one line in AGENTS.md saying how to regenerate."
- "Never call the database from a controller → an ADR, a scoped rule on the controllers folder with the reason, a line in the review checklist, and an import-boundary test under `arch-fitness` for the part a tool can see."
- "IMPORTANT: always run the tests → delete the shouting; the check command runs in the pre-commit hook under `pre-commit`."

Each move is applied through the slug that owns the target layer, so the plan block for `layer-fit` mostly lists moves and points at those slugs. Leave a one-line pointer in the entry file for anything moved out of it, so nothing becomes unreachable. Delete guidance a linter or type checker already enforces, instead of moving it.

Do not invent hook or rule syntax: use [../harnesses.md](../harnesses.md) and the best practices lookup for each detected harness.

## How to verify

1. Grep for the moved text to make sure it is gone from its old place and not left in two places.
2. Each moved piece is reachable: the skill shows in the catalog, the rule's scope matches real files, the hook blocks what it should (run it once with a test input), the ADR is linked from the instruction set.
3. Count the IMPORTANT, MUST and NEVER markers before and after. The number should drop.

## If declined

The user accepts that the entry file pays for guidance most sessions do not need, that checkable musts stay advice the agent can skip, and that design judgments rely on the agent remembering them.
