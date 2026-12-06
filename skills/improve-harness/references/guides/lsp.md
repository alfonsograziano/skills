# Language server access

Slug: `lsp`.

## What it is

A language server the agent can query while it works: go to definition, find all references, list the symbols in a file, and read the compiler's diagnostics. It is the same engine an IDE uses, made available to the agent through a harness plugin or built-in feature, or through an MCP server that bridges to a language server.

The servers themselves exist for nearly every typed language: `typescript-language-server` or `tsserver`, `gopls`, `rust-analyzer`, `pyright` or `basedpyright`, `jdtls` for Java, Kotlin's language server, `clangd`, OmniSharp or the Roslyn server for C#, `solargraph` or `ruby-lsp`, `intelephense` or `phpactor`. The check is whether the agent can reach one, not which one.

## Why it matters

Without a language server, the agent finds code by text search, which in a large typed codebase misses calls through interfaces, re-exports and generated types, so a rename or signature change breaks callers it never saw.

## How to check

This check applies to a typed language in a large codebase. For a small repo or a dynamic language with no useful server, mark it `n-a` with that reason.

Look for a language-server feature or plugin in each detected harness's config, and for an MCP server that bridges to a language server in the committed MCP config. These features are new and change often, so check the current docs for each detected harness before you decide (see [../harnesses.md](../harnesses.md)).

- present: the agent can ask for definitions, references and diagnostics for the main language, through a committed config every team member gets.
- weak: it works only on one person's machine (user-level config, not committed); or it covers a secondary language but not the main one; or the server it needs is not installed by the setup path.
- missing: no language-server access for the agent at all.

## How to add or fix

1. Check the current docs for each detected harness. If the harness has a native language-server feature or plugin, use it; it is the simplest path.
2. If not, add an MCP server that bridges to a language server, in the committed MCP config (see `mcp`), pinned to a version. Mind its tool count (see `context-budget`) and its source (see `mcp-trust`).
3. Make sure the language server binary is installed by the setup path (see `dev-env`), at a pinned version.
4. Add one line to the instruction file: use the language server for definitions and references before a rename or a signature change, and read its diagnostics after editing.

Do not invent the config syntax. If the docs are unclear, write the step in the plan as "enable <feature> per <doc link>" and let the user confirm.

## How to verify

In a fresh session, ask the agent to find all references to a symbol that is used through an interface or re-export, and compare with what the IDE shows. Then introduce a type error in a scratch edit and ask for diagnostics on that file; the error must show. Revert the scratch edit.

## If declined

The user accepts that the agent navigates a large typed codebase by text search, so renames and signature changes can miss callers until the build or CI catches them.
