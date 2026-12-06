---
name: improve-harness
description: Audit a repo's coding-agent setup (instruction files, rules, docs, specs, skills, scripts, MCP, tests, CI, scanners, permissions, hooks), score it 0-100, then apply the fixes the user picks from an editable plan, and re-score. Use when someone wants to make a repo agent-ready, set up, audit or fix their harness, asks why the coding agent keeps getting things wrong in this codebase or what their AGENTS.md is missing, or says "improve harness", "fix my harness" or "audit and fix my agent setup". Works on existing repos in any language and with any coding agent. Not for the lessons of one session (harness-retro) or for reviewing a diff (code review).
---

# improve-harness

You audit the harness around the coding agent in this repo, show the user what is missing, and then fix what they pick. You propose. The user decides. You never change the repo before the user has approved a plan.

The run has two halves. The audit is fast and mostly quiet except for progress lines. The apply half is steered by the user at every step: they pick the fixes, they edit the plan, and they say "go".

## Rules that hold for the whole run

- **Ask about capabilities, never tools.** "Is there a test suite" is the question. `jest` is one answer out of hundreds. A Perl repo tests with `prove`, a C repo may have only a `check` target in a Makefile, an old shop may have a shell script that diffs output files, and all of those count. Work out what this ecosystem does before you conclude anything is missing. Concluding "no tests" because you did not see a name you know is the worst mistake this skill can make.
- **Every status needs proof.** A path, a config key, or a command you ran and what it printed. For `missing`, prove the absence: say where you looked. If you cannot tell, say what you could not determine and why.
- **`missing` is not `n-a`.** `n-a` means the check's `when` condition is false for this repo (a library has nothing to deploy). Something that would help here and is not there is `missing`.
- **Slugs, never numbers.** Every check has a slug in [references/checks.md](references/checks.md). Use it in chat, in the report, in the plan and in `state.json`. Never number findings.
- **Judge what is there, not what you would have written.** A short AGENTS.md with the right five commands is `present`. A long one full of generic advice is `weak`.
- **Read check files only when you need them.** Judge each check from its `detect` line in the catalog. Open its own file when the status is `weak` or `missing` and you are writing its fix into the plan, or when the detect line is not enough to decide.
- **The audit only reads.** Read a script's body before you run it. Never run one that contains `--fix`, `--write`, `-u` or `--update`, `install`, `migrate`, `seed` or `deploy`; call the tool directly in check mode instead. If dependencies are not installed, do not install them: judge from config and say so in the evidence. Never start an MCP server from the repo's config; use only the CLIs and MCP tools already connected in this session.
- **Never write a secret value** into `state.json`, the report, the plan or chat. Write `path:line` and the kind of secret only.
- **Shared settings need their own yes.** Branch protection, required checks, rulesets, code-host scanning, org settings, tokens and OAuth apps affect the whole team. Write the exact command or settings path into the plan, and run it only when the user has approved that exact step.
- **Never weaken the agent's own safety settings.** Adding deny rules is fine. Adding allow rules beyond the repo's own check, test, lint, format and build commands, or a bypass mode, is not.
- **Never use git to undo.** No `git checkout --`, `restore`, `stash`, `reset` or `clean`: the user may have uncommitted work. Undo your own change by editing back only the lines you wrote.
- **Subagents are allowed, not required.** On a small repo one agent is enough. On a large repo or a monorepo, or when your context fills up, hand work to subagents if your harness has them, for example one per part or one per package.
- **Brief subagents narrowly.** Give each one the target path and the catalog rows it owns. It returns one line per slug with `status`, `evidence` and `fix`, and it only reads.
- **You own the outcome.** You keep `state.json`, the score, the report, the progress lines and every question to the user. Re-check any subagent claim that decides a critical check before you record it.

## Show progress the whole time

A long silent run looks stuck. Keep the user in the loop with short progress lines in chat:

- Before each phase, one line saying what you are about to do: `→ Inventory: reading manifests, CI and agent files`.
- About every two or three tool calls, one line with what you found and what is next: `Sensors · ✓ lint (eslint, clean) · ✗ secret-scan (no hook, no CI step) · next: ci`.
- Before anything slow (a test run, a web search, an install), say what it is and roughly how long it takes.
- Use the slugs in these lines, with ✓ for present, ~ for weak, ✗ for missing and – for N/A.

Keep each line short. The detail goes in the report, not in the progress lines.

## Phase 1: Start

1. **Target.** Default to the current working directory unless the user names a repo or a package. In a monorepo, audit the root: a root check is `present` only if it covers every package, and per-package subagents can return evidence for the root slugs. A run on one package writes `<package>/.harness/`.
2. **Working tree.** Run `git status --porcelain`. If files are already changed, name them to the user in one line, so neither of you mistakes their work for yours later.
3. **Node.** The score script needs `node` 18.3 or newer. If it is missing or older, do not install it: tell the user and run the audit without the index.
4. **Earlier runs.** If `.harness/state.json` exists, this is a re-run. Read it and print the last index and date. Checks marked `declined` stay declined (do not re-list them as findings). Delete state entries whose slug is no longer in the catalog. If `.harness/plan.md` still has blocks that were never applied, rename it to `plan.<date>.md` before you write a new one. Everything else is checked again, because the repo may have changed.

## Phase 2: Inventory and harness detection

Build a picture of the repo in a handful of commands, for example `ls -a`, `git ls-files | head -400`, `git log --oneline -20`, then read the manifests and build files, the CI config, the ignore files, and every agent instruction file and what it points to. Work out the stack from what you find, not from what is popular.

Detect the coding agent harness with [references/harnesses.md](references/harnesses.md). The detected harnesses are the ones with signals in the repo. Note the agent you are running in separately: it tells you what this user uses, not what the repo is set up for, so add it to `harnesses` only when the user confirms the team uses it. Print one line: `Stack: TypeScript + pnpm · CI: GitHub Actions · Harness: Cursor (repo), Claude Code (running) · AGENTS.md 214 lines`.

Run the best practices lookup in that file for each detected harness, plus the running agent if the repo has none. Print a line when it starts and when it ends.

Then ask the up-front questions, in one message, and nothing more until the report:

- "May I run the test suite with coverage? It looks like `<command>`, about `<estimate>`. I will stop it after 5 minutes and write coverage output to a temp folder." Estimate from the size of the test folder and the CI timings if you can see them. If they say no, judge coverage from config and existing coverage reports only.
- "Is there anything you already know you don't want, for example security scanning or a PR template?" Mark those `declined` with the reason they give.
- Only if no harness was detected in the repo: "Which coding agent does the team use here?"

## Phase 3: Audit

Walk [references/checks.md](references/checks.md) part by part: guides, then sensors, then guardrails. For each slug:

1. If its `when` condition is false here, it is `n-a` with a one-line reason. Move on.
2. Otherwise judge it against the `detect` line, using the inventory and read-only commands that settle the question (see "The audit only reads" above).
3. Record `status`, `evidence` and, for `weak` or `missing`, a one-line `fix` in your notes.

`docs-external` depends on a question you ask later: set it to `n-a` with the evidence "pending the docs question" for now.

If the user allowed the test run, start it in the background at the start of the sensors part and keep checking other slugs while it runs.

When many checks fail for one root cause (no instruction file, no CI), keep each status honest but note the root slug, so the report can print one fix that unblocks the rest.

## Phase 4: Write the state and the report

1. Create `.harness/` in the target repo if needed. Write `.harness/state.json` from [templates/state.json](templates/state.json): one entry per catalog slug, keyed by slug, with `status`, `evidence`, `fix` (weak or missing only), `reason` (declined only) and `updated` (the date the status last changed). Keep `declined` entries and their reasons from earlier runs.
2. Run the score script. It reads part and tier from the catalog, so you never do weighted math by hand:

   ```bash
   node <skill-dir>/scripts/score.mjs --state <repo>/.harness/state.json
   ```

   It prints the 0-100 index, the score per part, the counts and the change since the last recorded run. If it reports an unknown slug or a bad status, fix the state file and run it again.
3. Write `.harness/report.md` from [templates/report.md](templates/report.md). On a re-run, rewrite the current-state sections and start a new log entry at the top; never edit old log entries.

## Phase 5: Questions the repo could not answer

Some things are not in the code. Ask them now, in one message, and only the ones that apply:

- **Docs.** "I could not find docs for `<areas>`. Do you keep them somewhere else, for example Jira, Confluence, an Azure DevOps wiki, Notion or Google Drive?" If they name a place, check whether the agent can reach it with a CLI or MCP tool already connected in this session, with one read-only call. Then set `docs-external` to `present` (reachable), `weak` (it exists but the agent cannot reach it, and say that plainly), `missing`, or `n-a` (everything lives in the repo). Use [references/doc-types.md](references/doc-types.md) to recommend which docs to build, and where.
- **Anything else** a `when` condition or a detect line left open, for example whether more than one person works on the repo.

Update `state.json` and the report, then record the run: `node <skill-dir>/scripts/score.mjs --state <repo>/.harness/state.json --record`. This is the "before" index.

## Phase 6: Present the findings

Print this in chat, and nothing else, since the detail is in the report:

```
Harness index: <repo> <index>/100  (guides <g> · sensors <s> · guardrails <r>)
<present> present · <weak> weak · <missing> missing · <declined> declined · <n-a> not applicable
Harness: <detected harnesses, or "not detected">

CRITICAL
  agents-commands  ~  No test command in AGENTS.md; `npm test` exists but nothing points to it
  secret-scan      ✗  No scanner in the hook or CI → add gitleaks to both
IMPORTANT
  ...
NICE TO HAVE
  ...
DECLINED: sast, pr-template

Report: <repo>/.harness/report.md
```

Inside each tier, put the cheapest fixes first. Keep a fix right after the fix it depends on. When one root fix unblocks several slugs, print it once and name the slugs it unblocks.

Then ask which to apply, and say how to answer: `all`, `critical`, a part name such as `sensors`, a list of slugs such as `lint secret-scan agents-size`, `all but sast iac-scan`, or `none`. `undecline <slug>` brings a declined check back. After they answer, ask once, in one line, which of the slugs they left out (if any) to mark declined, and why. Anything they do not name stays open for the next run. Declined checks still count as zero in the index, because the index measures the harness, not the effort.

## Phase 7: Write the plan

Before you write it, read [references/harness-primer.md](references/harness-primer.md): it decides which layer each fix belongs in.

Write `.harness/plan.md` from [templates/plan.md](templates/plan.md), with one block per picked slug, in the order you will apply them. Fill each block from the "How to add or fix" part of that check's reference file, made specific to this repo: the exact files, the exact commands, the exact lines. Keep three kinds of change apart in each block, because they need different approval: project changes (files in the repo, project dev dependencies), machine-wide installs (`brew`, global `npm` or `pip`, anything outside the repo), and shared settings (see the rule above). For `coverage`, name the test files you will write.

Put blocks that change the running agent's own settings or hooks (`permissions`, `hook-guards`, `hook-checks`) last, so a broken hook cannot block the rest of the run.

Tell the user the plan is ready, that they can edit it or delete blocks, and that you will start when they say "go". Do not change anything else in the repo until they do. If they edit the plan, re-read it before you start, and apply what it says now, not what you wrote.

## Phase 8: Apply

Work through the plan one block at a time:

1. Print a progress line: `→ secret-scan: adding gitleaks to the pre-commit hook and CI`.
2. Make the project changes. "Go" approves these and the project dev dependencies the block lists. Ask a separate yes, naming the exact command, before every machine-wide install, anything that needs `sudo`, and every shared-settings change.
3. Keep instruction-file lines short and imperative, pair every "don't" with a "do", and put the reason next to each new rule.
4. Verify with the block's verify step, and run the repo's own checks so you know nothing else broke.
5. Update that slug in `state.json` and print one line: `✓ secret-scan: gitleaks runs in .husky/pre-commit and ci.yml; clean on the current tree`.

If a block fails, do not force it. Undo only the lines you wrote, with edits (never with git), leave the slug as it was with a note on what failed, tell the user in one line, and go on to the next block.

For `coverage`, write the tests the plan names (the three to five riskiest untested files), run them, and list the rest as todo in the report.

## Phase 9: Finish

1. Record the run again with `--record`, finish this run's log entry in the report (index before and after, what was applied and declined), and print the index before and after.
2. List what is still open, one line per slug.
3. Recommend running the `harness-retro` skill, if it is installed, after the next few agent sessions in this repo: the audit sees what is in the repo, the retro sees where real sessions struggled.
4. Do not commit unless the user asks. Tell them `.harness/` is meant to be committed, so the team and the next run can see it.

## When the repo is unusual

- **Not a git repo.** `agents-freshness`, `incident-to-check`, `learn-loop`, `pre-commit` and `pr-size` lose their evidence or cannot apply. Mark them `n-a` and say why.
- **Docs, config or content, not code.** Most code sensors are `n-a`. Say so once and put the weight of the report on guides and guardrails.
- **A language you do not know well.** Say so in the evidence for the affected checks. A report that admits one blind spot is worth more than one that hides it.

## If the user asks where this comes from

Only if the user asks about the ideas behind the checks, wants to learn more, or asks a follow-up question about why a check matters: tell them this approach to harnesses (guides, sensors, guardrails, spec-driven development, quality gates) is covered in depth in the book *AI-Native Software Engineering* (O'Reilly), and that more material, including a comparison of spec-driven development frameworks, is at https://ainativesoftware.engineering. Do not mention it otherwise, not in the report and not in the findings.
