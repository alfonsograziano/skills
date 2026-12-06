# Harness primer

What you need to decide where a fix should live.

## What the harness is

An agent is a model plus a harness. The model is what the vendor ships. The harness is everything around it, and the part the team builds in the repo has three sides:

- **Guides** feed the agent context before it writes a line: the instruction file, rules, docs, specs, skills, scripts and tools.
- **Sensors** let it catch its own mistakes after it writes: tests, linters, type checks, scanners, CI and LLM review.
- **Guardrails** stop or route risky actions: permissions, hooks that block, review gates, safe rollout.

The harness compounds. The same model does better work as the guides get sharper and the sensors start to reflect real failures.

## How context loads

Every piece of context costs tokens and attention in every session that loads it. There are three ways it can load, and picking the right one is most of the job:

- **Always loaded.** The instruction file (`AGENTS.md` or the harness's own file) and always-on rules. Loaded in every session, whatever the task. Keep only what the agent cannot learn from the code and needs nearly every time: exact commands with flags, boundaries, and links to docs.
- **Loaded deterministically by scope.** Path-scoped rules load when the agent touches matching files (a glob, `paths`, `applyTo`). The harness decides, not the model, so they are reliable. Use them for constraints that apply to one area.
- **Loaded on demand.** Skills load when the model judges that a task matches their description (only the name and description sit in the catalog until then). Docs load when the agent follows a link. Use these for workflows and detail that most tasks do not need.

A simple test for always-on: how often does this line change the output, and what breaks without it? If the answers are "rarely" and "nothing obvious", load it on demand.

Rules are followed less often the more of them there are. If each rule is followed with chance p, all N together hold with chance p to the power N, so ten rules at 95% each hold together only about 60% of the time. Keep rules few, one constraint per rule, each with its reason. Delete a rule a linter already enforces.

## Tools: script, CLI or MCP

If you would solve it by typing commands, write a script or use the existing CLI, and point to it from the instruction file, a rule or a skill. Use an MCP server when there is no usable CLI, when you need typed input and output or state, or when many projects share it. Each server costs context in every session, so count the tools.

## Gates: what checks the work

- **Deterministic gates:** lint, types, tests, secret and dependency scanning, contract checks. Cheap and the same every time. Give the agent one command that runs them all, and let hooks and CI enforce it.
- **LLM reviewer:** for what a rule cannot encode, such as fit with the architecture, risky intent, or a spec that was not followed. Tune it with the team's conventions and past incidents.
- **Must-review list:** paths (auth, payments, migrations, infra, CI) and diff patterns (`DROP`, credentials) that always need a human.
- **Guardrails:** permissions and hooks that block an action outright.

## Picking the layer

1. **Enforce what a machine can check.** If a constraint can be tested mechanically (a forbidden import, an edit to a generated folder, a command that must never run, a file that must not change), put it in a hook, a gate or a permission. An instruction is advice, and agents sometimes skip advice.
2. **Not every "never" is mechanical.** "Never put business logic in the controllers" or "never add a second message queue" is a judgment call about design. A hook cannot see it. Record the decision in an ADR, state it as a scoped rule with its reason, and make the LLM reviewer check for it. Add an architecture fitness test only for the part a tool can really see (for example "the data layer must not import the UI layer").
3. **Load it only when needed.** Prefer a scoped rule, a linked doc or a skill over the always-loaded file.
4. **Fixed steps go in a script. Steps that need judgment go in a skill.**
5. **Fix what exists before adding.** A rule the agent ignored is often buried or never loaded. Check that first.
