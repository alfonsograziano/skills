# Type checking

Slug: `types`.

## What it is

A checker that proves, before the code runs, that values are used in ways their types allow: no call to a method that does not exist, no `None` passed where a string is needed, no missing field. In compiled languages the compiler is the checker; in dynamic languages it is a separate tool. The check asks for the strictest mode that is practical, or, on legacy code, at least a gate that blocks new errors.

## Why it matters

Agents call things that do not exist (a method from another library version, a field they expected), and a type checker catches these in every file the change touches; in dynamic languages it is the most useful check you can add.

## How to check

N-a only when the language has no type checker at all (shell, plain Perl, Lua without a checker).

For compiled languages, the build is the type gate: `go build` and `go vet`, `cargo check`, `javac` or `kotlinc` through Maven or Gradle, `dotnet build`, `swift build`, `ghc`. Confirm warnings that matter are errors in the build the check command runs (`-Werror`, `TreatWarningsAsErrors`, `RUSTFLAGS="-D warnings"` or `cargo clippy -- -D warnings` in CI; `#![deny(warnings)]` in source is an anti-pattern, since a new compiler version can break the build).

For dynamic languages, find the tool and its setting: TypeScript's `tsc --noEmit` for JS and TS (`tsconfig.json` `compilerOptions`: `strict`, `noUncheckedIndexedAccess`, `noImplicitAny`, and the TypeScript version in the lockfile), mypy (`[tool.mypy]` or `mypy.ini`, `strict = true`), pyright or basedpyright (`pyrightconfig.json` or `[tool.pyright]`, `typeCheckingMode`), Sorbet (`sorbet/config` and the `# typed:` sigils) or Steep with RBS, PHPStan (`phpstan.neon` `level`) or Psalm (`psalm.xml` `errorLevel`), Dialyzer, Flow in older JS repos. Then run the type check on the clean tree and check that the `check-command` runs it.

- present: the type check passes on a clean checkout, and uses the strictest mode that is practical (for example `strict` in TypeScript, `strict` in mypy or pyright, PHPStan level 8 or higher), or blocks new errors with a baseline on legacy code.
- weak: a checker exists but in loose mode (TypeScript with `strict: false`, or with no `strict` key on TypeScript 5.x or older; mypy with defaults; PHPStan level 0 to 4), or it fails on a clean checkout, or large parts of the code are excluded. Name which. Whether the check command runs the type check is judged under `check-command`, not here. TypeScript 6.0 (March 2026) turns `strict` on by default, so on 6.0 or newer a missing `strict` key is fine.
- missing: a type checker exists for the language and is not used. For JS-only repos, no `checkJs` or TypeScript at all counts as missing; say so and let the user decide in the plan whether to add it.

Whether CI runs it is judged under `ci`.

## How to add or fix

Turn on the strictest mode the code can reach without a rewrite. For TypeScript:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true
  }
}
```

For Python, `strict = true` under `[tool.mypy]`, or `typeCheckingMode = "strict"` for pyright. For PHP, raise the PHPStan level one step at a time. For Rust, add `-D warnings` to the clippy or build step in CI, not to the source.

On legacy code with many errors, do not leave strict off. Block new errors first:

- mypy and pyright: strict for new modules through per-module overrides, loose for the old ones, and a list that shrinks.
- PHPStan and Psalm: a baseline file, committed.
- TypeScript: strict in a separate `tsconfig` for new folders, or a tool that tracks the error count and fails if it grows; check the current docs for the options.
- Sorbet: raise the `# typed:` level file by file.

Add a `typecheck` script, put it in the `check-command` and in the commands block of the instruction file. Type checks are usually too slow for the pre-commit hook on big repos; leave them to the check command unless they run in a few seconds.

## How to verify

1. Run the type check on the clean tree. It must exit zero.
2. Add an obvious type error in a scratch change (call a method that does not exist), run the check, confirm it fails and names the file and line. Revert.
3. Read back the config and confirm the strict settings are on and the baseline, if any, is committed.

## If declined

The user accepts that calls to things that do not exist, wrong arguments and missing values are found only at runtime or in review, which is where agent mistakes are most expensive.
