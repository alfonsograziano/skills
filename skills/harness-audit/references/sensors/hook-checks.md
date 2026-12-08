# Hook checks after edits

Slug: `hook-checks`.

## What it is

An agent lifecycle hook that runs right after the agent edits a file and feeds format, lint or type errors straight back to it in the same turn. Any harness's form counts: a hook config, a plugin or an extension. Hooks that block an action before it happens are a different check, `hook-guards`.

## Why it matters

Without it, the agent learns about a lint or type error only when it runs the checks, often after more edits built on the mistake. With it, the error comes back while the agent still has the context to fix it.

## How to check

Look in the `hooks` column of [../harnesses.md](../harnesses.md) for each detected harness, and read what runs after an edit or write event. Then check that errors really reach the agent. Each harness has its own rule for this; in Claude Code, a `PostToolUse` hook must exit with code 2 and print the errors on stderr, while exit code 1 and stdout are not shown to the model.

- present: a hook runs on file edits and runs at least one of format, lint or type check, scoped to the edited file where the tool allows, finishes in a few seconds, and its errors reach the agent.
- weak: a hook exists but runs the whole test suite or the full check command on every edit (too slow, so people turn it off), or its errors never reach the agent (wrong exit code, output on stdout), or it calls a tool that is not installed, or it covers only one of several detected harnesses.
- missing: no post-edit hook in any detected harness that supports them.

## How to add or fix

Write a small script that takes a file path, runs the repo's own fast checks on that one file, and reports failures the way the harness expects. Then call it from each detected harness's hook config. Keep it to seconds: format and lint one file, and type check only if the type checker is fast enough on this repo. Use the tools this repo already has, not the ones in the example.

The script (Claude Code shown; source https://code.claude.com/docs/en/hooks). The hook gets the tool call as JSON on stdin, and `tool_input.file_path` is an absolute path, so use it as is:

```sh
#!/bin/sh
# scripts/agent-after-edit.sh [file]  (reads the hook JSON from stdin when no file is given)
f="${1:-$(jq -r '.tool_input.file_path // empty')}"
[ -n "$f" ] || exit 0
{
  case "$f" in
    *.ts|*.tsx|*.js|*.jsx) npx prettier --write "$f" && npx eslint "$f" ;;
    *.py) ruff format "$f" && ruff check "$f" ;;
    *.go) gofmt -w "$f" && go vet "$(dirname "$f")" ;;
    *) exit 0 ;;
  esac
} 1>&2 || exit 2
```

All output goes to stderr, and any failure exits with 2, so Claude Code shows the errors to the model. The wiring in `.claude/settings.json` (Claude Code shown):

```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/scripts/agent-after-edit.sh" }] }
    ]
  }
}
```

For other harnesses, use the hook location from the `hooks` column of [../harnesses.md](../harnesses.md), and check their current docs for how a hook passes errors back to the agent. Keep the logic in the one script so every harness runs the same checks. Add one line to the instruction file saying the hook exists, so the agent understands where the errors come from.

## How to verify

Run the script by hand on a clean file (it must exit 0) and on a file with a planted lint error (it must exit 2 and print the error on stderr). Time it; it should finish in a few seconds. Then ask the user to open a fresh session, have the agent make a small edit with a lint error, and confirm the agent sees and fixes it. You cannot fully test a hook from inside the session that loaded the old config.

## If declined

The user accepts that format, lint and type errors pile up across many edits and surface only when someone runs the checks, which makes them slower and costlier to fix.
