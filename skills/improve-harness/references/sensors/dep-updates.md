# Automated dependency updates

Slug: `dep-updates`.

## What it is

A bot or scheduled job that watches the repo's dependencies and opens pull requests to update them, with low-risk updates grouped so the team is not flooded. Any update bot on any code host counts.

## Why it matters

When dependencies drift for a year, agents meet deprecated APIs and security fixes they cannot take without a big, risky bump; small regular update PRs keep the gap small and each one runs through the checks.

## How to check

Look for `.github/dependabot.yml`, a Renovate config (`renovate.json`, `renovate.json5`, `.renovaterc`, `.github/renovate.json5`, or a `renovate` key in `package.json`), Renovate running as a pipeline on GitLab, Azure DevOps or Bitbucket, or a scheduled CI job that bumps versions and opens a PR. Read the config:

1. **Every ecosystem covered?** Each package manager in the repo (npm, pip, Go modules, Maven, Gradle, Cargo, Bundler, NuGet, Composer), plus CI actions and Docker base images, which are easy to forget.
2. **Grouped?** Low-risk updates (patch and minor, dev dependencies) are grouped into one PR on a schedule, instead of one PR per package.
3. **Working?** Open and recent update PRs exist (`gh pr list --author app/dependabot` or `--author app/renovate`), and they are being merged, not piling up.

- present: a bot covers every ecosystem in the repo, including CI actions and base images, groups low-risk updates, and its PRs get merged.
- weak: a bot is set up but misses an ecosystem (often CI actions or Docker), or opens one PR per package with no grouping, or dozens of its PRs sit open and unmerged. Name which.
- missing: no update bot and no scheduled job.

A Renovate config kept in a `renovate` key of `package.json` is deprecated. It does not change the status, but the fix moves it to `renovate.json`.

## How to add or fix

Use Dependabot on GitHub when the team wants no extra app, and Renovate when they need more control or are on another host. A Dependabot example:

```yaml
version: 2
updates:
  - package-ecosystem: "<npm|pip|gomod|maven|gradle|cargo|bundler|nuget|composer>"
    directory: "/"
    schedule:
      interval: "weekly"
    groups:
      minor-and-patch:
        update-types: ["minor", "patch"]
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
  - package-ecosystem: "docker"
    directory: "/"
    schedule:
      interval: "weekly"
```

Add one entry per ecosystem and per folder that has its own manifest. Check the current docs for the exact group options.

For Renovate, keep the config in `renovate.json` (move it there if it lives in `package.json`), start from its recommended preset, and add `packageRules` that group patch and minor updates. Installing the Renovate app on the repo or org is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

Automerge only if the user asks for it, and only for patch and minor updates of dev dependencies, and only when CI is green. Major updates and runtime dependencies always get a human review. Never set automerge on a repo whose CI does not block merges (see `ci`).

## How to verify

1. Validate the config: Dependabot shows parse errors in the repo's Insights or Dependency graph page; Renovate has `renovate-config-validator` (`npx --package renovate -- renovate-config-validator`).
2. Confirm every ecosystem in the repo has an entry.
3. The first update PRs appear on the next scheduled run after the config is merged. Tell the user what to expect and that the first batch can be large.

## If declined

The user accepts that dependencies age until an upgrade becomes a big project, and that security fixes in new versions arrive only when someone remembers to look.
