# Incidents turn into checks

Slug: `incident-to-check`.

## What it is

The habit of turning every bug and incident into something that stops it from coming back: a regression test with every bug fix, and a rule, lint or review checklist line for every past incident, with postmortems kept where people can find them. Any test suite, linter or rule format counts.

## Why it matters

An agent does not remember last month's outage, so unless the lesson lives in a test or a rule, the next agent repeats it with full confidence.

## How to check

Use the git history. Find recent fix commits (`git log --oneline -i --grep='fix' -n 50`, or PRs labelled bug) and check how many touch test files (`git show --stat <sha>`). Look for commits that change rules, lint configs, Semgrep rules, ArchUnit tests, CI `grep` steps, hook guards, the review prompt or the instruction file alongside a fix. Look for a postmortems folder (`incidents/`, `postmortems/`, `docs/incidents/`) or a linked wiki or tracker page, and whether the docs link to it. Check whether the PR template asks for a regression test on bug fixes.

- present: most fix commits add or change a test, past incidents show up as rules, lints or review checklist lines, and postmortems are findable.
- weak: some fixes come with tests but many do not, or incidents are written up but never turned into a rule or check. Say the ratio you saw.
- missing: fewer than one in five recent fix commits touch a test, and no rule, lint or checklist line traces back to an incident.

## How to add or fix

Add one line to the instruction file and the PR template: "Every bug fix adds a test that fails on the old code. If the bug could happen again elsewhere, add a rule, a lint or a review checklist line too, and link the incident." If there is an LLM review prompt (see `llm-review`), add a line that asks it to check for a regression test on fix PRs.

If postmortems exist but are hard to find, link the folder from the docs. Then go through the last three to five incidents with the user and, for each, pick the cheapest durable check: a test, a lint or Semgrep rule, a hook guard, or a review prompt line. One incident can produce more than one. Prefer a hard check when a machine can see the pattern (see "Picking the layer" in [../harness-primer.md](../harness-primer.md)).

Keep the list honest: delete a rule made from a real mistake once a linter or test enforces it, since more rules means each is followed less (see [../harness-primer.md](../harness-primer.md)).

## How to verify

Run the new regression test against the old code (check out the parent commit, or revert the fix locally) and confirm it fails, then confirm it passes on the fix. Run any new lint on the codebase and confirm it flags the old pattern and nothing else. Whether the habit holds can only be seen in the next few fix PRs.

## If declined

The user accepts that fixed bugs can come back without a red build, and that the agent will repeat past incidents because nothing in the repo remembers them.
