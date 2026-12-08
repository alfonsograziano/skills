# Cross-repo context

Slug: `cross-repo`.

## What it is

When this code calls other services or is called by them, the agent needs their shape without opening another repo. Two things give it that: the contracts committed in this repo (API, RPC, GraphQL or event schemas, vendored or pulled in as a pinned package, in any ecosystem's form), and a short "upstream and downstream" section in the instruction set that names the neighbor services and where their contracts live.

For teams with many small repos, a third option is a router repo: one repo with a clone script that pulls the related repos side by side and an `AGENTS.md` that tells the agent which repo owns what.

## Why it matters

Without contracts in reach, the agent guesses field names, status codes and event shapes, and can change a response that other services depend on without knowing they exist.

## How to check

First decide if the `when` holds: look for HTTP clients and base URLs in config, gRPC stubs, message broker clients (Kafka, RabbitMQ, SQS, Pub/Sub, NATS), webhooks, and route definitions that others call. If none, the check is `n-a`.

Then look for contracts: `openapi.*`, `swagger.*`, `*.proto`, `buf.yaml`, `*.graphql`, `schema.graphql`, `asyncapi.*`, event schemas (JSON Schema, Avro, a schema registry export), `schemas/`, `contracts/`, `api/`, generated client folders, and client packages in the manifest (an npm or PyPI client, a Go module, a Maven artifact, a NuGet package, a Buf module, a git submodule). Check that the version is pinned, not floating. Read the instruction set for a section that names neighbor services.

- present: every service this one calls or is called by has its contract in this repo, vendored or as a pinned package, and the instruction set has a short upstream and downstream section that names them and points to their contracts.
- weak: name what falls short. Contracts exist for some neighbors but not others; a contract is copied by hand with no version or date and has drifted from the generated client; the client is generated but the source contract is not in reach; or contracts exist but the instruction set never says which services this one talks to.
- missing: the code talks to other services, but no contract is committed and the instruction set does not name them.

Whether breaking changes fail CI is a separate check: `contract-tests`. Do not judge it here. It is `n-a` when this check is missing or `n-a` (see its when line).

## How to add or fix

**Contracts.** For each neighbor service, add its contract in the form the team already uses. For a provider this repo owns, commit its own spec next to the code (or generate it in the build and commit the output). For a consumer, vendor the provider's spec into a folder such as `contracts/<service>/` with the version or commit it came from, or depend on the published client at a pinned version. Keep the generated client and its source contract together, and add the command that regenerates the client to the instruction set.

**Upstream and downstream section.** Five or six lines in the instruction set, not more:

```markdown
## Upstream and downstream
- Calls: `<service>` (REST, contract in `contracts/<service>/openapi.yaml`), `<service>` (gRPC, `proto/<service>/`)
- Called by: `<service>`, `<service>` (our contract: `api/openapi.yaml`; do not break it without a version bump)
- Publishes: `<event>` on `<topic>` (schema: `schemas/<event>.json`)
- Consumes: `<event>` from `<service>` (schema: `<path>`)
```

**Many repos.** If the user works across many small repos, propose a router repo: a script that clones the related repos side by side, and an `AGENTS.md` that says which repo owns which domain and where each contract lives. This is a new repo, so it is a plan block only with the user's approval.

Add `contract-tests` to the plan if breaking changes should fail CI.

## How to verify

1. Each contract file parses: an OpenAPI linter such as Redocly CLI or Spectral, `buf lint` for Protobuf, `graphql-inspector validate` or the server's own schema check for GraphQL, a JSON Schema or Avro validator for event schemas. Use the version the repo already pins if it has one.
2. Regenerate the client and check the diff is empty, so the contract and the client match.
3. Every service named in the section has a contract path that exists.
4. Ask a fresh session "what does `<service>` return for `<call>`?" and check it answers from the contract.

## If declined

The user accepts that the agent guesses the shape of every call to and from other services, and cannot see which teams a change can break.
