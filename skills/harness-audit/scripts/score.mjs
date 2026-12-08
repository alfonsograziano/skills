#!/usr/bin/env node
// Scores a .harness/state.json against the check catalog and prints the 0-100 harness index.
// Zero dependencies. Node 18.3+ (colors need 20.12+, and are skipped on older versions).
//
// The catalog (references/checks.md) is the source of truth for each check's part and tier.
// state.json only holds what the agent judged: { checks: { <slug>: { status, evidence, fix?, reason?, updated } } }.

import * as util from 'node:util';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Key order is the print order everywhere (part line, table, JSON): guides, sensors, guardrails, as in the report.
const PART_WEIGHTS = { guides: 40, sensors: 45, guardrails: 15 };
const PART_ORDER = Object.keys(PART_WEIGHTS);
const TIER_WEIGHTS = { critical: 3, important: 2, nice: 1 };
const STATUS_VALUES = { present: 1, weak: 0.5, missing: 0, declined: 0 };
const STATUSES = [...Object.keys(STATUS_VALUES), 'n-a'];
const SYMBOLS = { present: '✓', weak: '~', missing: '✗', declined: '·', 'n-a': '–' };

const here = dirname(fileURLToPath(import.meta.url));
const style = (format, text) => (process.stdout.isTTY && typeof util.styleText === 'function' ? util.styleText(format, text) : text);

const HELP = `Usage: score.mjs --state <path> [--catalog <path>] [--record] [--table] [--quiet] [--json]

Scores a harness state file and prints the 0-100 index, the score per part,
the counts per status, the change since the last recorded run, and the open findings.

  --state <path>    path to .harness/state.json (required)
  --catalog <path>  path to the check catalog (default: ../references/checks.md)
  --record          append this run to "runs" in the state file (with "timing", if timer.mjs wrote it);
                    an exact repeat of the last recorded run is not added twice; prints only the summary
  --table           also print the report's Score table (score and counts per part), ready to paste
  --quiet           print only the summary (index, parts, counts), not the list of findings
  --json            print the result as JSON instead of text
  -h, --help        show this help

Weights: parts guides ${PART_WEIGHTS.guides} / sensors ${PART_WEIGHTS.sensors} / guardrails ${PART_WEIGHTS.guardrails};
tiers critical 3 / important 2 / nice 1; status present 1 / weak 0.5 / missing 0 / declined 0; n-a is left out.
A part with no applicable checks is left out and the other parts share its weight.

Exit codes: 0 ok, 1 invalid state (unknown slug, bad status), 2 bad arguments or unreadable file.
An unknown slug usually means the catalog dropped a check: delete that entry from the state file.`;

function fail(code, message) {
  console.error(style('red', `score: ${message}`));
  process.exit(code);
}

function parseCatalog(text) {
  const row = /^\|\s*`([a-z0-9-]+)`\s*\|\s*(guides|sensors|guardrails)\s*\|\s*(critical|important|nice)\s*\|/;
  const catalog = new Map();
  for (const line of text.split('\n')) {
    const match = line.match(row);
    if (!match) continue;
    const [, slug, part, tier] = match;
    if (catalog.has(slug)) fail(2, `duplicate slug in catalog: ${slug}`);
    catalog.set(slug, { part, tier });
  }
  if (catalog.size === 0) fail(2, 'no checks found in the catalog; is the table shape intact?');
  return catalog;
}

function score(catalog, state) {
  const errors = [];
  const warnings = [];
  const checks = state.checks ?? {};

  for (const [slug, entry] of Object.entries(checks)) {
    if (!catalog.has(slug)) errors.push(`unknown slug in state: ${slug}`);
    else if (!STATUSES.includes(entry?.status)) errors.push(`bad status for ${slug}: ${JSON.stringify(entry?.status)} (use ${STATUSES.join(', ')})`);
    else if (entry.status === 'declined' && !entry.reason) warnings.push(`${slug} is declined with no reason`);
  }
  const notAssessed = [...catalog.keys()].filter((slug) => !(slug in checks));
  if (notAssessed.length) warnings.push(`not assessed, left out of the score: ${notAssessed.join(', ')}`);

  const parts = {};
  for (const part of Object.keys(PART_WEIGHTS)) {
    parts[part] = { earned: 0, possible: 0, score: null, counts: Object.fromEntries(STATUSES.map((s) => [s, 0])) };
  }
  const findings = [];

  for (const [slug, { part, tier }] of catalog) {
    const entry = checks[slug];
    if (!entry || !STATUSES.includes(entry.status)) continue;
    parts[part].counts[entry.status] += 1;
    if (entry.status === 'n-a') continue;
    const weight = TIER_WEIGHTS[tier];
    parts[part].possible += weight;
    parts[part].earned += weight * STATUS_VALUES[entry.status];
    if (entry.status === 'weak' || entry.status === 'missing') {
      findings.push({ slug, part, tier, status: entry.status, fix: entry.fix ?? '' });
    }
  }

  let weighted = 0;
  let weightUsed = 0;
  for (const [part, data] of Object.entries(parts)) {
    if (data.possible === 0) continue;
    data.score = Math.round((data.earned / data.possible) * 1000) / 10;
    weighted += PART_WEIGHTS[part] * data.score;
    weightUsed += PART_WEIGHTS[part];
  }
  const index = weightUsed ? Math.round(weighted / weightUsed) : null;

  const tierOrder = Object.keys(TIER_WEIGHTS);
  findings.sort((a, b) => tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier) || PART_ORDER.indexOf(a.part) - PART_ORDER.indexOf(b.part) || a.slug.localeCompare(b.slug));

  const totals = Object.fromEntries(STATUSES.map((s) => [s, Object.values(parts).reduce((sum, p) => sum + p.counts[s], 0)]));
  const previous = Array.isArray(state.runs) && state.runs.length ? state.runs[state.runs.length - 1] : null;

  return { index, parts, totals, findings, previous, errors, warnings };
}

function printText(result, { list = true } = {}) {
  const { index, parts, totals, findings, previous, warnings } = result;
  const partLine = Object.entries(parts)
    .map(([part, data]) => `${part} ${data.score === null ? 'n/a' : data.score}`)
    .join(' · ');
  const delta = previous && index !== null ? ` (${index - previous.index >= 0 ? '+' : ''}${index - previous.index} since ${previous.date})` : ' (first run)';
  console.log(style('bold', `Harness index: ${index === null ? 'n/a' : index}/100`) + delta);
  console.log(partLine);
  console.log(STATUSES.map((s) => `${totals[s]} ${s}`).join(' · '));

  if (list && findings.length) {
    console.log('');
    let tier = '';
    for (const finding of findings) {
      if (finding.tier !== tier) {
        tier = finding.tier;
        console.log(style('bold', tier.toUpperCase()));
      }
      const fix = finding.fix ? `  ${finding.fix}` : '';
      console.log(`  ${SYMBOLS[finding.status]} ${finding.slug.padEnd(20)} ${finding.part.padEnd(10)}${fix}`);
    }
  }
  for (const warning of warnings) console.error(style('yellow', `warning: ${warning}`));
}

// The Score table of templates/report.md, so per-part counts are never counted by hand.
function scoreTable({ index, parts, totals }) {
  const cells = (counts) => ['present', 'weak', 'missing', 'declined', 'n-a'].map((s) => counts[s]).join(' | ');
  const lines = ['| part | score | present | weak | missing | declined | n/a |', '|---|---|---|---|---|---|---|'];
  for (const part of PART_ORDER) {
    const data = parts[part];
    lines.push(`| ${part} | ${data.score === null ? 'n/a' : data.score} | ${cells(data.counts)} |`);
  }
  lines.push(`| **index** | **${index === null ? 'n/a' : index}** | ${cells(totals)} |`);
  return lines.join('\n');
}

let args;
try {
  args = util.parseArgs({
    options: {
      state: { type: 'string' },
      catalog: { type: 'string', default: resolve(here, '../references/checks.md') },
      record: { type: 'boolean', default: false },
      table: { type: 'boolean', default: false },
      quiet: { type: 'boolean', default: false },
      json: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  }).values;
} catch (error) {
  fail(2, `${error.message}\n\n${HELP}`);
}

if (args.help) {
  console.log(HELP);
  process.exit(0);
}
if (!args.state) fail(2, `--state is required\n\n${HELP}`);

let catalogText;
let state;
try {
  catalogText = readFileSync(args.catalog, 'utf8');
} catch (error) {
  fail(2, `cannot read catalog ${args.catalog}: ${error.message}`);
}
try {
  state = JSON.parse(readFileSync(args.state, 'utf8'));
} catch (error) {
  fail(2, `cannot read state ${args.state}: ${error.message}`);
}

const result = score(parseCatalog(catalogText), state);

if (result.errors.length) {
  for (const error of result.errors) console.error(style('red', `error: ${error}`));
  process.exit(1);
}

const canonical = (value) =>
  JSON.stringify(value, (_key, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => a.localeCompare(b))) : v));

let recordedAgain = false;
if (args.record) {
  const run = {
    date: new Date().toISOString().slice(0, 10),
    index: result.index,
    parts: Object.fromEntries(Object.entries(result.parts).map(([part, data]) => [part, data.score])),
    counts: result.totals,
    ...(state.timing ? { timing: state.timing } : {}),
  };
  const runs = Array.isArray(state.runs) ? state.runs : [];
  // Recording twice by mistake would add a fake "no change" run; a real before/after pair differs in index or timing.
  // Compare with sorted keys, so a run recorded by an older version with another key order still counts as the same.
  recordedAgain = runs.length > 0 && canonical(runs[runs.length - 1]) === canonical(run);
  if (!recordedAgain) {
    state.runs = [...runs, run];
    writeFileSync(args.state, `${JSON.stringify(state, null, 2)}\n`);
  }
}

if (args.json) {
  const { errors, ...rest } = result;
  console.log(JSON.stringify(args.table ? { ...rest, table: scoreTable(result) } : rest, null, 2));
} else {
  // The findings list is long; print it once, when the state is first scored, not again on --record.
  printText(result, { list: !args.quiet && !args.record });
  if (args.table) console.log(`\n${scoreTable(result)}`);
  if (args.record) console.log(recordedAgain ? `\nThis run is already the last one recorded in ${args.state}; not added again` : `\nRecorded this run in ${args.state}`);
}
