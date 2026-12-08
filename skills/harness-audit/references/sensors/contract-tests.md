# Contract tests

Slug: `contract-tests`.

## What it is

A check that fails CI when a change breaks an API or a message schema that someone else depends on: a removed field, a renamed endpoint, a new required parameter, a changed type. Any form counts: a spec diff against the main branch, a schema registry compatibility check, or consumer-driven contract tests.

## Why it matters

An agent sees only this repo, so it cannot know that a mobile app or another service reads the field it just renamed. A breaking-change check turns that hidden dependency into a red CI run with a message the agent can act on.

## How to check

This check runs only when `cross-repo` is present, which means the contracts are committed. If `cross-repo` is missing, this check is `n-a` (see its when line); the missing contracts are judged under `cross-repo`.

Find the committed contracts: `openapi.yaml`, `swagger.json`, `*.proto` with `buf.yaml`, `schema.graphql`, event schemas in `schemas/` (Avro, JSON Schema, Protobuf), `pacts/` or Pact tests. Then look in CI and the check command for a breaking-change step: `oasdiff` or `openapi-diff` (OpenAPI), `buf breaking` (Protobuf), `@graphql-inspector/cli diff` (GraphQL), a schema registry compatibility step (Confluent, Apicurio), or Pact verification.

- present: a gate (the check command or CI) fails on a breaking change to each kind of committed contract.
- weak: a breaking-change step exists but only reports, or only one of several contract types is checked.
- missing: contracts are committed and nothing checks them for breaking changes.

## How to add or fix

If a contract is generated at build time, export it in a script, commit the result, and add a CI step that fails if it is stale. Then add a diff against the base branch. Examples:

```sh
oasdiff breaking <base spec> openapi.yaml --fail-on ERR
buf breaking --against '.git#branch=<main branch>'
npx @graphql-inspector/cli diff <base schema> schema.graphql
```

Get the base version from the main branch in CI (a checkout of it, or `git show origin/<main>:openapi.yaml > base.yaml`). Add the step to CI, and add one line to the instruction file: a breaking API change needs the user's yes and a version bump or migration plan. When a break is on purpose, the fix is a new version of the API (a new path, a new field next to the old one, a new message version), not turning the check off.

For services with many consumers, Pact is the stronger form, but it needs the consumers to publish contracts, so propose it only when the user says they do.

## How to verify

Run the diff with the current spec against itself (it passes). Then remove a field or an endpoint in a scratch copy and confirm the diff fails and names the break.

## If declined

The user accepts that breaking API and schema changes are found by the clients that break, after the deploy.
