# Static security analysis

Slug: `sast`.

## What it is

A tool that reads the source code and looks for security bugs: SQL built from user input, shell commands with untrusted strings, unsafe deserialization, weak crypto, missing auth checks, path traversal. It fails on new high-severity findings. Any ecosystem's security analyzer or a hosted service counts; a general linter with no security rules does not.

## Why it matters

Agents reproduce insecure patterns they have seen (string-built queries, `eval`, `shell=True`, a disabled TLS check), and tests rarely catch them because the happy path works.

## How to check

Look in the `check-command`, in CI steps and in config files for a scanner: Semgrep (`.semgrep.yml` or a `.semgrep/` folder), CodeQL (`github/codeql-action`, `.github/codeql/`), Bandit (`.bandit` or `[tool.bandit]`), gosec, Brakeman, SpotBugs with find-sec-bugs, the .NET security analyzers or Security Code Scan, eslint-plugin-security in the linter config, Psalm's taint analysis, Sobelow, and services such as SonarQube (`sonar-project.properties`), Snyk Code or Checkmarx. On GitHub, if `gh` is signed in, check for code scanning alerts or default setup (`gh api repos/<owner>/<repo>/code-scanning/default-setup`; it needs the right permissions). Check how it fails: on new findings only, on all findings, or never.

- present: a static security scan covers each main language, it exits non-zero on new high-severity findings, and the existing backlog is baselined so the current tree passes.
- weak: a scan runs but never fails (report only), or it fails on the whole legacy backlog so people ignore or skip it, or it covers only one of the main languages. Name which.
- missing: no static security analysis anywhere.

Whether CI runs the scan is judged under `ci`.

## How to add or fix

Start with Semgrep and its default ruleset (`p/default`, or the language packs), or CodeQL on GitHub. Add repo-specific rules later, when a review or an incident shows a pattern worth banning. A GitHub Actions job with Semgrep:

```yaml
semgrep:
  runs-on: ubuntu-latest
  container:
    image: semgrep/semgrep@<pinned-digest>
  steps:
    - uses: actions/checkout@<pinned-sha>
    - run: semgrep scan --config p/default --error --severity ERROR
```

Check the current docs for the flags that limit the scan to new findings on a PR (diff-aware scanning with a baseline commit), since the CLI has changed between versions. For CodeQL, the advanced setup is a workflow file, while the default setup is a repo setting. The default setup is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

Fail only on new high-severity findings. On a legacy repo, record the current findings as a baseline (a baseline commit, a SARIF baseline, or the tool's ignore file with a reason per entry) so the backlog does not block every PR, and list the backlog in the report as todo.

Put the scan in CI. If it runs in a few seconds locally, also put it in the `check-command`. When the team writes its own rule for a convention ("never build SQL with string concatenation"), keep the matching line in the instruction file short and point to the rule.

## How to verify

1. Run the scanner on the current tree and report the count of high-severity findings. If there are any and no baseline is planned, tell the user the scan will fail from day one.
2. Add an obviously unsafe line in a scratch change (for example a shell call built from a variable), run the scan, confirm it fails and names the line. Revert.
3. The CI step and any code host setting are fully proven on the next PR. Tell the user what to look for.

## If declined

The user accepts that insecure patterns an agent writes are caught only if a reviewer happens to spot them.
