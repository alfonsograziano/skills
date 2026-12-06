# Pull request size check

Slug: `pr-size`.

## What it is

A CI step or bot that counts the changed lines in a pull request and flags it when it is too large to review well, asking the author to split it. Any form counts: a rule in a PR bot, a size-label action, merge request size labels, or a few lines of shell in an existing CI job.

## Why it matters

Agents produce huge diffs, a feature, a refactor and a dependency bump in one PR. A reviewer cannot read two thousand lines closely, so they skim and approve, and every other review gate gets weaker.

## How to check

This check applies only when the team works through pull requests (see its when line). Look in CI workflows and bot configs for `dangerfile.*` (Danger in JS, Ruby, Kotlin or Swift), a size-label action, a step that runs `git diff --numstat` or `--shortstat` against the base branch, or GitLab rules that label merge requests by size.

- present: a check flags PRs over a set line limit, excludes lockfiles and generated files from the count, and asks for a split.
- weak: it counts lockfiles and generated files (so it cries wolf and people ignore it), or it only labels with no limit and no message.
- missing: the team works through pull requests and no step, bot or rule looks at PR size.

## How to add or fix

Agree on a limit with the user. An example limit is about 2,000 changed lines, not counting lockfiles and generated files. Start with a warning or a label, not a failure, so it does not block urgent fixes. A shell step in an existing GitHub Actions job (it needs the base branch fetched, for example `fetch-depth: 0` on checkout):

```yaml
- name: PR size
  if: github.event_name == 'pull_request'
  run: |
    lines=$(git diff --numstat origin/${{ github.base_ref }}...HEAD -- . ':(exclude)*.lock' ':(exclude)package-lock.json' ':(exclude)<generated folder>/**' | awk '{s+=$1+$2} END {print s+0}')
    echo "Changed lines: $lines"
    if [ "$lines" -gt <limit> ]; then echo "::warning::This PR changes $lines lines. Please split it."; fi
```

Add one line to the instruction file: keep each PR to one concern and under `<limit>` changed lines; split refactors from features.

## How to verify

Run the same `git diff --numstat` command locally on a branch against the main branch and confirm the count excludes lockfiles and generated files. The real proof is the next PR over the limit.

## If declined

The user accepts that very large agent PRs reach review, where they tend to be skimmed and approved rather than read.
