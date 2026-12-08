# Scoped rules

Slug: `rules`.

## What it is

A rule is a short constraint the harness loads for the agent without the agent asking for it. The useful kind for this check is scoped by path: the harness loads the rule when the agent reads or edits a file that matches a pattern. Every harness has its own form (a rules folder with a glob or `paths` key, path-scoped instruction files, steering files, nested instruction files), and any of them counts.

Rules are not skills. A skill loads when the model judges that a task matches its description, so it may or may not load. A rule loads because the harness decides, every time the condition holds. That makes rules the right place for constraints that must hold in one area, and skills the right place for workflows.

## Why it matters

A badly written rule (many constraints in one, no reason, a scope that matches nothing) either never loads or gets skipped, so the agent breaks the constraint in exactly the area it was meant to protect. Every extra rule also lowers the odds that all of them hold together (see "How context loads" in [../harness-primer.md](../harness-primer.md)).

## How to check

Look in the `scoped rules` column of [../harnesses.md](../harnesses.md) for each detected harness, and open every rule file you find. For each rule, read its scope (the glob, `paths`, `applyTo` or trigger) and its body. Count the rules that are always on and the ones that are scoped.

This check judges only the quality of the rule files that exist. Area constraints that sit in the entry file instead of a rule, and guidance in the wrong layer, are judged under `layer-fit`.

- present: each rule holds one constraint with its reason, its scope matches folders that really exist, and the set is small (a handful, not dozens). A repo with no rule files at all is also present: say so in the evidence.
- weak: rules exist but fall short. Name which: a rule holds many unrelated constraints; rules give no reason; a glob matches nothing in the repo; most rules are always on when they only apply to one area; the same constraint appears in two rules or in a rule and the entry file; a rule repeats what a linter already enforces; there are so many rules that they cannot all hold; or rules exist for one harness only while the team uses several.
- missing: rule files exist but none of them load, because every scope matches nothing or they sit in a folder no detected harness reads.

## How to add or fix

Start from the rules that exist, and from what `layer-fit` says should move into rules. Write each rule in the harness's own format, and check the exact frontmatter keys against the current docs from the best practices lookup.

Write one constraint per rule, with its reason and what to do instead: "Do not do X because Y; do Z instead." For a rule with a trigger, write "When <trigger>, do <response>." For example (Claude Code shown):

```markdown
---
paths:
  - "<migrations folder>/**"
---
Do not edit a migration that has already been merged, because other environments have already run it. Add a new migration instead.
```

For the other detected harnesses, use the folder and scope key from the `scoped rules` column of [../harnesses.md](../harnesses.md). If the team uses several harnesses, keep one source of truth and generate or bridge the others, so copies do not drift.

When rules exist but are weak:

- **Too many:** merge duplicates, delete rules a linter, type checker or hook already enforces, and move workflows into skills.
- **Too broad:** split a rule that holds several constraints, and give each its own scope.
- **Dead scopes:** fix globs that match nothing, or delete the rule.
- **Machine-checkable:** if a rule can be checked by a tool, propose the hook or gate instead and delete the rule once it is in place (see "Picking the layer" in [../harness-primer.md](../harness-primer.md)).

Rules can be layered: a base set for the whole org, then per language, per framework, and per team. Keep each layer short. When the team keeps typing the same context into chat by hand ("remember we use X here"), that is a rule or a skill waiting to be written.

## How to verify

1. For each rule, list the files its scope matches (`git ls-files '<glob>' | head`). An empty list is a dead rule.
2. Parse each rule's frontmatter (a YAML parse at minimum).
3. Grep for duplicates between rules and the entry file.
4. If you can, open a fresh session, ask the agent to edit a file in the scoped area, and check that it cites the rule. Where the harness can list loaded context, use that.

## If declined

The user accepts that the rules they have may not load or may not be followed, and that the agent breaks those constraints when it works in that area.
