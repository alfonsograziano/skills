# Check catalog

Every check the skill runs. Each check has a **slug**, its only name.

`scripts/score.mjs` reads this table to learn each check's part and tier. Keep the table shape exactly as it is (one row per check, six columns, no `|` inside a cell), or the script cannot read it.

## How to use this table

- **part** is where the check sits in the harness: `guides` feed context forward before the agent writes code, `sensors` give the agent feedback after it writes code, `guardrails` stop or route risky actions.
- **tier** sets the weight inside its part: `critical` (3), `important` (2), `nice` (1).
- **when** says when the check applies. If the condition is false for this repo, the status is `n-a` with a one-line reason, and you move on without opening anything else. `always` means it always applies. "`<slug>` is present" in a when means that check's status is `present` or `weak`.
- **detect** is the one-line test. Judge the check from the inventory with this line.
- **file** is the reference file with the full check. Several slugs can share one file when they are facets of one artifact.

**One owner per gap.** Each gap lowers exactly one check. A missing test suite makes `tests` missing and turns `coverage`, `tests-fast` and `mutation` into `n-a` through their when lines; it does not also zero them. CI that skips a check lowers `ci`, not the skipped check: "a gate" in a detect line means the check command, a hook or CI, and whether CI runs it is judged under `ci`. In the same way, a check that exists but is not in the check command lowers `check-command`, not the check: judge `lint`, `format` and `types` on whether they work and how strict they are. A literal token in a config lowers `secrets-hygiene` only. The check files say which slug owns each gap; when you find a gap, record it under its owner and nowhere else.

Statuses: `present` (it is there and does its job), `weak` (it is there but falls short of the detect line), `missing` (nothing in this repo does this job), `declined` (the user chose not to have it, with a reason), `n-a` (the when condition is false).

## Catalog

| slug | part | tier | when | detect | file |
|---|---|---|---|---|---|
| `agents-file` | guides | critical | always | An agent instruction file exists (AGENTS.md or the harness's own file) and every detected harness actually loads it, for example a CLAUDE.md that imports `@AGENTS.md` | guides/agents-md.md |
| `agents-commands` | guides | critical | always | The instruction set names the build, test, lint and full-check commands with real flags, near the top, and every one of them exists and runs | guides/agents-md.md |
| `agents-boundaries` | guides | critical | always | Boundaries in three tiers (always, ask first, never), each with a reason, every "don't" paired with a "do", and "never commit secrets" among them | guides/agents-md.md |
| `agents-links` | guides | important | agents-file is present | Every path, link and pointer in the instruction set resolves | guides/agents-md.md |
| `agents-size` | guides | important | agents-file is present | The entry file is under about 200 lines and about 5k tokens (bytes / 4), and all always-loaded instruction files together stay under 32 KiB | guides/agents-md.md |
| `agents-freshness` | guides | important | agents-file is present | The file was touched recently enough for how active the repo is, and two or three of its claims still match the code | guides/agents-md.md |
| `agents-stop` | guides | important | always | A "when unsure" section lists concrete stop-and-ask triggers (repeated test failures, two valid approaches, data outside tests, output that contradicts the spec) | guides/agents-md.md |
| `agents-handoff` | guides | nice | always | A convention for a notes or handoff file (goal, decisions, done, next, open questions) so a long task survives a fresh session | guides/agents-md.md |
| `agents-nested` | guides | nice | monorepo or several packages | Packages or apps an agent works in have their own nested instruction file, and the closest file wins | guides/agents-md.md |
| `rules` | guides | nice | always | Constraints that apply to one area live in path-scoped rules that load on their own (for example `.claude/rules` with `paths`, `.cursor/rules` with globs, `.github/instructions` with `applyTo`), one constraint plus its reason per rule, kept few | guides/rules.md |
| `layer-fit` | guides | important | the repo has an instruction file, rules, skills or MCP config | Each piece of guidance sits in the right layer: workflows in skills, area rules in scoped rules, mechanically checkable musts in hooks or gates, judgment calls such as architecture choices in ADRs plus review | guides/layer-fit.md |
| `context-budget` | guides | important | the repo has an instruction file, rules, skills or MCP config | The always-on cost beyond the entry file stays small: always-on rules, the skill catalog and MCP tool schemas, with fewer than about 40 MCP tools active (the entry file itself is judged under agents-size) | guides/context-budget.md |
| `docs-context` | guides | important | always | Each area an agent works in has a doc it can reach, linked from the instruction set, none orphaned, and docs change in the same PRs as the code | guides/docs-context.md |
| `docs-architecture` | guides | important | always | An architecture overview exists, and decisions are recorded as ADRs or design docs with the decision, the reason and the alternatives | guides/docs-architecture.md |
| `docs-external` | guides | important | the user says docs or tickets live outside the repo | External docs (Jira, Confluence, Azure DevOps, Notion, Google Drive and similar) are reachable by the agent through a CLI or an MCP server | guides/docs-external.md |
| `cross-repo` | guides | important | the code calls other services or is called by them | API and event contracts are committed (OpenAPI, Protobuf, event schemas) and the instruction set has a short upstream and downstream section | guides/cross-repo.md |
| `sdd` | guides | important | an app or service with ongoing feature work | A spec-driven development framework or convention is in use (for example `.specify/`, `openspec/`, `_bmad/`, `.kiro/specs/`, or a `specs/` folder with a template) | guides/sdd.md |
| `spec-shape` | guides | nice | sdd is present | The newest specs have testable acceptance criteria, non-goals, and failure or rollback criteria where money, data or security is touched | guides/sdd.md |
| `spec-in-pr` | guides | nice | sdd is present | Specs change in the same PR or commit as the code they describe | guides/sdd.md |
| `cli-scripts` | guides | important | always | Task-runner targets or scripts exist for the common jobs (setup, run, seed, migrate, release) and they work | guides/cli-scripts.md |
| `skills` | guides | important | always | Repo skills or commands cover the workflows the team repeats, each with a concrete trigger description. Third-party skills count when a detected harness loads them and they fit this repo (no tools, folders or harness they assume but this repo lacks) | guides/skills.md |
| `skill-evals` | guides | nice | the repo has its own skills | Each repo skill has a few prompts that should trigger it, one or two that should not, and what a good result looks like | guides/skill-evals.md |
| `mcp` | guides | important | the agent needs outside systems (database, tracker, browser, cloud) that the detected harnesses do not already provide built in | A committed MCP config, or a CLI plus a skill, covers the outside systems the agent needs, each with a stated use case | guides/mcp.md |
| `dev-env` | guides | important | always | A fresh checkout can be brought up the same way every time: devcontainer, Nix, mise or asdf versions, a setup script, or documented steps that work | guides/dev-env.md |
| `scaffolds` | guides | nice | the team repeats an "add a new X" task | A generator, template or skill creates the boilerplate for the common task | guides/scaffolds.md |
| `lsp` | guides | nice | a typed language in a large codebase | The agent can query a language server for definitions, references and diagnostics, through a plugin or an MCP server | guides/lsp.md |
| `subagents` | guides | nice | a detected harness supports custom agents | Custom agents exist for repeated roles, each with a scoped tool list, for example a read-only reviewer on a different model | guides/subagents.md |
| `check-command` | sensors | critical | always | One command runs every check this repo has (for example `make check`, `npm run ci`, `just check`) and passes on a clean tree | sensors/check-command.md |
| `tests` | sensors | critical | the repo contains code | An automated test suite exists in whatever form this ecosystem uses, and it passes on a clean checkout | sensors/tests.md |
| `tests-fast` | sensors | important | tests is present | A scoped run (one file or one pattern) works, or the whole suite runs in under about 10 seconds; failures say what broke, not only that something did; flaky tests are tracked rather than retried blindly | sensors/tests-fast.md |
| `coverage` | sensors | important | tests is present | Coverage is measured, the critical paths are covered, and legacy hot spots are pinned by characterization tests before agents change them | sensors/coverage.md |
| `lint` | sensors | critical | the repo contains code | A linter or static analyzer is configured for each main language and passes on a clean checkout | sensors/lint.md |
| `format` | sensors | important | the repo contains code | A formatter config is committed and a check-mode command exists that fails on unformatted files | sensors/format.md |
| `types` | sensors | critical | the language has a type checker | Type checking runs in the strictest mode that is practical, or at least blocks new errors on legacy code | sensors/types.md |
| `pre-commit` | sensors | important | always | A git hook runs the fast checks (format, lint, secrets) in under about 30 seconds, and it is installed by the setup path | sensors/pre-commit.md |
| `ci` | sensors | critical | always | CI runs on every change before it merges, blocks the merge when it fails, and runs every check the repo has | sensors/ci.md |
| `secret-scan` | sensors | critical | always | A secret scanner (gitleaks or equivalent) runs in the pre-commit hook and as a gate (the check command or CI) | sensors/secret-scan.md |
| `dep-scan` | sensors | critical | the repo has third-party dependencies | Dependencies (and built images, if any) are scanned for known vulnerabilities, and high or critical findings fail a gate (the check command or CI) | sensors/dep-scan.md |
| `dep-updates` | sensors | important | the repo has third-party dependencies | Dependabot, Renovate or equivalent opens update PRs, with low-risk updates grouped | sensors/dep-updates.md |
| `sast` | sensors | important | the repo contains code | Static security analysis (Semgrep, CodeQL or equivalent) runs as a gate (the check command or CI) and fails on new high-severity findings | sensors/sast.md |
| `llm-review` | sensors | important | always | A review skill, saved prompt or PR bot reviews changes against a checklist, with a fixed verdict format, ideally on a different model than the author | sensors/llm-review.md |
| `hook-checks` | sensors | important | a detected harness supports hooks | An agent hook runs format, lint or type checks right after the agent edits a file | sensors/hook-checks.md |
| `e2e` | sensors | important | the repo has a UI or an HTTP app | End-to-end tests or browser automation exist and the agent can run them | sensors/e2e.md |
| `iac-scan` | sensors | important | the repo has infrastructure as code | IaC files are scanned for misconfiguration by a gate (the check command or CI) (Checkov, Trivy or equivalent) | sensors/iac-scan.md |
| `arch-fitness` | sensors | nice | a layered app with boundaries worth keeping | Dependency and import boundaries are enforced by a gate (the check command or CI) (dependency-cruiser, ArchUnit, import-linter or equivalent) | sensors/arch-fitness.md |
| `contract-tests` | sensors | nice | cross-repo is present | Breaking API or schema changes fail a gate (the check command or CI) (OpenAPI or Protobuf diff, Pact or equivalent) | sensors/contract-tests.md |
| `mutation` | sensors | nice | tests exist and there is critical logic | Mutation testing runs on the changed files of critical paths | sensors/mutation.md |
| `property-tests` | sensors | nice | parsers, serializers, money, math or data transforms that handle input from users or other systems (not only files the team writes by hand) | Property-based tests cover them (fast-check, Hypothesis or equivalent) | sensors/property-tests.md |
| `dead-code` | sensors | nice | the repo contains code | Unused files, exports and dependencies are reported or blocked (knip, vulture or equivalent) | sensors/dead-code.md |
| `perf-budget` | sensors | nice | a frontend or known hot paths | A performance budget or benchmark gate runs as a gate (the check command or CI) | sensors/perf-budget.md |
| `query-perf` | sensors | nice | the code talks to a database | N+1 queries, query counts or slow plans are caught by a test or CI check | sensors/query-perf.md |
| `a11y` | sensors | nice | a user-facing UI | Accessibility checks run in tests, and user-facing strings are not hardcoded where the app is translated | sensors/a11y.md |
| `pr-size` | sensors | nice | the team works through pull requests | A CI step or bot flags pull requests that are too large to review | sensors/pr-size.md |
| `permissions` | guardrails | critical | always | Agent permissions are committed in the repo, never default to a bypass mode, deny destructive commands and secret files, and ask before risky ones | guardrails/permissions.md |
| `secrets-hygiene` | guardrails | critical | always | Ignore rules cover env files and keys, an example env file shows the shape, no secret is committed, test fixtures hold no real personal data, and the instruction file says where secrets come from | guardrails/secrets-hygiene.md |
| `hook-guards` | guardrails | important | a detected harness supports hooks | Pre-action hooks block edits to generated or vendored code and hand edits to lockfiles, plus any dangerous command the harness permissions cannot express | guardrails/hook-guards.md |
| `review-paths` | guardrails | important | more than one person works on the repo | CODEOWNERS or a must-review list routes sensitive paths (auth, payments, migrations, infra, CI workflows) to a human, and the list protects itself | guardrails/review-paths.md |
| `content-gate` | guardrails | nice | the team works through pull requests | Destructive SQL, disabled or skipped tests and removed feature flags in changed lines force a human review | guardrails/content-gate.md |
| `pr-template` | guardrails | nice | the team works through pull requests | A PR template asks for the spec link, how each acceptance criterion is tested, and the risk | guardrails/pr-template.md |
| `mcp-trust` | guardrails | important | MCP servers are configured | MCP servers come from known sources, are pinned to versions, use least-scope tokens, and an allow or deny list exists | guardrails/mcp-trust.md |
| `skill-trust` | guardrails | nice | third-party skills are installed | Third-party skills are vendored or pinned, arrive through a PR, and skills with side effects are user-invoked only (credentials in skills are judged under secrets-hygiene) | guardrails/skill-trust.md |
| `ci-agents` | guardrails | critical | agents run in CI or on a schedule | Those agents use read or comment tokens, open PRs instead of merging, have max turns, a timeout and a spend cap, and never see production secrets | guardrails/ci-agents.md |
| `worktrees` | guardrails | nice | agents run in parallel on this repo | A worktree helper or doc covers setup, copying ignored env files, separate file ownership and cleanup | guardrails/worktrees.md |
| `migration-safety` | guardrails | important | the repo has database migrations | Migrations follow expand and contract, ship apart from the code that needs them, and have a rollback or roll-forward note | guardrails/migration-safety.md |
| `staged-rollout` | guardrails | nice | the repo deploys a running service with users, data or uptime at stake (not a static or content site) | Changes reach users a slice at a time (flags off by default, canary, staged rollout), and old flags are tracked | guardrails/staged-rollout.md |
| `rollback` | guardrails | important | the repo deploys a running service | A bad change can be undone without a rebuild, including changes to data | guardrails/rollback.md |
| `observability` | guardrails | nice | the repo deploys a running service with runtime logic (an API, jobs or server code, not only pages built ahead of time) | Logs, metrics, traces and alerts exist, and the agent can read them | guardrails/observability.md |
| `incident-to-check` | guardrails | nice | the repo has git history | Fixes come with a regression test, and past incidents show up in rules or the review checklist | guardrails/incident-to-check.md |
| `harness-owner` | guardrails | nice | more than one person works on the repo | CODEOWNERS or a doc names who owns the harness files (instructions, rules, skills, MCP list, review prompt) | guardrails/harness-owner.md |
| `learn-loop` | guardrails | nice | always | Harness files change alongside fixes in the git history, so lessons from agent runs turn into rules, skills or checks | guardrails/learn-loop.md |
