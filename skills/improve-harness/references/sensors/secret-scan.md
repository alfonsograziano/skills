# Secret scanning

Slug: `secret-scan`.

## What it is

A scanner that looks for credentials in code and in commits (API keys, tokens, private keys, passwords in connection strings), running in two places: the pre-commit hook and CI, because a hook can be skipped and CI cannot. Any scanner counts, including the ones built into code hosts.

## Why it matters

Agents copy what they see, so a key from a test or an `.env` file can end up in a commit, and once pushed it is in every clone and only rotation can fix it.

## How to check

Look in the pre-commit config and the CI config for a secret scanner: gitleaks, trufflehog, detect-secrets, ggshield (GitGuardian), Talisman, git-secrets. Look for their config files: `.gitleaks.toml`, `.gitleaksignore`, `.secrets.baseline`, `.talismanrc`. On GitHub, if `gh` is signed in, check whether secret scanning and push protection are on (`gh api repos/<owner>/<repo>` and read `security_and_analysis`; some fields need admin rights). GitLab secret detection and Bitbucket secret scanning are the same idea on other hosts. Read the allowlist and see how broad it is.

- present: a scanner runs in the pre-commit hook and as a gate (the check command, CI, or the code host's push protection), and known test fixtures are in an allowlist one entry at a time instead of being ignored by turning rules off.
- weak: a scanner runs in only one of the two places, or the allowlist is so broad it ignores whole folders of real code. Name which.
- missing: no secret scanning anywhere.

A live secret found in the code or the history is judged under `secrets-hygiene`, not here. If you run a scanner and it finds something, record `path:line` and the kind of secret, never the value.

## How to add or fix

Add the same scanner in both places. In the hook (see `pre-commit` for the hook tool), scan only staged changes so it stays fast. With gitleaks the current hook command is `gitleaks git --pre-commit --redact --staged`; older versions used `gitleaks protect --staged`, so check the installed version. In CI, scan the commits of the change. A GitHub Actions step:

```yaml
- uses: actions/checkout@<pinned-sha>
  with:
    fetch-depth: 0
- uses: gitleaks/gitleaks-action@<pinned-sha>
  env:
    GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

Check the action's current docs: its license terms for organizations have changed over time, and running the gitleaks binary directly is an option. Other CI systems run the binary in a step.

When you add the scanner, scan the full history once with `--redact`. If it finds a real secret, record `path:line` and the kind of secret, never the value, and hand it to `secrets-hygiene`, whose first step is to rotate the key at the provider. Rewriting history affects every clone and is the user's decision; never do it on your own.

Put known fake secrets in test fixtures into an allowlist, one entry each, never a broad folder: `.gitleaksignore` with fingerprints, or allowlist entries in `.gitleaks.toml`. Newer gitleaks uses an `[[allowlists]]` table; check the current docs for the allowlist table name in the installed version.

Turning on the code host's secret scanning or push protection is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

Add a line to the instruction file next to the "never commit secrets" rule: "A secret scanner runs in the hook and CI. If it fires, remove the value and use an env var; tell the user if the value was real."

## How to verify

1. Stage a dummy key in a scratch file (a well-known fake pattern) and try to commit. The hook must block it. Unstage and delete the file.
2. Run the scanner on the current tree and confirm it is clean or that every finding is an allowlisted fixture.
3. The CI step is fully proven on the next PR. Tell the user what to look for.

## If declined

The user accepts that a key an agent or a person commits by mistake reaches the remote and its history, where only rotation can fix it.
