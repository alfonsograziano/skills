# Harness report: <repo>

- **Updated:** <date> · **Index:** <index>/100 (<change since last run, or "first run">)
- **Stack:** <language, framework, build system, as found>
- **Harness:** <detected harnesses and the signal for each, or "not detected">

This file is written by the improve-harness skill. The sections above the log show the state today and are rewritten on every run. The log at the bottom keeps the history: one entry per run, newest on top, started when the report is first written and finished at the end of the run. Old entries are never edited. Every check is named by its slug.

## Score

| part | score | present | weak | missing | declined | n/a |
|---|---|---|---|---|---|---|
| guides | | | | | | |
| sensors | | | | | | |
| guardrails | | | | | | |
| **index** | **<index>** | | | | | |

## Best practices for <harness>

<Three to six current practices from the harness's own docs, each with its status in this repo and the doc link. If no lookup was possible, say why.>

- <practice>: <✓ / ~ / ✗> <one line of evidence> ([docs](<url>))

## Findings

Weak and missing checks, critical first. Inside a tier, cheapest first.

### `<slug>`: <short title> (<critical | important | nice>, <part>)

- **Status:** <weak | missing>
- **Evidence:** <what you found, with paths or the command and its output; for missing, where you looked>
- **Why it matters:** <one line: what goes wrong for an agent here without it>
- **Fix:** <one or two lines, specific to this repo>
- **Unblocks:** <other slugs this fix unblocks, or leave the line out>

## Docs

<What docs exist, where they live (repo, Jira, Confluence, other), and whether the agent can reach them. Then the docs worth writing, one line each: what, where, which slug it fixes.>

## Declined

| slug | reason | since (its `updated` date) |
|---|---|---|

## Present

| slug | evidence |
|---|---|

## Not applicable

| slug | why |
|---|---|

## Open questions

<Anything the repo could not answer and the user has not answered yet. Leave this section out when there are none.>

## Log

- **<date>:** <first run, or what changed> · index <before> → <after, or "not applied"> · applied: <slugs> · declined: <slugs>
