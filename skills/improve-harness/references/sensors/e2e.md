# End-to-end tests

Slug: `e2e`.

## What it is

Tests that drive the running app the way a user or client does, through the whole stack, and fail when a real flow breaks. For a web UI that is browser automation; for an HTTP API it is tests against the running service. Any ecosystem's form counts, including a browser MCP server that lets the agent drive the app itself.

## Why it matters

Agents change many files at once and often cannot see the app they are changing. An end-to-end suite, plus a way to start the app, lets the agent check its work in the real flow instead of declaring victory because the unit tests are green.

## How to check

Look for browser automation: `playwright.config.*`, `cypress.config.*` or `cypress/`, Puppeteer or Selenium tests, `wdio.conf.*` (WebdriverIO), `spec/system/` or `spec/features/` (Capybara in Rails), `e2e/` or `tests/e2e/`. Look for API end-to-end tests that boot the server: `supertest(app)` (Node), a test client fixture with httpx or requests in pytest (Python), REST Assured (Java), `*.hurl` files, `k6/` smoke scripts. Check the MCP config for a browser server such as Playwright MCP. Then check how the app is started for tests: a `webServer` block, a `docker compose` file, a script, or a doc.

- present: an end-to-end suite covers the main flows, the way to start the app for it is scripted or documented, and a smoke set runs with one command.
- weak: tests exist but the agent cannot run them (no scripted or documented way to start the app, needs a manual login or a shared staging server), or they are so flaky that people ignore them.
- missing: no end-to-end tests or browser automation, in a repo with a UI or an HTTP app.

Whether the e2e command is named in the instruction set is judged under `agents-commands`.

## How to add or fix

Use the tool the team already knows, or the common choice for the stack. Start small: three to five smoke scenarios on the flows that would hurt most if broken (sign in, the main create or buy flow, one key API call).

1. Script how to start the app for tests, with seeded test data and no real secrets. A Playwright example:

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  webServer: { command: '<start command>', url: 'http://localhost:<port>', reuseExistingServer: !process.env.CI },
  use: { baseURL: 'http://localhost:<port>' },
});
```

2. Write the smoke scenarios. Tag them (for example `@smoke`) so CI can run only that set.
3. Add a script (`test:e2e`, `make e2e`) and name it in the instruction file, with the command for one scenario.
4. Run the smoke set in CI. Keep the full suite nightly if it is slow.
5. If the agent should explore the app, add a browser MCP server to the committed MCP config, pinned to a version. That falls under `mcp` and `mcp-trust` too.

## How to verify

Run the smoke set locally from a clean start: the app boots, the tests pass, and they fail if you break the flow on purpose (for example, rename a button the test clicks). Run it twice to spot flakiness. The CI step proves itself on the next PR.

## If declined

The user accepts that a change can pass every unit test and still break a real user flow, and that the agent cannot check its own work in the running app.
