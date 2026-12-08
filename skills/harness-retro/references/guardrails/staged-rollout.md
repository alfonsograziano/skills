# Staged rollout

Slug: `staged-rollout`.

## What it is

A way for a change to reach users a slice at a time: feature flags that keep new code off by default, and canary or staged deploys that send a small share of traffic to the new version first, with old flags tracked and removed. Any flag tool or deploy platform's form counts, down to a typed config flag or a mobile store's phased release.

This check is `n-a` for libraries, CLIs, repos that do not deploy a running service, and static or content sites where a bad deploy costs no more than a revert and a redeploy.

## Why it matters

Agents ship more changes faster, and without a slice-at-a-time path every wrong one reaches every user at once.

## How to check

Search the dependency files for a flag SDK (LaunchDarkly, Unleash, Flagsmith, GrowthBook, ConfigCat, Split, an OpenFeature provider), a flags config file, or a flag helper in the code (`isEnabled`, `featureFlag`, `useFlag`, `Flipper`, `waffle`). Look at deploy config for canary, weight or percentage steps: Helm charts, Argo Rollouts or Flagger resources, Spinnaker or pipeline stages, AWS CodeDeploy, Cloud Run or App Engine traffic splits, Kubernetes weighted services, or a store's phased release. The best setups tie each step to an error budget and roll back on their own. Check the instruction file or docs for when to use a flag. Look for a list of flags with owners or dates, a stale-flag report, or a lint for old flags.

- present: new features ship behind flags that default to off, deploys go out in stages, and flag age is tracked with old flags removed.
- weak: flags or staged deploys exist but not both, or new flags default on, or nobody tracks flag age and old flags pile up. Say which.
- missing: every deploy goes to all users at once, and there is no flag mechanism.

## How to add or fix

Start with what the team can run. If there is no flag tool, a typed config flag that defaults to off is enough to begin; adopt OpenFeature if they want to swap providers later. Add one line to the instruction file: "Put new user-facing behavior behind a flag that defaults to off; name the flag and its owner in the PR; remove the flag once it is at 100% for <N> weeks."

For staged deploys, use the platform's own traffic split or the rollout tool already in the cluster. Tie each step to an alert or error-rate check and set it to roll back on its own when the rate goes over the budget. This is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

For flag debt, keep a flags list with a created date and owner (a file in the repo, or the flag tool's own stale-flag report) and add a periodic reminder or CI warning for flags older than a set age.

## How to verify

Run the tests with the new flag off and on; both must pass. Confirm the default value in config is off. Staged deploy and automatic rollback can only be proven on the next real deploy: tell the user what to watch for (traffic at the first step, the rollback trigger if errors rise).

## If declined

The user accepts that every change, including a wrong one, reaches all users at once, and that turning a bad change off means a new deploy.
