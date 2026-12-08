# Context docs

Slug: `docs-context`.

## What it is

Context docs explain what the code alone does not: the business words, the data model, how tests are laid out, the patterns to copy, what to do when a known thing breaks. Any form in the repo counts (a docs folder, a README per package, a wiki folder, doc site sources, hand-written guides beside generated API docs); docs kept outside the repo are covered by `docs-external`.

## Why it matters

Without a doc it can reach, the agent copies the first pattern it finds, names things its own way and repeats mistakes the team already fixed; a doc that drifts from the code is worse, because the agent trusts it.

## How to check

This check owns two gaps: areas with no doc, and docs that exist but nothing links to. Broken links inside the instruction set are judged under `agents-links`; do not re-prove them.

1. **List the areas** an agent works in: top-level source folders, packages or apps in a monorepo, and the areas with the most recent churn (`git log --since=180.days --name-only --format= | cut -d/ -f1-2 | sort | uniq -c | sort -rn | head -20`).
2. **Find the docs** for each area: `docs/`, `doc/`, `wiki/`, per-folder `README.md`, `CONTRIBUTING.md`, doc site sources (MkDocs, Docusaurus, Sphinx, mdBook, Antora, Hugo), hand-written guides beside generated API docs (Javadoc, rustdoc, godoc, YARD, DocFX, phpDocumentor), and anything the instruction set points to.
3. **Check reachability:** is each doc linked from the instruction set, directly or through one index doc? A doc that only exists is not reachable.
4. **Check that docs move with code:** for a few recent changes to an area, did its doc change in the same commit or PR when it should have? `git log --format='%h %s' -- docs/ | head` and compare dates with the code it covers. Spot-check one or two claims against the code.

- present: each area the agent works in has a doc it can reach from the instruction set, no doc is orphaned, and docs change in the same PRs as the code they describe.
- weak: name what falls short. Some areas have no doc, some docs are not linked from the instruction set, a doc names folders or patterns that no longer exist, or docs are only updated in big catch-up commits long after the code changed.
- missing: no docs beyond a top-level README, or docs exist but none of them is reachable from the instruction set.

## How to add or fix

Use [../doc-types.md](../doc-types.md) to pick which docs to recommend for this repo, and keep the list short. For each one, name the path, the area it covers, and the two or three things it must say for this repo.

- **Missing docs:** propose the few that matter most, usually a domain glossary, a data model doc and a testing guide, plus a conventions doc for the area where agents add similar things most often. Writing them happens only if the user picks this slug. Draft them from the code and git history, mark anything you inferred, and ask the user to check those lines.
- **Orphaned docs:** add a "Docs" index to the instruction set, one line per doc with what is in it:

```markdown
## Docs
- `docs/glossary.md`: business terms and the names we use for them in code
- `docs/testing.md`: test layout, how to run one test, fixture rules
- `<area>/README.md`: <what is in it>
```

- **Docs that drift:** add one line to the instruction set ("When you change behavior in an area, update its doc in the same change"), a checkbox in the PR template under `pr-template`, and, if the team wants it, a line in the LLM review checklist under `llm-review` that flags code changes with no doc change in the same area.

## How to verify

1. Every doc in the index exists (`ls` each path) and has real content.
2. Every area from step 1 of the check maps to at least one doc.
3. Ask a fresh session a question only a doc can answer ("what does <business term> mean here?", "how do I run one test in <area>?"). The answer should come from the doc. Whether docs keep moving with the code can only be seen over the next few PRs.

## If declined

The user accepts that the agent learns the domain only from the code, copies the first pattern it finds, and cannot tell a current convention from an old one.
