# Observability the agent can read

Slug: `observability`.

## What it is

Signals that show how the running service behaves (structured logs, metrics, traces and symptom-based alerts), ideally kept as code in the repo, plus a way for the agent to read them through a CLI or a read-only MCP server. Any vendor's or open-source stack's form counts.

This check is `n-a` for libraries, repos that do not deploy a running service, and sites whose pages are all built ahead of time (no API routes, jobs or server code doing work per request).

## Why it matters

Without signals it can read, an agent fixes production bugs by guessing from the code and ships features nobody can see failing.

## How to check

Look in dependency files for a tracing or metrics SDK (OpenTelemetry, Datadog, New Relic, Honeycomb, Dynatrace, Elastic APM, Sentry, a Prometheus client, StatsD) and a structured logger (pino or winston in Node, structlog or a JSON `logging` formatter in Python, zap or slog in Go, Logback with a JSON encoder in Java, Serilog in .NET, tracing in Rust, Monolog in PHP). Look for alert and dashboard files: `alerts/`, `monitoring/`, `*.rules.yml`, Grafana JSON, Terraform or Pulumi for the observability provider, SLO specs (Sloth, OpenSLO). Good alerts are symptom-based (users see errors or slowness) with burn-rate or multiwindow rules, not raw CPU thresholds. Check the instruction file for a way to query logs, metrics or traces (the vendor's CLI, `kubectl logs`, `gcloud logging read`, `aws logs`), and look in the `MCP config` column of [../harnesses.md](../harnesses.md) for each detected harness for an observability server. Check the spec template for a telemetry or "how will we know it works" section.

- present: structured logs, metrics and traces exist, alerts are symptom-based and kept as code, the agent has read access, and specs name the telemetry.
- weak: signals exist but logs are unstructured, alerts are threshold-only or live only in a UI, the agent cannot read anything, or new features ship without telemetry. Name the gap.
- missing: no logs beyond `print`, no metrics, no alerts.

## How to add or fix

Wire in what is missing, in order of value. First, give the agent read access to what exists: a read-only MCP server or the tool's CLI, with a least-scope read token kept out of the repo (scope and pinning are judged under `mcp-trust`), and one line in the instruction file on how to query logs for a service. Second, switch to structured logs with the stack's common logger. Third, add OpenTelemetry for traces and metrics if there is no SDK. Fourth, move alerts into code, built on an SLO with a burn-rate alert, for example a Prometheus rule file or an SLO spec in the repo.

Add a "Telemetry" line to the spec or PR template: which logs, metrics or traces this change adds and which alert would fire if it broke. Creating tokens, changing alert routing or touching the observability account is a shared setting: write the exact command or settings path into the plan and apply it only with the user's approval (see SKILL.md).

## How to verify

Run the service locally and confirm a request produces a structured log line and a trace span. Ask the agent to query a recent log or metric through the new CLI or MCP server and show the result. Validate alert rules with the tool's own checker (`promtool check rules`, `terraform validate`). Whether an alert fires at the right time can only be proven in staging or on the next incident.

## If declined

The user accepts that the agent fixes production issues by guessing, that new features can fail without anyone seeing it, and that a human has to fetch logs by hand for every incident.
