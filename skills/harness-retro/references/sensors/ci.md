# Continuous integration

Slug: `ci`.

## What it is

A system that runs the repo's checks on every change, on a clean machine, before the change merges, and blocks the merge when a check fails. Any CI system counts, including a script on a build server that someone set up years ago.

## Why it matters

Local checks can be skipped or forgotten by the agent, so CI is the one place every change goes through, and every other sensor protects the main branch only once CI runs it.

## How to check

Look for the config: `.github/workflows/*.yml` (GitHub Actions), `.gitlab-ci.yml`, `azure-pipelines.yml`, `bitbucket-pipelines.yml`, `.circleci/config.yml`, `Jenkinsfile`, `.buildkite/`, `.drone.yml`, `.woodpecker.yml`, TeamCity settings, or a build script the README says runs on a server. Then answer four questions:

1. **Does it exist?** A config file that runs on this repo.
2. **Does it run before merge?** The triggers include pull or merge requests (`pull_request`, `merge_request_event`, PR triggers), not only pushes to the main branch or a nightly schedule. A CI that runs after merge finds the problem once it is already on main.
3. **Does it block?** A failed run stops the merge. On GitHub, check branch protection or rulesets with `gh api repos/<owner>/<repo>/branches/<branch>/protection` or `gh api repos/<owner>/<repo>/rulesets` if `gh` is signed in; you need admin rights to read some of it. If you cannot tell, ask the user in the questions round rather than guessing. Some plans do not offer merge blocking at all: on GitHub, branch protection and rulesets on a private repo need a paid plan, and the API answers 403 with "Upgrade to GitHub Pro or make this repository public". Then the answer is no: record the plan limit in the evidence, keep the check `weak`, and put the choice (paid plan, public repo, or accept it) in the plan as a shared-settings step. Never mark it `present` because the setting cannot be read.
4. **Does it run every check, through the check command?** This item owns both gaps for the whole catalog. Compare the CI steps with the checks the repo has locally: the `check-command`, tests, lint, types, format in check mode, secret, dependency and static security scans. Name every local check CI does not run. Then see whether CI calls the `check-command` or keeps its own list of steps. Its own list is fine only while it matches; a list that has already drifted from the check command counts as a gap.

- present: all four are yes.
- weak: it exists but runs only after merge, or does not block, or skips checks the repo has, or keeps its own step list that has drifted from the `check-command`. Name which.
- missing: no CI of any kind.

Also note, without changing the status: third-party actions pinned to a tag instead of a commit SHA, `permissions` not set (the token then gets the repo or org default, which is read-write on older repos), and runs longer than about 15 minutes (agents and humans start working around slow CI).

## How to add or fix

Use the CI system the team already uses, or the one their code host provides (GitHub Actions on GitHub, GitLab CI on GitLab, Azure Pipelines on Azure DevOps). Ask before you pick one if the host is not clear.

Keep the workflow thin: install, then run the one check command. If `check-command` is missing, add it first, in the same plan, so CI and the agent run the same thing. A minimal GitHub Actions workflow:

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}
jobs:
  check:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<pinned-sha>
      - uses: <setup action for this stack>@<pinned-sha>
      - run: <install command>
      - run: <check command>
```

`cancel-in-progress` only cancels older runs on pull requests, so every run on the main branch finishes. Pin each action to a full commit SHA, with the version in a comment. Use the stack's own setup action and cache (`actions/setup-node`, `actions/setup-python`, `actions/setup-go`, and so on).

When CI exists but is weak:

- **Runs after merge only:** add the pull or merge request trigger.
- **Skips checks or has drifted:** replace the separate steps with the check command, or add the missing steps. Checks that need network or a built image (an image scan, for example) can stay as their own steps after the check command.
- **Does not block:** making a check required is a branch protection or ruleset setting (on GitHub, through `gh api` with admin rights). This is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

## How to verify

1. Lint the config if a linter is available (`actionlint`, `gitlab-ci-lint` through the API, or a YAML parse at minimum).
2. Run the check command locally on a clean tree; it must pass, or CI will be red from day one. If it fails, tell the user before you finish, since the fix is a separate decision.
3. Tell the user the first real run happens when they push a branch or open a PR, and what to look for. Do not push on their behalf unless they ask.

## If declined

The user accepts that nothing stops a change that fails the checks from reaching the main branch, and that every other sensor protects only the machines where someone remembers to run it.
