# Spec-driven development

Slugs: `sdd`, `spec-shape`, `spec-in-pr`.

## What it is

Spec-driven development means the work starts from a written spec in the repo, not from a chat message: what the change must do and how to tell it is done, then a plan and a task list. Any framework or home-grown convention counts; what matters is that the artifacts exist and are used.

## Why it matters

An agent given a one-line request fills the gaps with confident guesses, while a spec in the repo gives it a definition of done before the code and a plan that survives a fresh session.

## How to check

**`sdd`** (when: an app or service with ongoing feature work)
- Look for the marks of any framework, a spec folder with a template, a spec skill or command, and spec links in recent PR descriptions or commit messages. Common marks:
  - **Spec Kit:** `.specify/`, a constitution at `.specify/memory/constitution.md`, and `specs/NNN-feature/` folders with `spec.md`, `plan.md`, `tasks.md` and `contracts/`.
  - **OpenSpec:** `openspec/specs/` for the current truth, `openspec/changes/<name>/` with `proposal.md`, `design.md`, `tasks.md` and delta specs, `openspec/changes/archive/` for finished changes, and `openspec/config.yaml`.
  - **BMAD Method:** `_bmad/`, `_bmad-output/`, skills named `bmad-*`, and a `<!-- bmad:context -->` block in `AGENTS.md`.
  - **Kiro:** `.kiro/specs/` and `.kiro/steering/`.
  - **agent-skills:** a skills pack with `spec-driven-development` and `planning-and-task-breakdown` skills and `/spec`, `/plan`, `/build` commands.
  - **Superpowers:** a skills plugin with brainstorming and planning workflows; check its current docs for where it writes files.
  - **A home-grown convention:** a plain `specs/`, `docs/specs/`, `rfcs/` or `design/` folder with a template, or a spec skill or command in the harness.
- present: a framework or convention is set up and used: recent features (look at the last few months of `git log`) have specs in the repo.
- weak: it is set up but not used (the folder has one old example and no recent specs), or plans live only in chat and are never saved, or specs exist with no template so each one has a different shape.
- missing: no framework marks, no spec folder or template, no spec skill or command, and no spec links in recent PRs or commits. Say there are many frameworks, link https://ainativesoftware.engineering/compare as a comparison of them, and recommend Spec Kit as the default if the user has no preference.

**`spec-shape`** (when: `sdd` is present)
- Read the three newest specs.
- present: each has a goal, context, constraints, non-goals and acceptance criteria as checkboxes, each criterion testable on its own; criteria go past the happy path; and when money, data, security or external systems are touched, there is at least one failure-mode, one concurrency, one observability and one rollback criterion. Specs for existing code record observed behaviors and assumed contracts. Specs are one to three pages, and the spec says what, not how (no file paths or tech choices).
- weak: name what falls short in which spec: vague criteria ("works well"), only the happy path, no non-goals, no failure or rollback criteria on a risky change, file paths and library choices inside the spec, or specs so long nobody reads them.
- missing: none of the newest specs has acceptance criteria a test could check.

**`spec-in-pr`** (when: `sdd` is present)
- This check judges only whether specs change in the same PR or commit as the code. What the PR template asks for (a spec link, a criterion-to-test table) is judged under `pr-template`.
- Compare a few recent feature PRs or commits: did the spec change in the same commit or PR as the code?
- present: specs live in the repo and change in the same commit or PR as the code they describe.
- weak: some feature changes land with their spec update, others land without one.
- missing: specs live outside the repo, or none of the recent feature PRs or commits touched a spec.

## How to add or fix

**Pick a framework.** Match it to the team. Spec Kit suits medium to large features in teams that work mostly in GitHub. OpenSpec suits existing code and continuous iteration. BMAD suits teams that want formal roles, review steps and heavy customization. Kiro suits teams that want one integrated product. If the user has no preference, use Spec Kit. Install commands, to confirm against the current docs before you run them:

```bash
uvx --from git+https://github.com/github/spec-kit.git@<version> specify init --here   # Spec Kit (pin the version; check the docs for the agent flag)
npm install -g @fission-ai/openspec@<version>                                         # OpenSpec, then `openspec init`
npx bmad-method install                                                               # BMAD Method
```

**Or build the convention by hand.** These artifacts work with any framework:

- **Constitution or project rules:** conventions, architectural invariants, stack limits and hard prohibitions. Link it from the instruction set.
- **One folder per change**, named with the ticket id when there is one (`specs/<ticket>-<name>/`), holding three files.
- **`spec.md`:** goal, context, constraints, acceptance criteria as checkboxes each testable on its own, non-goals. No file paths or tech choices.
- **`plan.md`:** approach, trade-offs, files affected, sequencing.
- **`tasks.md`:** `- [ ]` items, each with "Done when: <check>". If a done check has "and" in it more than once, split the task.

Add one line to the instruction set: "For work over about 30 minutes, touching a public interface or shared infrastructure, or with constraints that are not obvious, write or update a spec in `<folder>` first, and save the plan there, not in chat."

**Existing code (brownfield).** Do not spec the whole system. Start with spec islands on the modules with the most churn (`git log --since=1.year --name-only --format= | cut -d/ -f1-3 | sort | uniq -c | sort -rn | head`), and record observed behavior and assumed contracts before changing them.

**`spec-shape` fixes.** Add the missing sections to the template and a short checklist at its top: criteria past the happy path; for money, data, security or external systems, at least one failure-mode, concurrency, observability and rollback criterion; one to three pages.

**`spec-in-pr` fixes.** Add one line to the instruction set: "Update the spec in the same PR as the code." If the team wants enforcement, add a CI step that flags code changes under the source folders with no change under the spec folder, or a line in the LLM review checklist (`llm-review`). OpenSpec teams can run `openspec validate` in CI. Keep the flag a warning at first, since small fixes do not need specs. The PR template's spec link and criterion-to-test table are added under `pr-template`.

## How to verify

- `sdd`: the framework's folder and template exist, and the instruction set links them. Ask a fresh session to start a small feature; it should write a spec in the right folder before code.
- `spec-shape`: the template has every section; run the checklist against one real spec.
- `spec-in-pr`: if a CI check was added, it runs on a test branch with a code-only change and flags it. The real proof is the next few PRs.

## If declined

The user accepts that the agent works from chat messages and its own guesses, that plans vanish with the session, and that reviewers have no written definition of done to check against.
