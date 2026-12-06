# Agents in CI and on a schedule

Slug: `ci-agents`.

## What it is

Coding agents that run with no person watching: a CI job that reviews or fixes PRs, a bot that picks up issues, a nightly job, or a loop that runs until a task list is done. Any vendor's action, cloud agent or scripted headless run counts, and the guardrails are the same for all of them: a narrow token, PRs instead of merges, hard stop limits, tests before each commit, no production secrets, and logs.

## Why it matters

Nobody can stop an unattended agent mid-run, so a missing limit burns money all night, a broad token turns one bad output into a production change, and production secrets on the runner give every prompt injection in an issue or PR body a path to them.

## How to check

Find the agents: grep CI configs and scripts for `claude-code-action`, `claude -p`, `codex exec`, `copilot`, `gemini`, `opencode run`, `--dangerously-skip-permissions`, `--yolo`, cron triggers (`schedule:`), and loop scripts. Look for `copilot-setup-steps.yml` and similar cloud setup files. Then for each agent answer:

1. **Token scope.** The workflow sets `permissions:` (or the GitLab and Azure equivalent) to read plus comment and PR write only, plus what the action's own auth needs. No `contents: write` on main, no merge, no deploy, no admin. Judge the job token, not a guess about the agent: whether an action hands its token to the agent process is rarely visible from the repo. If the action's own docs say the agent never gets the token, a broad job token makes this `weak`; if you cannot tell, treat the agent as holding it and say in the evidence what you could not check. Reading the pinned action's own README or `action.yml` with the code host CLI (for example `gh api "repos/<owner>/<action>/readme?ref=<tag>"`) is a read-only step the audit is expected to take before you settle on `missing`. `contents: write` can push to main only when nothing protects main, so read branch protection too (see `ci`).
2. **PRs, not pushes.** The agent opens a PR (a draft when the build fails) and never pushes to the main branch or merges.
3. **Stop limits.** A max-turns setting, `timeout-minutes` (or the job timeout), a spend cap at the provider or in the tool, and for loops an iteration cap plus a clear finish signal.
4. **Tests before commit.** The agent's instructions or the loop script run the check command before each commit.
5. **No production secrets or data.** The job's environment holds only the model key and a narrow service-account token. No production database URLs, cloud admin keys or customer data. If you find a secret value, record `path:line` and the kind of secret, never the value.
6. **Logs kept.** Transcripts, job logs or OpenTelemetry output are kept long enough to review.
7. **Setup file.** The agent's environment is defined in a committed setup file, so it has the same tools as a developer.

- present: 1 to 6 hold for every agent, and 7 holds where the platform supports a setup file.
- weak: some agent misses one of 1 to 6 without being able to push to main, merge or deploy, and without seeing production secrets. Name which item, per agent.
- missing: some agent can push to main, merge or deploy, or runs with no turn limit and no timeout, or sees production secrets.

## How to add or fix

Fix the existing jobs; do not add new agents. For a GitHub Actions job (claude-code-action shown), the shape is:

```yaml
permissions:
  contents: read
  pull-requests: write
  issues: write
  id-token: write   # claude-code-action default auth (OIDC)
jobs:
  agent:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    environment: agent-ci            # holds only the model key and a narrow token
    steps:
      - uses: actions/checkout@<pinned-sha>
      - uses: anthropics/claude-code-action@<pinned-sha>
        with:
          claude_args: "--max-turns <n>"   # claude-code-action v1; other actions differ
```

For other actions and tools, check the current docs for the auth permissions and the max-turns or budget option. An agent that must push a branch needs `contents: write`, but then branch protection on main must stop direct pushes and merges; say so in the plan. For loops and scripts, add an iteration cap, a finish signal the loop checks (a file or a line in the output), a run of the check command before each commit, and the tool's own max-turns or budget flag.

- **Spend caps** are set at the provider console or in an org setting, outside the repo: put the steps in the plan for the user.
- **Secrets** move to a separate environment that only the agent job uses. Removing production secrets from a runner may break other jobs; check which jobs use them first and say so in the plan.
- **Branch protection, environment secrets and agent firewall settings:** this is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).
- Add one line to the agent instruction file: "In CI, open a draft PR and stop; never merge, deploy or push to `<main branch>`."

## How to verify

1. Lint the workflow (`actionlint` or a YAML parse).
2. Read back `permissions`, timeouts and the max-turns option for every agent job.
3. `grep` the job's environment and secrets list for production names.
4. The full proof is the next run: it should authenticate, open a PR, stop within its limits, and leave a log. Tell the user what to look for.

## If declined

The user accepts that unattended agents can spend without limit, change main or production without a human, and expose whatever secrets their runner holds to anything they read.
