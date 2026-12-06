# Which docs to recommend

Use this when `docs-context` or `docs-architecture` is weak or missing, or when the docs question round shows the team has no docs anywhere. Recommend only the docs this repo would use. A short list the team writes beats a long one they ignore. Pick from the table by what the repo is, and name for each doc where it goes and which part of the code it covers.

## Docs worth having, by repo type

| doc | what it holds | recommend for | slug it serves |
|---|---|---|---|
| Architecture overview | The main parts, how they talk, where the boundaries are, one diagram | any app or service with more than one module | `docs-architecture` |
| ADRs | One file per decision: the decision, the reason, the alternatives and the trade-offs | any repo where design choices get argued about or re-made | `docs-architecture` |
| Domain glossary | The business words and what they mean in this code, so the agent names things the team's way | apps with real business logic | `docs-context` |
| Data model | Main entities, relations, who owns which table, what must never be deleted | apps with a database | `docs-context` |
| API and event contracts | OpenAPI, Protobuf or event schemas, committed next to the code | services that call or are called by others | `cross-repo` |
| Testing guide | How tests are laid out, how to run one, fixtures and test data rules, what "done" means | any repo with tests | `docs-context` |
| Setup guide | How to go from a fresh clone to a running app, including services and seed data | any app | `dev-env` |
| Runbooks | What to do when a known thing breaks, which commands are safe | deployed services | `docs-context` |
| Conventions per area | The patterns to copy for a new endpoint, component or job, with a pointer to a good example | repos where agents add similar things often | `docs-context` |

## Where docs should live

The best place is in the repo, in a `docs/` folder or next to the code they describe, linked from the instruction file. Docs in the repo ship in the same PR as the change, so they stay true. A doc nothing links to is a doc the agent will rarely find.

Docs in an outside system (Jira, Confluence, Azure DevOps wiki, Notion, Google Drive) are fine if the agent can reach them. That is the `docs-external` check: a CLI or MCP server the agent can use, with read access, set up in the repo rather than per laptop. If they exist but the agent cannot reach them, say so plainly: "you have docs, but the agent cannot see them." Offer two ways out: wire up access (a CLI or MCP server), or copy the parts the agent needs into `docs/`.

## How to write the recommendation

For each doc you recommend, one line each: what it is, the path where it should go, the two or three things it must say for this repo, and which slug it fixes. Do not write the docs in the audit. Writing them is part of applying the plan, if the user picks them.
