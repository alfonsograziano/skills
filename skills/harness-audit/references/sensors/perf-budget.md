# Performance budget

Slug: `perf-budget`.

## What it is

A CI check that fails when a change makes the app slower or heavier than an agreed limit. For a frontend that is a page-speed budget or a bundle size limit; for backend hot paths it is a benchmark gate that compares the PR with the base branch. Any ecosystem's form counts.

## Why it matters

Agents add a dependency to save ten lines, or move a call inside a loop, and the tests still pass. A budget makes the regression visible on the PR that caused it, while the fix is still one revert away.

## How to check

Frontend: `lighthouserc.*` or `.lighthouserc.*` (Lighthouse CI), a `size-limit` key or `.size-limit.*`, bundlewatch config. Backend: benchmark files with benchmark.js or tinybench (`*.bench.ts`, `bench/`, JS/TS), pytest-benchmark (Python), `Benchmark*` functions compared with benchstat (Go), criterion in `benches/` (Rust), JMH sources (Java), BenchmarkDotNet (.NET). Then look for a CI step that compares results and fails.

- present: a budget or benchmark gate runs as a gate (the check command or CI) on the frontend or the known hot paths, and fails on a regression.
- weak: benchmarks exist but run only by hand, or results are printed and never compared, or budgets are set so loose they never fail.
- missing: a frontend or known hot paths, and no budget config or benchmark of any kind.

## How to add or fix

Set each budget at today's level, with a small margin, so it blocks regressions without blocking work on day one. Measure first, then write the number down. A Lighthouse CI example:

```json
{
  "ci": {
    "collect": { "url": ["http://localhost:<port>/"] },
    "assert": { "assertions": {
      "categories:performance": ["error", { "minScore": <today's score> }],
      "resource-summary:script:size": ["error", { "maxNumericValue": <today's bytes + margin> }]
    } }
  }
}
```

A bundle limit with size-limit in `package.json`: `"size-limit": [{ "path": "<dist entry>", "limit": "<today's size> kB" }]`. For a backend, write a benchmark for the one or two hot paths the user names, run it on the base branch and on the PR, and fail when it is slower by more than a set percent. Benchmarks are noisy on shared CI runners, so keep the threshold loose or use a dedicated runner.

Add the step to CI and one line to the instruction file: a change that breaks the budget needs a reason, not a higher budget.

## How to verify

Run the check on the current tree: it passes. Then add a large dependency or a slow loop in a scratch change and confirm it fails.

## If declined

The user accepts that the app can get slower or heavier with each change, and that nobody will see it until users do.
