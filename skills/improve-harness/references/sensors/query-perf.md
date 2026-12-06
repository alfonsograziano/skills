# Query performance checks

Slug: `query-perf`.

## What it is

Tests or CI checks that catch database access that will be slow in production: N+1 queries (one query per row in a loop), too many queries per request, and query plans that scan a whole table. Any form counts: an N+1 detector in the test run, a query counter in tests, a max-queries-per-request assertion, or EXPLAIN checks on a production-sized dataset.

## Why it matters

ORM code that loads a relation inside a loop is the shortest code, so agents write it often. It passes every test on a ten-row fixture and fires ten thousand queries in production, unless a test counts the queries.

## How to check

Look for `bullet` in the Gemfile with `Bullet.raise = true` in the test environment (Rails), `nplusone` or `django-zen-queries` in Python deps, `assertNumQueries` or `django_assert_num_queries` in tests (Django), a query counter fixture, ORM hook or middleware in tests (other stacks), slow-query or EXPLAIN steps in CI, a seeded large dataset for performance tests.

- present: N+1 or query counts are checked in the test suite for the main request paths, and a failure fails CI.
- weak: a detector is installed but only logs, or is enabled in development and not in tests, or covers one endpoint.
- missing: the code talks to a database and no N+1 detector, query counter or plan check exists anywhere.

## How to add or fix

Start with the cheapest form for the stack:

- **Rails:** enable Bullet in the test environment with `Bullet.raise = true`.
- **Django:** add nplusone or django-zen-queries, or wrap the main view tests in `assertNumQueries(<n>)`.
- **Other stacks:** add a test helper that counts queries through the ORM or driver hook and fails a request that fires more than a crude limit, such as 20 queries. A crude limit catches most N+1 bugs and is easy to explain.

Turn the check on for the tests that hit the main request paths first. If old endpoints already fail it, list them as known exceptions and block only new ones.

Later, if the user wants more, add an EXPLAIN check for queries a PR changes, run against a production-sized seeded dataset. Add one line to the instruction file: load relations in bulk (the stack's eager-loading call), never one per row in a loop.

## How to verify

Run the test suite: it passes. Then write a loop that loads a relation per row in a scratch change and confirm the check fails and names the query.

## If declined

The user accepts that N+1 queries and slow plans are found in production, under load, rather than in tests.
