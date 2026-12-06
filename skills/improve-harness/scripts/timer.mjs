#!/usr/bin/env node
// Times a phase of an improve-harness run (the audit or the apply) and writes the result into .harness/state.json.
// Zero dependencies. Node 18.3+ (colors need 20.12+, and are skipped on older versions).
//
// While a phase runs, its clock lives in .harness/.timer.json. `stop` moves it into state.json under
// timing.<phase> and deletes the clock. Time spent waiting on the user (between `pause` and `resume`)
// is not counted as working time, but the wall time is kept too.

import * as util from 'node:util';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PHASES = ['audit', 'apply'];
const LABELS = { audit: 'Analysis', apply: 'Apply' };
const style = (format, text) => (process.stdout.isTTY && typeof util.styleText === 'function' ? util.styleText(format, text) : text);

const HELP = `Usage: timer.mjs <start|pause|resume|stop|show> --harness <dir> --phase <audit|apply> [--state <path>]

Times one phase of the run and records its start, end and elapsed time.

  start    start the clock for the phase (restarts it if one is already running)
  pause    stop counting: run it right before you end your turn to wait for the user
  resume   count again: run it as soon as the user's answer arrives
  stop     stop the clock, write timing.<phase> into the state file and print the summary
  show     print how long the phase has been running, without stopping it

  --harness <dir>   the target repo's .harness folder (required; created by start if missing)
  --phase <name>    audit or apply (required)
  --state <path>    state file to write on stop (default: <harness>/state.json)
  --now <iso>       pretend the current time is this (for testing)
  -h, --help        show this help

Exit codes: 0 ok, 1 no clock running for the phase, 2 bad arguments or unreadable file.`;

function fail(code, message) {
  console.error(style('red', `timer: ${message}`));
  process.exit(code);
}

const pad = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');

// ISO 8601 in local time with the UTC offset, e.g. 2026-12-06T14:02:11+01:00.
function localIso(date) {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}${sign}${pad(offset / 60)}:${pad(offset % 60)}`;
}

const display = (iso) => iso.replace('T', ' ').replace(/([+-]\d\d:\d\d)$/, ' (UTC$1)');

function duration(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h) return `${h}h ${pad(m)}m`;
  if (m) return `${m}m ${pad(sec)}s`;
  return `${sec}s`;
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
      phase: { type: 'string' },
      state: { type: 'string' },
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
if (!['start', 'pause', 'resume', 'stop', 'show'].includes(command)) fail(2, `unknown or missing command: ${command ?? '(none)'}\n\n${HELP}`);
if (!args.harness) fail(2, `--harness is required\n\n${HELP}`);
if (!PHASES.includes(args.phase)) fail(2, `--phase must be one of ${PHASES.join(', ')}\n\n${HELP}`);

const now = args.now ? new Date(args.now) : new Date();
if (Number.isNaN(now.getTime())) fail(2, `--now is not a valid date: ${args.now}`);

const phase = args.phase;
const label = LABELS[phase];
const clockPath = join(args.harness, '.timer.json');
const statePath = args.state ?? join(args.harness, 'state.json');
const clocks = readJson(clockPath, {});

function saveClocks() {
  if (Object.keys(clocks).length) writeFileSync(clockPath, `${JSON.stringify(clocks, null, 2)}\n`);
  else rmSync(clockPath, { force: true });
}

function totals(clock) {
  const startedAt = new Date(clock.startedAt);
  const wallSeconds = (now - startedAt) / 1000;
  const openPause = clock.pausedAt ? (now - new Date(clock.pausedAt)) / 1000 : 0;
  const pausedSeconds = (clock.pausedSeconds ?? 0) + openPause;
  return { wallSeconds, pausedSeconds, elapsedSeconds: wallSeconds - pausedSeconds };
}

if (command === 'start') {
  mkdirSync(args.harness, { recursive: true });
  if (clocks[phase]) console.error(style('yellow', `warning: a ${phase} clock was already running since ${display(clocks[phase].startedAt)}; restarting it`));
  clocks[phase] = { startedAt: localIso(now), pausedSeconds: 0 };
  saveClocks();
  console.log(`${label} started ${display(clocks[phase].startedAt)}`);
  process.exit(0);
}

const clock = clocks[phase];
if (!clock) fail(1, `no ${phase} clock is running in ${args.harness}; run "start" first`);

if (command === 'pause') {
  if (clock.pausedAt) {
    console.error(style('yellow', `warning: the ${phase} clock is already paused since ${display(clock.pausedAt)}`));
  } else {
    clock.pausedAt = localIso(now);
    saveClocks();
    console.log(`${label} paused ${display(clock.pausedAt)} (waiting on the user)`);
  }
  process.exit(0);
}

if (command === 'resume') {
  if (!clock.pausedAt) {
    console.error(style('yellow', `warning: the ${phase} clock is not paused`));
  } else {
    const waited = (now - new Date(clock.pausedAt)) / 1000;
    clock.pausedSeconds = (clock.pausedSeconds ?? 0) + waited;
    delete clock.pausedAt;
    saveClocks();
    console.log(`${label} resumed after ${duration(waited)} waiting on the user`);
  }
  process.exit(0);
}

if (command === 'show') {
  const t = totals(clock);
  console.log(`${label} running for ${duration(t.elapsedSeconds)} since ${display(clock.startedAt)}${clock.pausedAt ? ' (paused now)' : ''}`);
  process.exit(0);
}

// stop
if (!existsSync(statePath)) fail(2, `${statePath} does not exist yet; write the state file first, then stop the clock`);
const state = readJson(statePath, {});
// decision.mjs can create the file early with only "decisions"; stopping then would end the clock before the audit is written.
if (phase === 'audit' && !Object.keys(state.checks ?? {}).length) fail(2, `${statePath} has no checks yet; write the state file first, then stop the clock`);

if (clock.pausedAt) {
  console.error(style('yellow', `warning: the ${phase} clock was still paused; the open pause counts as waiting time`));
}
const t = totals(clock);
const entry = {
  startedAt: clock.startedAt,
  endedAt: localIso(now),
  elapsedSeconds: Math.round(t.elapsedSeconds),
  elapsed: duration(t.elapsedSeconds),
  wallSeconds: Math.round(t.wallSeconds),
  waitingOnUserSeconds: Math.round(t.pausedSeconds),
};

// A new audit starts a new run, so an apply timing from an earlier run no longer belongs here.
state.timing = phase === 'audit' ? { audit: entry } : { ...(state.timing ?? {}), [phase]: entry };
writeFileSync(statePath, `${JSON.stringify(state, null, 2)}\n`);

delete clocks[phase];
saveClocks();

const waiting = entry.waitingOnUserSeconds >= 1 ? ` (${duration(t.wallSeconds)} wall clock, ${duration(t.pausedSeconds)} of it waiting on the user)` : '';
console.log(style('bold', `${label} took ${entry.elapsed}`) + waiting);
console.log(`Started ${display(entry.startedAt)} · ended ${display(entry.endedAt)}`);
console.log(`Saved to ${statePath} under timing.${phase}`);
// Ready to paste into the report's **Analysis** or **Apply** line, so nobody types times by hand.
const reportWaiting = entry.waitingOnUserSeconds >= 1 ? ` (${duration(t.wallSeconds)} wall clock, ${duration(t.pausedSeconds)} waiting on you)` : '';
console.log(`Report line: took ${entry.elapsed} · started ${entry.startedAt} · ended ${entry.endedAt}${reportWaiting}`);
