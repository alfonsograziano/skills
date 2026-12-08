# Architecture fitness checks

Slug: `arch-fitness`.

## What it is

Tests or lint rules that enforce dependency and import boundaries and fail when code crosses one: the data layer must not import the UI layer, a domain module must not import a framework, one bounded context must not reach into another's internals. Any ecosystem's form counts, including build-system visibility rules.

## Why it matters

Agents take the shortest path, so if the UI needs a value the repository class has, the agent imports it, and over time the layers disappear. A rule with an error that names the boundary keeps the shape of the code without a human spotting every import.

## How to check

Look for `.dependency-cruiser.*` or eslint-plugin-boundaries settings in the ESLint config (JS/TS), ArchUnit tests with `@ArchTest` or `ArchRuleDefinition` (Java/Kotlin), `.importlinter` or `[tool.importlinter]` in `pyproject.toml` (Python), `.go-arch-lint.yml` or `depguard` in `.golangci.yml` (Go), NetArchTest tests (.NET), `package.yml` files (Packwerk, Rails), Nx `depConstraints`, Bazel `visibility`. Then check that the check runs in CI or the check command.

- present: at least one real boundary is enforced, and a gate (the check command or CI) fails when it is crossed.
- weak: a config exists but has no rules, only warns, or is not run by any gate.
- missing: a layered app with boundaries worth keeping, and no boundary tool or rule of any kind.

## How to add or fix

Ask the user, or read the ADRs, for one or two boundaries the team would hate to see crossed. Start with those, not a full model of the architecture. A dependency-cruiser example:

```js
// .dependency-cruiser.js
module.exports = {
  forbidden: [
    { name: 'data-not-to-ui', severity: 'error', from: { path: '^src/<data layer>' }, to: { path: '^src/<ui layer>' } },
  ],
};
```

Run it on the current tree. If old code already breaks the rule, list the offenders as known exceptions and block only new ones. Add it to the check command and CI, and add one line to the instruction file naming the boundary and its reason.

Only enforce what a tool can see. Design judgments belong in an ADR and the `llm-review` checklist (see "Picking the layer" in [../harness-primer.md](../harness-primer.md)).

## How to verify

Run the check on the current tree (it passes, or fails only on the listed exceptions). Then add a forbidden import in a scratch change and confirm it fails with a message that names the rule.

## If declined

The user accepts that layer boundaries are kept only by habit and review, and that agent shortcuts will erode them over time.
