# Migration safety

Slug: `migration-safety`.

## What it is

Rules and checks that keep database schema and data changes safe to deploy and safe to undo. The safe shape is **expand and contract**: add the new column or table, migrate the data, switch the code to it, and remove the old one in a later release, with each migration shipped apart from the code that needs it and a note on how to roll it back or forward. Any migration tool's form counts.

## Why it matters

A migration is the one change that redeploying old code cannot undo, and an agent will happily rename a column in one step, edit an applied migration, or lock a large table, while tests on an empty database stay green.

## How to check

Find the migrations folder and the tool: SQL files run by Flyway, Liquibase, golang-migrate, goose, dbmate or sqitch; framework migrations in Rails (`db/migrate`), Django (`*/migrations/`), Alembic, Laravel, Prisma (`prisma/migrations`), Knex, TypeORM, Drizzle, Sequelize, EF Core, Diesel or sqlx; declarative schemas in Atlas or Skeema; plain scripts in a `db/` folder. If there are none, the check is `n-a`. Then read the last five to ten migrations in `git log` and the docs, rules and config around them:

1. **Never edit applied migrations.** `git log --follow` on old migration files shows no changes after their first commit (apart from formatting), and the instruction file or a rule says so.
2. **Expand and contract.** Renames and drops happen in steps across releases, not in one migration that the current code cannot survive.
3. **Separate deploy and backward compatibility.** Migrations ship before the code that needs them, and the old app version still works on the new schema.
4. **Safe index creation.** Indexes on large tables are built without long locks (`CREATE INDEX CONCURRENTLY` on Postgres, online DDL or a tool like gh-ost or pt-online-schema-change on MySQL).
5. **Idempotent data jobs.** Backfills and queue consumers can run twice without harm.
6. **Rollback or roll-forward note** per migration (a `down` step, a comment, or a section in the PR).
7. **A migration linter** that runs in the check command: squawk for Postgres, strong_migrations for Rails, django-migration-linter, Atlas lint, or an equivalent.

Migrations are on the review-paths list (judged under `review-paths`). Whether CI runs the linter is judged under `ci`.

- present: 1, 2, 3 and 6 hold in the recent migrations, and a linter (7) or a written checklist covers 4 and 5.
- weak: some of it holds. Name the gap, for example "no linter, and two applied migrations were edited last month".
- missing: migrations exist, there is no linter and no written migration rule, and the recent migrations show none of 1 to 6 (for example a one-step rename with no rollback note).

## How to add or fix

Pick the linter that matches the stack and wire it into the check command, on changed migration files only. For Postgres SQL files:

```bash
squawk $(git diff --name-only origin/<main>... -- '<migrations-dir>/*.sql')
```

For Rails, add `strong_migrations` to the Gemfile; for Django, add `django-migration-linter` and run `python manage.py lintmigrations`; for Atlas, run `atlas migrate lint` against the base branch. Pin versions.

Add a scoped rule for the migrations folder (see `rules`, and the `scoped rules` column of [../harnesses.md](../harnesses.md) for each detected harness), or a short section in the instruction file:

- Never edit a migration that has been applied anywhere; add a new one instead.
- Rename or drop in steps: add the new, backfill, switch the code, remove the old in a later release.
- Ship the migration in its own PR, before the code that needs it, and keep the current app version working.
- Build indexes on large tables without a lock (`CREATE INDEX CONCURRENTLY` or the database's online form).
- Make backfills and consumers safe to run twice.
- Write a rollback or roll-forward note in each migration or its PR.

## How to verify

Run the linter on the last few migrations; it should pass or flag real issues you then show the user. Write a throwaway migration that adds an index without `CONCURRENTLY` (or the stack's unsafe pattern), run the check command, and confirm it fails; then delete it and confirm the check command passes again.

## If declined

The user accepts that an agent can ship a migration that breaks the running app, locks a large table, or cannot be undone, and that tests on an empty database will not catch it.
