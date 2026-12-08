# Must-review paths

Slug: `review-paths`.

## What it is

A list of sensitive paths where a change always needs a human reviewer, wired so the code host enforces it. Any form counts: a CODEOWNERS file backed by a rule that requires code owner review, branch policies with required reviewers per path, default reviewers, owners files, or a CI path filter that adds a label and a required check.

## Why it matters

An agent writes a change to auth, payments, a migration or a CI workflow as fast as a change to a button label, and this list makes sure the expensive ones always reach a person who knows the area, however small the diff looks.

## How to check

This check owns sensitive product paths, CI workflow paths, migrations and the CODEOWNERS file itself. Harness files (the instruction file, rules, skills, MCP list, permissions, hooks, review prompt) are judged under `harness-owner`.

1. **The list exists.** Find the path rules: `.github/CODEOWNERS`, `CODEOWNERS` at the root or in `docs/`, GitLab `CODEOWNERS` with sections, Azure DevOps or Bitbucket path reviewers, Gerrit owners files, or a CI path filter or `danger.js`-style rule that requests reviewers. Read them.
2. **It covers the sensitive paths that exist here.** Look for: auth and session code, payments and billing, anything with `crypto` in the path, database migrations, `infra/**`, `*.tf` and other IaC, and CI config (`.github/workflows/**`, `.gitlab-ci.yml`, `azure-pipelines.yml`, `Jenkinsfile`).
3. **It protects itself.** The CODEOWNERS file (or the gate file) is on its own list.
4. **It is enforced.** A rule requires code owner review on the main branch. On GitHub, `gh api repos/<owner>/<repo>/branches/<branch>/protection` or `gh api repos/<owner>/<repo>/rulesets` shows it if you have the rights; on GitLab, check protected branch settings. If you cannot read it, ask the user rather than guess.
5. **Deploys of critical paths need approval.** Where the repo deploys, production deploys go through an approval step (GitHub environment required reviewers, GitLab protected environments, Azure DevOps approvals and checks).

- present: 1 to 4 hold, and 5 holds where the repo deploys.
- weak: the list misses sensitive paths that exist here (migrations and CI workflows included), or does not list itself, or no setting enforces it, or it names owners who no longer commit (check against recent committers).
- missing: no list of any kind routes sensitive paths to a human.

## How to add or fix

Build the list from the sensitive paths that really exist in this repo, not from a generic template. Name teams rather than single people where the host supports it, so one absence does not block every merge.

```text
# .github/CODEOWNERS
# Sensitive paths: a human from these teams must approve.
/src/auth/                 @<org>/<security-team>
/src/payments/             @<org>/<payments-team>
**/*crypto*                @<org>/<security-team>
/db/migrations/            @<org>/<data-team>
/infra/                    @<org>/<platform-team>
*.tf                       @<org>/<platform-team>
/.github/workflows/        @<org>/<platform-team>
# This file guards itself.
/.github/CODEOWNERS        @<org>/<owners>
```

Harness file lines (instruction file, `.claude/`, review prompt) belong to the `harness-owner` fix; add them in the same file if that block is also approved.

Ask the user for the team or person names; never guess them. Then:

- **Enforcement.** Requiring code owner review (branch protection or a ruleset on GitHub, approval rules on GitLab, branch policies on Azure DevOps) is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).
- **Deploy approvals.** Required reviewers on the production environment are also a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).
- Add one line to the agent instruction file: "Changes under `<paths>` need a human review; say so in the PR and do not try to merge them yourself."

## How to verify

1. On GitHub, the CODEOWNERS file shows no errors in the web view, or `gh api repos/<owner>/<repo>/codeowners/errors` returns an empty list.
2. Every path in the file exists (`git ls-files` or a glob test), so no rule is dead.
3. If the setting was changed, read it back with the same `gh api` call.
4. The real proof is the next PR that touches a listed path: it should request the right reviewer and stay blocked until they approve. Tell the user to watch for that.

## If declined

The user accepts that a change to auth, payments, migrations, infra or CI can merge with only the review it happens to get.
