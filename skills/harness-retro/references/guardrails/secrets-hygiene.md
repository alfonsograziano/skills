# Secrets hygiene

Slug: `secrets-hygiene`.

## What it is

The habits and files that keep secrets out of the repo: ignore rules for secret files, an example config with fake values, no live secret in the code, the history or any committed config, and a clear statement of where real secrets come from. Any ecosystem's form counts (an example env file, a placeholder settings file, a README table; real values from the environment, a secrets manager, Vault, Doppler, the 1Password CLI, SOPS or encrypted credentials).

This check owns live secrets in the code or the history and literal tokens in any committed config, MCP config included. Running a scanner on every commit and in CI is `secret-scan`; this check uses a scanner once, to look.

## Why it matters

An agent runs `git add` often and needs to know what config the app expects: without ignore rules one `git add .` publishes a live key, and without an example file it reads the real `.env` (putting the secret in its context and session logs) or hardcodes a value to make a test pass.

## How to check

Never write a secret value into evidence, the report or chat. For every hit, record `path:line` (or the commit) and the kind of secret only.

1. **Ignore rules.** Read `.gitignore`, nested ones, and `.dockerignore`. They should cover `.env` and `.env.*` with an exception for the example file (`!.env.example`), key files (`*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa*`, `*.keystore`, `*.jks`), cloud credential files (`credentials.json`, service account JSON, `.aws/`, `kubeconfig`), and local agent settings files that may hold tokens (for example `.claude/settings.local.json`, `CLAUDE.local.md`, `AGENTS.local.md`). Run `git ls-files | grep -iE '\.env($|\.)|\.pem$|\.key$|id_rsa|credentials|secret'` to see whether any such file is already tracked.
2. **Example file.** One exists (`.env.example`, `.env.sample`, `.env.template`, `config.example.yaml`, `settings.example.py`, `config/credentials.yml.example`, or a README table), lists every variable the code reads, and holds only fake or empty values. Compare it with the variables the code really reads (`process.env.`, `os.environ`, `os.Getenv`, `System.getenv`, `ENV[`, `Environment.GetEnvironmentVariable`, `env(`).
3. **Code and history.** Scan for key shapes. Use a scanner if one is installed, with its redact option where it has one (for example `gitleaks git --redact`, `trufflehog`, `detect-secrets`, `ggshield`), or grep and count only: `git log -p --all | grep -cE 'AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY|ghp_[A-Za-z0-9]{36}|xox[baprs]-|sk-[A-Za-z0-9]{20,}'`, then locate each hit without printing it to the report. On a big repo, limit it to the last few hundred commits and say so in the evidence. Read every hit before you call it a leak; test fixtures and docs often hold fake keys.
4. **Committed config.** Agent and tool config in the repo (MCP config files from the `MCP config` column of [../harnesses.md](../harnesses.md), harness settings, CI files, docker-compose files) holds no literal token, key or password. Values come from environment variables or a secret store.
5. **Instruction file.** It names where secrets come from, so the agent knows how to get a value it needs instead of hardcoding one.
6. **Fixtures.** Test fixtures and seed data hold no real personal data or production dumps. Look for large SQL or JSON dumps, real-looking emails and phone numbers, and files named after production.

- present: 1 to 6 hold.
- weak: the ignore rules miss a class of file (keys, cloud credentials, local agent settings), or there is no example file, or it is out of date with the code, or the instruction file does not name where secrets come from, or fixtures look like real data.
- missing: `.env` or key files are not ignored at all, or a live secret is in the tracked tree or the history, or a literal token sits in a committed config.

**If you find a live secret**, stop the audit for a moment and tell the user at once, in chat, with the `path:line` or commit and the kind of secret, never the value. The "do first" action is to rotate it at the provider. Rewriting history does not help on its own, because the key is already in every clone. Put this at the top of the report and the plan, before any harness work.

## How to add or fix

- **Rotate first.** For each live secret found, the first plan item is "rotate `<kind of secret>` at `<provider>`", then remove it from the code.
- **Ignore rules.** Add the missing lines to `.gitignore`, grouped under a comment. If a secret file is already tracked, `git rm --cached <file>` removes it from the index but not from history, so the value still needs rotation.

```gitignore
# secrets and local config
.env
.env.*
!.env.example
*.pem
*.key
*.p12
id_rsa*
<cloud credential files used here>
<local agent settings files, for example .claude/settings.local.json>
```

- **Committed config.** Replace each literal token with an environment variable reference in the format that config supports, and add the variable to the example file.
- **Example file.** Build it from the variables the code really reads, with a fake value and a one-line comment for each. Use the ecosystem's usual name.
- **Instruction file.** Add one line: "Real secret values come from `<env, secrets manager, 1Password CLI, Doppler, Vault, SOPS>`; new variables go in `.env.example` with a fake value." Do not add a "never commit secrets" line: models already follow it, and `secret-scan` enforces it.
- **Fixtures.** Replace real data with generated data (Faker, factory libraries, or a seed script). Flag this as a separate task in the plan if the dump is large.
- New leaks are caught by `secret-scan`; agent reads of secret files are blocked by `permissions`.

## How to verify

1. `git check-ignore -v .env some.pem` prints the rule that ignores each one.
2. `git ls-files` shows no secret files.
3. The scanner or grep count from step 3 returns no live secret on the current tree, and committed config holds no literal token.
4. Every variable the code reads appears in the example file.

## If declined

The user accepts that one careless `git add` by a person or an agent can publish a live key, and that the agent will guess the config or read real secrets to learn it.
