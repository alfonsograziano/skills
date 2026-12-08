# Infrastructure as code scanning

Slug: `iac-scan`.

## What it is

A scanner that reads infrastructure files (Terraform, CloudFormation, Kubernetes manifests, Helm charts, Dockerfiles and similar) and fails on misconfigurations: a public storage bucket, a database open to the internet, a container running as root, no encryption at rest. Any scanner that covers the repo's IaC types counts.

## Why it matters

A wrong line in an infrastructure file does not fail a test; it deploys, and the bucket is public. Agents copy patterns from public examples that are often insecure on purpose, and a scanner names the broken rule so the agent can fix the file itself.

## How to check

Find the IaC first: `*.tf`, `*.tfvars`, `template.yaml` or `*.template.json` with `AWSTemplateFormatVersion`, `k8s/`, `manifests/`, `charts/` with `Chart.yaml`, `kustomization.yaml`, `Dockerfile*`, Pulumi or CDK code. Then look in CI workflows, the pre-commit config and the task runner for a scanner: Checkov, Trivy in config mode (which replaced tfsec), KICS, cfn-lint and cfn-nag (CloudFormation), kube-linter and Polaris (Kubernetes), kubeconform for schema checks on manifests. Look for their config too (`.checkov.yaml`, `trivy.yaml`, `.trivyignore`, `.kube-linter.yaml`). A `.tfsec/` folder or a `tfsec` step is a legacy setup: it counts, but the fix is to migrate it to Trivy.

- present: every kind of IaC in the repo is scanned by a gate (the check command or CI), high and critical findings fail the build, and accepted lower findings are documented (inline skips with a reason, or an ignore file with comments).
- weak: a scanner runs but only reports (never fails), or covers Terraform but not the Kubernetes manifests or Dockerfiles next to it, or has a long ignore list with no reasons, or still runs tfsec.
- missing: IaC files exist and no scanner runs on them anywhere (CI, hook or task runner).

## How to add or fix

Pick one scanner that covers every IaC type in the repo, so there is one config and one report. Checkov and Trivy both cover most types. Run it on the current tree first and show the user the findings before you make it blocking, since a first run on old infrastructure often finds a lot.

A Trivy step that fails on high and critical findings:

```yaml
- name: IaC scan
  run: trivy config --severity HIGH,CRITICAL --exit-code 1 <iac folder>
```

Or with Checkov, which fails on every failed check unless you add skips (severity filters need a Prisma Cloud API key):

```yaml
- name: IaC scan
  run: checkov -d <iac folder> --compact
```

Pin the scanner version (an action SHA or a tool version). Then:

1. Fix the high and critical findings, or record each one the team accepts as an inline skip with a reason (for example `# checkov:skip=<check id>:<reason>`) or an ignore file entry with a comment.
2. Add the scan to the check command if the tool is fast and installed locally, so the agent runs it too.
3. Add one line to the instruction file: infrastructure changes must pass the scan, and the agent must ask before adding a skip.

## How to verify

Run the scan locally on the current tree: it must pass after the fixes and skips. Then plant a known bad line in a scratch copy (for example a security group open to `0.0.0.0/0` on port 22) and confirm it fails. The CI step proves itself on the next PR.

## If declined

The user accepts that insecure infrastructure settings can merge and deploy unnoticed, and that the agent gets no feedback when it writes them.
