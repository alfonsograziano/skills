# Blocking hooks

Slug: `hook-guards`.

## What it is

A hook that runs before the agent acts and can stop the action outright: the harness passes it the tool name and input (a file path, a command), and the script lets it through or blocks it with a message. Any harness's pre-action hook or gating extension counts; this is different from `hook-checks`, which gives feedback after an edit.

## Why it matters

An agent that edits a generated client or hand-edits a lockfile has its change wiped by the next build or breaks the install, and a blocking hook stops that in the same turn with a message that names the right path (an instruction is advice, a hook is a wall: see [../harness-primer.md](../harness-primer.md)).

## How to check

Look in the `hooks` column of [../harnesses.md](../harnesses.md) for each detected harness, then read the hook config and the scripts it calls. This check judges only:

1. **Generated or vendored code.** Edits to generated folders and files (`gen/`, `generated/`, `__generated__/`, `*.pb.go`, `*_pb2.py`, OpenAPI clients) and vendored code (`vendor/`, `third_party/`, `node_modules/`) are blocked, and the message names the source to edit (the schema, the `.proto`, the generator command).
2. **Lockfiles.** Hand edits to `package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `poetry.lock`, `uv.lock`, `Cargo.lock`, `go.sum`, `Gemfile.lock`, `composer.lock`, `packages.lock.json` and the like are blocked on the edit tools, and the message names the install or update command.
3. **Quality of the hook.** The scripts are committed next to the config, run in well under a second, and print a clear message that says what to do instead.

Dangerous commands and secret-file reads are judged under `permissions` and count as covered here when `permissions` denies them. They become part of this check only where the harness's permissions cannot express the block (no permission settings, or a pattern the permission syntax cannot match); then add them as item 4.

Only include items that apply. If the repo has no generated or vendored code and no lockfile, and `permissions` can express every block it needs, there is nothing for this check to guard: mark it `n-a` and say why.

- present: every item that applies is blocked by a committed hook that gives a clear "do this instead".
- weak: committed hooks exist but miss an item that applies, or they block with no message, or they are slow enough that people turn them off, or the only hooks live in a user's home folder.
- missing: a detected harness supports hooks, an item applies, and no committed hook blocks any of them.

## How to add or fix

Write one small script per concern, or one script with a short table, in a committed folder such as `.claude/hooks/`, `.cursor/hooks/` or `scripts/agent-hooks/`. Read the tool input, match it, and block with a message. A sketch of the logic (Claude Code `PreToolUse` shape shown), in any language the repo already uses:

```bash
#!/usr/bin/env bash
# block-generated.sh: refuse edits to generated code and lockfiles
input=$(cat)
path=$(printf '%s' "$input" | jq -r '.tool_input.file_path // empty')
case "$path" in
  */generated/*|*/gen/*|*.pb.go)
    echo "Do not edit generated code. Change <schema path> and run <generate command>." >&2
    exit 2 ;;
  */package-lock.json|*/pnpm-lock.yaml|*/poetry.lock|*/Cargo.lock)
    echo "Do not edit the lockfile by hand. Run <install or update command>." >&2
    exit 2 ;;
esac
exit 0
```

The input field names, event names and the exit code that means "block" differ by harness and change over time. Confirm them from the current docs found in the best practices lookup and adapt the sketch. Wire the script into the harness's hook config, matched to the edit tools.

Rules for applying this check:

- Only block what a machine can check: a path or a file type. Design judgments cannot go in a hook (see [../harness-primer.md](../harness-primer.md)).
- Derive the paths from this repo: its real generated folders, its vendored folders, its lockfiles, its generator and install commands.
- Keep each hook fast and with no network calls. Every agent action pays for it.
- Add command or secret blocks here only when `permissions` cannot express them for this harness, and say so in the plan.
- Apply this block last, together with `permissions`, because it changes the running agent's own hooks.

## How to verify

1. Run each script by hand with a sample input that should block and one that should pass, for example `echo '{"tool_input":{"file_path":"src/generated/api.ts"}}' | .claude/hooks/block-generated.sh; echo $?`. The block case prints the message and returns the block code; the pass case returns 0.
2. Parse the hook config (JSON or TOML parse).
3. Ask the user to try one blocked edit in a fresh session. Hooks load at session start, so the session that wrote them may not use them yet.

## If declined

The user accepts that edits to generated or vendored code and hand-edited lockfiles are stopped only by instructions, and that a confused agent can make them in one step and lose the change on the next build.
