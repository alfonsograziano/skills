# Risky-content gate

Slug: `content-gate`.

## What it is

A CI check that reads the changed lines of a pull request, looks for risky patterns, and forces a human review when it finds one. Path gates (`review-paths`) look at where a change is; this gate looks at what it says, wherever it is. Any form counts: a small script that greps the diff, a Danger rule in any language, a diff-only rule set in an existing scanner, or a bot that labels PRs.

## Why it matters

An agent can add a `DELETE FROM users` in a test helper, skip the one test that caught a bug, or delete a feature flag while "cleaning up", for reasons that look fine in its own context, and a reviewer skimming a large diff can miss those lines.

## How to check

This check applies when the team works through pull requests. It scores only three pattern groups. `eval`, `exec`, `shell=True` and similar patterns are judged under `sast`, and credential shapes under `secret-scan`.

Look in CI config and bot config (`dangerfile.js`, `dangerfile.ts`, `Dangerfile`, `.semgrep/`, scripts under `scripts/` or `.github/scripts/` that read `git diff`). Then see which groups it covers:

- **Destructive SQL:** `DROP`, `TRUNCATE`, `DELETE` without `WHERE` (including `ALTER ... DROP COLUMN`).
- **Disabled or skipped tests:** `.skip`, `xit`, `xdescribe`, `@Ignore`, `@Disabled`, `@pytest.mark.skip`, `t.Skip(`, `#[ignore]`.
- **Removed feature flags:** removed lines that match the flag library's call or config.

- present: a gate runs on every PR, covers the groups that apply to this stack, and its result reaches a human (a label, a reviewer request or a required check).
- weak: it covers only some of the groups that apply, or it only prints a warning in the log that nobody reads.
- missing: nothing scans the changed lines of PRs for any of the three groups.

## How to add or fix

Start small: one script, the patterns that fit this stack, run on added lines (and removed lines for flags). A sketch:

```bash
#!/usr/bin/env bash
# scripts/content-gate.sh <base-ref>
set -euo pipefail
added=$(git diff --unified=0 "origin/$1"...HEAD | grep -E '^\+[^+]' || true)
removed=$(git diff --unified=0 "origin/$1"...HEAD | grep -E '^-[^-]' || true)
hits=$(printf '%s\n' "$added" | grep -inE 'drop (table|database|column)|truncate |delete from [a-z_."]+ *;|\.skip\(|\bxit\(|\bxdescribe\(|@Ignore|@Disabled|pytest\.mark\.skip|t\.Skip\(|#\[ignore\]' || true)
flags=$(printf '%s\n' "$removed" | grep -inE '<flag call pattern for this repo>' || true)
if [ -n "$hits$flags" ]; then printf 'Risky lines need a human review:\n%s\n%s\n' "$hits" "$flags"; exit 1; fi
```

Run it in CI on pull requests, with the base branch fetched. On GitHub a reviewer cannot override a failing required check (only admins or ruleset bypass actors can), so make the job a required check that passes once a reviewer adds a `human-reviewed` label, and re-run it on `labeled` events:

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened, labeled]
jobs:
  content-gate:
    if: ${{ !contains(github.event.pull_request.labels.*.name, 'human-reviewed') }}
    # A skipped job counts as passing for a required check. Confirm this against the current docs.
```

If the repo already uses Danger or a diff-capable scanner, write the rules there instead of adding a new tool.

Making the check required is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md). Add one line to the agent instruction file: "If the content gate flags a line, explain it in the PR description; do not rewrite the line to dodge the pattern, and never add the `human-reviewed` label yourself."

## How to verify

1. Run the script locally against a branch with a test commit that adds one flagged line; it should fail and print the line. Run it on a clean branch; it should pass.
2. Check for false positives on the last few merged PRs (`git diff <old>..<new>` with the same patterns). Too many hits and people will ignore it; trim the patterns.
3. The full proof is the next PR with a flagged line: the check should fail, then pass after a reviewer adds the label.

## If declined

The user accepts that a destructive query, a skipped test or a removed flag outside the guarded paths depends on a reviewer happening to notice it.
