# Rollback

Slug: `rollback`.

## What it is

A known, fast way to undo a bad change without building new code: go back to the previous release, flip a flag off, or revert a config value, plus a written roll-forward plan for changes to data or queues, where a true rollback is often impossible. Any deploy platform's form counts, as long as it is written down where an agent and an on-call human can find it.

This check is `n-a` for libraries and repos that do not deploy a running service.

## Why it matters

When an agent's change breaks production, a one-command rollback turns an outage into a blip; without one, the fix is a new commit, build and deploy under pressure, often by the same agent that made the mistake.

## How to check

Look for a rollback section in a runbook, `docs/`, `RUNBOOK.md`, `OPERATIONS.md` or the deploy docs; a rollback script or task-runner target; and a "rollback" or "promote previous" job in the deploy pipeline. Common no-rebuild forms: `kubectl rollout undo`, `helm rollback`, a "promote previous release" step in the deploy tool, Heroku or Fly releases, a Vercel or Netlify instant rollback, a Lambda alias pointed back, an ECS or Cloud Run revision switch. Check that build artifacts or images are kept with immutable version tags (a version or commit SHA, not only `latest`). Look for proof that it was used: a dated drill note, a rollback run in the pipeline history, or the user's answer when you ask.

Judge five things:

1. **No-rebuild path.** One documented command, button or job returns the service to the previous release, and it names this repo's real deploy target (service, release, namespace or app).
2. **Previous artifact exists.** Artifacts or images are versioned and kept, so "the previous release" can be found and deployed.
3. **Data and queues.** The doc says what to do when the bad deploy changed data or a queue (roll forward with a fix migration, replay or drain the queue). Per-migration rollback notes are judged under `migration-safety`.
4. **Findable.** The instruction file or the main runbook links to the rollback steps.
5. **Tried.** It has been used or drilled at least once, shown by a drill note, pipeline history or the user.

- present: all five hold.
- weak: 1 holds but any of 2 to 5 fails. Name which, for example "rollback job exists, images are tagged `latest` only, and the doc says nothing about data".
- missing: there is no written or scripted way back to a previous release without a rebuild: the only path is a revert commit and a new build, or nothing at all.

## How to add or fix

Write a short rollback doc (or add a section to the existing runbook) that names, for this repo's deploy target: the exact command or button to go back one release, how to find the previous good version, how to turn off a flag, and how to handle a change that touched the database or a queue. Use real commands, with placeholders only for values that change per incident, for example:

```bash
helm rollback <release> <previous-revision> -n <namespace>
```

Make sure artifacts are kept with immutable version tags so the previous one exists. Link the doc from the instruction file with one line: "To undo a deploy, follow docs/rollback.md; try the rollback before you fix forward in production." Adding a rollback job to the deploy pipeline or changing a registry retention rule is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

## How to verify

Read every command in the doc against the real deploy config and confirm it names the right release, service and namespace. Confirm the previous artifact exists in the registry or release list under an immutable tag. The real proof is a rollback drill on a staging environment: deploy a harmless change, roll it back with the doc, time it, and add a dated drill note to the doc. If it cannot be done during the run, tell the user it is a step for them to schedule, and keep the check at weak until it is done.

## If declined

The user accepts that undoing a bad deploy means writing, building and shipping a fix under pressure, and that a bad change to data may not be undoable at all.
