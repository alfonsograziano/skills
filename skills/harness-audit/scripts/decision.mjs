#!/usr/bin/env node
// Logs each question the skill asks and the user's answer into .harness/state.json, the moment the answer arrives.
// Zero dependencies. Node 18.3+ (colors need 20.12+, and are skipped on older versions).
//
// Decisions live in state.json under "decisions", oldest first, and are never rewritten: a later answer that
// changes an earlier one is a new entry. A re-run reads them back with `list` to reuse what the user already said.

import * as util from 'node:util';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

const style = (format, text) => (process.stdout.isTTY && typeof util.styleText === 'function' ? util.styleText(format, text) : text);

const HELP = `Usage: decision.mjs add --harness <dir> [--resume] --question <text> --answer <text> [--slugs <a,b>] [--phase <audit|apply>]
       decision.mjs add --harness <dir> [--resume] --from <file|->
       decision.mjs list --harness <dir> [--last <n>]

Records the user's answers and decisions in the state file as the run goes, not at the end.

  add      append decisions: the question in one short sentence, the answer as given, and the slugs it affects
  list     print the decisions recorded so far, grouped by run (use it at the start of a re-run)

  --harness <dir>    the target repo's .harness folder (required; created if missing)
  --resume           resume the phase's paused clock (timer.mjs resume) before logging, so the
                     answer's arrival ends the waiting time; a clock that is not paused is left alone
  --question <text>  the question in one short sentence, or what was decided ("which fixes to apply", "go")
  --answer <text>    the user's answer, in their words or a faithful short summary; never a secret value
  --slugs <a,b>      comma-separated slugs the answer affects (optional)
  --from <file|->    log several answers at once from a JSON array (or one object) of
                     { "question", "answer", "slugs"?: [..] or "a,b", "phase"? }; "-" reads stdin
  --phase <name>     audit or apply (default: apply while an apply clock runs, otherwise audit)
  --state <path>     state file (default: <harness>/state.json)
  --last <n>         with list: only the last n decisions
  --now <iso>        pretend the current time is this (for testing)
  -h, --help         show this help

Exit codes: 0 ok, 2 bad arguments or unreadable file.`;

function fail(code, message) {
  console.error(style('red', `decision: ${message}`));
  process.exit(code);
}

const pad = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');

// ISO 8601 in local time with the UTC offset, the same format timer.mjs writes.
function localIso(date) {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${sign}${pad(offset / 60)}:${pad(offset % 60)}`;
}

function readJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (error) {
    fail(2, `cannot read ${path}: ${error.message}`);
  }
}

let parsed;
try {
  parsed = util.parseArgs({
    allowPositionals: true,
    options: {
      harness: { type: 'string' },
      question: { type: 'string' },
      answer: { type: 'string' },
      slugs: { type: 'string' },
      from: { type: 'string' },
      resume: { type: 'boolean', default: false },
      phase: { type: 'string' },
      state: { type: 'string' },
      last: { type: 'string' },
      now: { type: 'string' },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
} catch (error) {
  fail(2, `${error.message}\n\n${HELP}`);
}

const { values: args, positionals } = parsed;
if (args.help) {
  console.log(HELP);
  process.exit(0);
}

const command = positionals[0];
if (!['add', 'list'].includes(command)) fail(2, `unknown or missing command: ${command ?? '(none)'}\n\n${HELP}`);
if (!args.harness) fail(2, `--harness is required\n\n${HELP}`);

const statePath = args.state ?? join(args.harness, 'state.json');
const clocks = readJson(join(args.harness, '.timer.json'), {});

if (command === 'list') {
  const decisions = readJson(statePath, {}).decisions ?? [];
  if (!decisions.length) {
    console.log('No decisions recorded yet.');
    process.exit(0);
  }
  const last = args.last ? Number.parseInt(args.last, 10) : decisions.length;
  if (!Number.isInteger(last) || last < 1) fail(2, `--last must be a positive number: ${args.last}`);
  let run;
  for (const d of decisions.slice(-last)) {
    if (d.run !== run) {
      run = d.run;
      console.log(style('bold', `Run started ${run ?? '(unknown)'}`));
    }
    const slugs = d.slugs?.length ? ` [${d.slugs.join(', ')}]` : '';
    console.log(`  ${d.at} ${d.phase}${slugs}\n    Q: ${d.question}\n    A: ${d.answer}`);
  }
  process.exit(0);
}

// add
const defaultPhase = args.phase ?? (clocks.apply ? 'apply' : 'audit');
if (!['audit', 'apply'].includes(defaultPhase)) fail(2, `--phase must be audit or apply`);

let items;
if (args.from) {
  if (args.question || args.answer || args.slugs) fail(2, `use either --from or --question/--answer/--slugs, not both`);
  let text;
  try {
    text = readFileSync(args.from === '-' ? 0 : args.from, 'utf8');
  } catch (error) {
    fail(2, `cannot read ${args.from === '-' ? 'stdin' : args.from}: ${error.message}`);
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (error) {
    fail(2, `--from is not valid JSON: ${error.message}`);
  }
  items = Array.isArray(data) ? data : [data];
  if (!items.length) fail(2, `--from holds no decisions`);
} else {
  if (!args.question) fail(2, `--question is required (or use --from)\n\n${HELP}`);
  if (!args.answer) fail(2, `--answer is required (or use --from)\n\n${HELP}`);
  items = [{ question: args.question, answer: args.answer, slugs: args.slugs }];
}

const toSlugs = (value) =>
  (Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : []).map((s) => String(s).trim()).filter(Boolean);

items.forEach((item, i) => {
  const where = items.length > 1 ? ` (entry ${i + 1})` : '';
  if (!item || typeof item !== 'object') fail(2, `each decision must be an object${where}`);
  if (typeof item.question !== 'string' || !item.question.trim()) fail(2, `question is missing${where}`);
  if (typeof item.answer !== 'string' || !item.answer.trim()) fail(2, `answer is missing${where}`);
  if (item.phase !== undefined && !['audit', 'apply'].includes(item.phase)) fail(2, `phase must be audit or apply${where}`);
});

const now = args.now ? new Date(args.now) : new Date();
if (Number.isNaN(now.getTime())) fail(2, `--now is not a valid date: ${args.now}`);

// Resume first: the answer has arrived, so the waiting time ends now. A failed resume never blocks the log,
// because losing what the user said is worse than a duration that includes some waiting.
if (args.resume) {
  const clock = clocks[defaultPhase];
  if (!clock) console.error(style('yellow', `warning: no ${defaultPhase} clock is running; nothing to resume`));
  else if (clock.pausedAt) {
    const timerArgs = [join(here, 'timer.mjs'), 'resume', '--harness', args.harness, '--phase', defaultPhase, ...(args.now ? ['--now', args.now] : [])];
    try {
      execFileSync(process.execPath, timerArgs, { stdio: 'inherit' });
    } catch {
      console.error(style('yellow', `warning: could not resume the ${defaultPhase} clock; run timer.mjs resume yourself`));
    }
  }
}

mkdirSync(args.harness, { recursive: true });
// The state file may not exist yet: the up-front questions come before it is written. Start it in the shape of
// templates/state.json with empty fields; Phase 5 fills them in and keeps "decisions", "timing" and "runs" as they are.
const state = readJson(statePath, null) ?? { schemaVersion: 1, repo: '', stack: '', harnesses: [], checks: {}, decisions: [], runs: [] };

// Group decisions by run: the running audit clock's start, else the last finished audit.
const run = clocks.audit?.startedAt ?? state.timing?.audit?.startedAt ?? null;
const entries = items.map((item) => {
  const slugs = toSlugs(item.slugs);
  return { at: localIso(now), run, phase: item.phase ?? defaultPhase, question: item.question.trim(), answer: item.answer.trim(), ...(slugs.length ? { slugs } : {}) };
});

const before = Array.isArray(state.decisions) ? state.decisions : [];
state.decisions = [...before, ...entries];
writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`);
entries.forEach((entry, i) => {
  console.log(`Logged decision ${before.length + i + 1} (${entry.phase}${entry.slugs ? `, ${entry.slugs.join(', ')}` : ''}) in ${statePath}`);
});
