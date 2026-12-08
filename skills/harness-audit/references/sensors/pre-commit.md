# Pre-commit hook

Slug: `pre-commit`.

## What it is

A git hook that runs the fast checks on every commit, before the commit is made: format and lint on the staged files (the secret scanner is judged under `secret-scan`). It finishes in under about 30 seconds, and the repo's normal setup path installs it, so nobody has to remember to. Any hook manager counts, including a plain folder of hook scripts.

## Why it matters

The hook runs whether or not the agent remembered to run the checks, but only if it is fast: a slow hook gets bypassed with `--no-verify`, and agents learn the same trick.

## How to check

Look for a hook manager and its config: Husky (`.husky/`) with lint-staged or nano-staged, lefthook (`lefthook.yml`), simple-git-hooks (`.simple-git-hooks.*` or a key in `package.json`), the pre-commit framework (`.pre-commit-config.yaml`), Overcommit (`.overcommit.yml`), `cargo-husky`, Husky.Net, CaptainHook (`captainhook.json`), GrumPHP (`grumphp.yml`), hook plugins in `build.gradle*` or `pom.xml`, or a `.githooks/` folder used with `git config core.hooksPath .githooks`. Then check that the setup path installs it: a `prepare` script in `package.json`, `pre-commit install` in the setup script or docs, `git config core.hooksPath` in a setup script, or a build tool that installs on first run. Read what the hook runs and estimate its time; run it once if it is safe (`npx lefthook run pre-commit`, `pre-commit run --all-files`, or the hook script on a small staged change).

- present: a hook runs format and lint on staged files, it takes under about 30 seconds, and the setup path installs it.
- weak: a hook exists but is not installed by the setup path, or runs the full test suite or a full build and takes minutes, or runs on the whole tree instead of staged files and is slow because of it. Name which.
- missing: no hook of any kind.

Whether CI runs the same checks is judged under `ci`. Whether the hook scans for secrets is judged under `secret-scan`.

## How to add or fix

Use the hook tool that fits the stack: Husky with lint-staged or lefthook for JS, the pre-commit framework for Python and polyglot repos, a `.githooks/` folder when the team wants no extra tool. Run only fast checks, and only on staged files. A lefthook example:

```yaml
pre-commit:
  parallel: true
  commands:
    format:
      glob: "*.{<exts>}"
      run: <formatter> --write {staged_files}
      stage_fixed: true
    lint:
      glob: "*.{<exts>}"
      run: <linter> {staged_files}
    secrets:
      run: gitleaks git --pre-commit --redact --staged
```

The `secrets` entry is there because the hook is where `secret-scan` puts its local scanner. The gitleaks command shown is the current one; older versions used `gitleaks protect --staged`. Check the installed version before you write it. The pre-commit framework pins each hook to a `rev`; keep those pinned.

Then make the setup path install it: a `prepare` script (`"prepare": "lefthook install"` or `"husky"`), a line in the setup script, or `git config core.hooksPath .githooks` in it. Add one line to the instruction file: "The pre-commit hook runs the fast checks. Never commit with `--no-verify`; fix the problem instead."

If the harness supports agent hooks, a check right after each edit is a separate slug (`hook-checks`). Do not merge the two.

## How to verify

1. Run the setup path on a fresh clone (or run the install command) and confirm the hook is in place (`git config core.hooksPath`, or the file in `.git/hooks/pre-commit`).
2. Stage a small change with a lint error and try to commit. The hook must block it and say why. Unstage it.
3. Time a normal commit. It should finish in under about 30 seconds.

## If declined

The user accepts that format and lint problems are found only later, in the check command or CI, after the commit is already made.
