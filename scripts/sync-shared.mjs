#!/usr/bin/env node
// Copies the harness knowledge that harness-audit and harness-retro share, so both skills stay
// self-contained (each installs as one folder) and still work from the same catalog and check files.
// Zero dependencies. Node 20+ (colors need 20.12+, and are skipped on older versions).
//
// The source of truth is skills/harness-audit/references/. Edit the files there, then run this script.
// The copies in each target are overwritten, and files that no longer exist in the source are deleted.

import * as util from 'node:util';
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = 'skills/harness-audit/references';
const TARGETS = ['skills/harness-retro/references'];
// Shared entries inside SOURCE. A folder is mirrored exactly; anything else in a target is left alone,
// so a skill can keep its own extra reference files next to the shared ones.
const SHARED = ['checks.md', 'harness-primer.md', 'harnesses.md', 'doc-types.md', 'guides', 'sensors', 'guardrails'];

const style = (format, text) => (process.stdout.isTTY && typeof util.styleText === 'function' ? util.styleText(format, text) : text);

const HELP = `Usage: sync-shared.mjs [--check]

Copies the shared harness knowledge from ${SOURCE}/
into ${TARGETS.join(', ')}/.

  --check     change nothing; list every file that differs and exit 1 if any does
  -h, --help  show this help

Shared: ${SHARED.join(', ')}
Edit the source, never a copy: the next sync overwrites copies.`;

let args;
try {
  ({ values: args } = util.parseArgs({ options: { check: { type: 'boolean' }, help: { type: 'boolean', short: 'h' } } }));
} catch (error) {
  console.error(style('red', `sync-shared: ${error.message}`));
  process.exit(2);
}
if (args.help) {
  console.log(HELP);
  process.exit(0);
}

// Every file under a shared entry, as a path relative to the folder that holds the entry.
function files(base) {
  const out = [];
  for (const entry of SHARED) {
    const path = join(base, entry);
    if (!existsSync(path)) continue;
    if (statSync(path).isDirectory()) {
      for (const name of readdirSync(path, { recursive: true })) {
        if (statSync(join(path, name)).isFile()) out.push(join(entry, name));
      }
    } else {
      out.push(entry);
    }
  }
  return out.sort();
}

const source = join(root, SOURCE);
for (const entry of SHARED) {
  if (!existsSync(join(source, entry))) {
    console.error(style('red', `sync-shared: missing in the source: ${SOURCE}/${entry}`));
    process.exit(2);
  }
}
const sourceFiles = files(source);

let drift = 0;
for (const target of TARGETS) {
  const dest = join(root, target);
  const destFiles = new Set(files(dest));
  const changed = sourceFiles.filter((f) => !destFiles.has(f) || !readFileSync(join(source, f)).equals(readFileSync(join(dest, f))));
  const stale = [...destFiles].filter((f) => !sourceFiles.includes(f));
  drift += changed.length + stale.length;

  if (args.check) {
    for (const f of changed) console.log(`${style('yellow', destFiles.has(f) ? 'differs' : 'missing')}  ${target}/${f}`);
    for (const f of stale) console.log(`${style('yellow', 'stale  ')}  ${target}/${f}`);
    continue;
  }
  for (const f of changed) {
    mkdirSync(dirname(join(dest, f)), { recursive: true });
    cpSync(join(source, f), join(dest, f));
  }
  for (const f of stale) rmSync(join(dest, f));
  console.log(`${relative(root, dest)}: ${changed.length} copied, ${stale.length} removed, ${sourceFiles.length - changed.length} already in sync`);
}

if (args.check) {
  if (drift) {
    console.log(style('red', `\n${drift} shared file(s) out of sync. Edit ${SOURCE}/, then run: node scripts/sync-shared.mjs`));
    process.exit(1);
  }
  console.log(style('green', `Shared harness knowledge is in sync (${sourceFiles.length} files).`));
}
