# Architecture docs and decisions

Slug: `docs-architecture`.

## What it is

Two things: an architecture overview that names the main parts of the system, how they talk and where the boundaries are, with one diagram; and a record of decisions, one short file per decision with what was decided, why, and which alternatives were considered. ADRs are the usual form, but design docs, RFCs, tech specs and decision logs do the same job, and plain markdown files with a number and a title are enough.

## Why it matters

Without an overview the agent puts logic in the wrong module or adds a dependency across a boundary, and without decisions on record it re-opens choices the team already made (a second queue, a swapped library, a "simplified" pattern that exists for a reason).

## How to check

Look in `docs/adr/`, `docs/architecture/decisions/`, `docs/decisions/`, `doc/adr/`, `architecture/`, `rfcs/`, `docs/design/`, the README and the instruction set. Search file names too: `git ls-files | grep -iE 'adr|decision|architecture|rfc|design'`. A diagram can be Mermaid, PlantUML, Structurizr or C4 source, D2, or an image with its source next to it. Tools such as adr-tools or log4brains may be present but are optional. Read the overview and two or three of the newest decisions.

Whether these docs are linked from the instruction set is judged under `docs-context`, not here.

- present: an overview exists that names the main parts and boundaries with a diagram, decisions are recorded with the decision, the reason and the alternatives, and the newest decisions are not years older than the newest big changes in `git log`.
- weak: name what falls short. An overview with no boundaries or no diagram; an overview that names modules that no longer exist; decisions that state only the choice with no reason or no alternatives; or the last decision is years old while the stack changed since.
- missing: no overview and no recorded decisions. For a small single-module repo, a short overview section in the README can count; say so in the evidence.

## How to add or fix

Use [../doc-types.md](../doc-types.md) for where these docs go and what they must say. Writing them happens only if the user picks this slug.

- **Overview:** write `docs/architecture.md` (or extend the existing one) from the code: the main parts, what each owns, how they talk, which way dependencies are allowed to point, and one diagram in a text format the repo can version. Mark anything you inferred and ask the user to confirm it.
- **Decisions:** add a folder for them, use the location the repo already uses if there is one, and add a template:

```markdown
# <number>. <decision title>

Date: <YYYY-MM-DD>. Status: <proposed | accepted | superseded by <number>>

## Context
<what forced a choice>

## Decision
<what we chose>

## Alternatives
<what else we considered, and why not>

## Consequences
<trade-offs we accept, what becomes harder>
```

- **Backfill:** do not try to record every past decision. Ask the user for the three to five choices that agents or new people keep questioning, and write those first. Git history and old PR descriptions are good sources.
- **Wire it in:** add the overview and the decision folder to the instruction set's Docs index (the index itself is `docs-context`'s fix), with one line that says "Check `docs/adr/` before changing <boundary or core choice>; propose a new ADR instead of reversing one." For decisions that must hold, add a scoped rule under `rules` and a line in the review checklist under `llm-review` (see "Picking the layer" in [../harness-primer.md](../harness-primer.md)).

## How to verify

1. The overview and the decision folder exist (`ls` each path).
2. Spot-check the overview against the code: each part it names exists, and the diagram matches the folders.
3. Each decision file has the decision, the reason and at least one alternative.
4. Ask a fresh session "why does this repo use <choice>?" and check that it answers from the ADR.

## If declined

The user accepts that the agent does not know the system's boundaries or the reasons behind its design, and may undo past decisions without knowing they were made.
