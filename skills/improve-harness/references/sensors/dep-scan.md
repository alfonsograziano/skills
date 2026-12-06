# Dependency vulnerability scanning

Slug: `dep-scan`.

## What it is

A scanner that checks the repo's third-party dependencies, and any image the repo builds, against databases of known vulnerabilities, and fails when it finds a high or critical one. It reads the lockfile, so it sees the exact versions that ship, including indirect ones. Any ecosystem's scanner or a hosted service counts.

## Why it matters

Agents add and bump dependencies freely, often to a version they remember from training, and a scan that fails catches a vulnerable version on the change that added it instead of months later.

## How to check

Look in the `check-command`, in CI steps and in config files for a scanner. Cross-ecosystem: Trivy (`.trivyignore`), Grype, osv-scanner (`osv-scanner.toml`). Per stack: `npm audit`, `pnpm audit` or `yarn npm audit` (`audit-ci.json`), pip-audit or Safety, govulncheck, `cargo audit` or cargo-deny (`deny.toml`), bundler-audit, OWASP Dependency-Check, `dotnet list package --vulnerable`, `composer audit`, `mix deps.audit`. As a service: Snyk (`.snyk`), Mend, Sonatype, `actions/dependency-review-action`. If the repo builds a container image (a `Dockerfile` that the pipeline builds), check whether the image is scanned too. Check how the step fails: some tools only warn by default, and many steps add `|| true` or `continue-on-error`. If a scanner is available and the user allows it, run it once on the lockfile.

- present: every ecosystem's lockfile (and built images, if any) is scanned, high and critical findings make the scan exit non-zero, and the current tree passes, with any accepted findings listed with a reason and an expiry date.
- weak: a scan runs but never fails (warn only, `|| true`, `continue-on-error`), or it skips the built image, or it covers only one of several ecosystems in the repo, or accepted findings have no reason or no expiry. Name which.
- missing: no dependency scanning anywhere.

Whether CI runs the scan is judged under `ci`. Automatic update PRs are a different check (`dep-updates`): a repo can have Dependabot updates and still no scan that fails.

## How to add or fix

Pick one scanner that covers every ecosystem in the repo, or the stack's own tool when there is only one. Add it to the `check-command` if it runs fast enough, and as a CI step otherwise. Fail on high and critical to start, then tighten to medium over time.

osv-scanner has no severity threshold flag: it fails on any known vulnerability. That is fine on a repo that is already clean. When you want to fail only on high and critical, use Trivy or Grype. A GitHub Actions example with Trivy, as a plain step:

```yaml
- uses: actions/checkout@<pinned-sha>
- run: |
    <install trivy, pinned version>
    trivy fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 .
```

With Grype the same gate is `grype dir:. --fail-on high`. Check the current docs for flags; they change between major versions. On GitHub PRs, `actions/dependency-review-action` with `fail-on-severity: high` blocks only what the PR adds, which is a gentle start on a repo with old findings.

If the repo builds an image, scan it after the build: `trivy image --severity HIGH,CRITICAL --exit-code 1 <image>`, or `grype <image> --fail-on high`.

For findings the team accepts (no fix yet, code path not used), use the tool's ignore file with one entry per finding, a reason, and an expiry date, so the decision comes back for review. Never ignore a whole severity level or a whole package.

## How to verify

1. Run the scanner on the current lockfile. Report the count of high and critical findings. If there are some, tell the user: fixing them, or listing them as accepted, is part of the plan, otherwise the scan will fail from day one.
2. Confirm the step exits non-zero on a high finding: check its exit-code setting, or test it against a known vulnerable version in a scratch branch if that is cheap.
3. The CI step is fully proven on the next PR. Tell the user what to look for.

## If declined

The user accepts that a dependency with a known vulnerability, added by a person or an agent, can ship without anyone being told.
