#!/usr/bin/env node
// Terminal pomodoro timer: work/break cycles, live progress bar, bell, summary.

import process from "node:process";

const CLEAR_LINE = "\x1b[2K\r";
const GREEN = "\x1b[32m", CYAN = "\x1b[36m", DIM = "\x1b[2m", RESET = "\x1b[0m";

const args = process.argv.slice(2);
function flagValue(names, fallback) {
  const i = args.findIndex((a) => names.includes(a));
  const v = i >= 0 ? Number(args[i + 1]) : NaN;
  return Number.isFinite(v) && v > 0 ? v : fallback;
}
const hasFlag = (names) => args.some((a) => names.includes(a));

if (hasFlag(["-h", "--help"])) {
  console.log(`usage: node pomodoro.mjs [options]

  -w <minutes>   work length    (default 25)
  -b <minutes>   break length   (default 5)
  -c <count>     number of pomodoros (default 4)
  --no-bell      disable terminal bell`);
  process.exit(0);
}

const WORK_MIN = flagValue(["-w", "--work"], 25);
const BREAK_MIN = flagValue(["-b", "--break"], 5);
const CYCLES = flagValue(["-c", "--cycles"], 4);
const BELL = hasFlag(["--no-bell"]) ? "" : "\x07";

const fmt = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

function bar(fraction, width = 28) {
  const filled = Math.round(fraction * width);
  return "[" + "#".repeat(filled) + "-".repeat(width - filled) + "]";
}

function countdown(labelMs, color) {
  return new Promise((resolve) => {
    const total = labelMs;
    const startedAt = Date.now();
    const tick = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const remaining = Math.max(0, total - elapsed);
      process.stdout.write(
        `${CLEAR_LINE}${color}${bar(elapsed / total)}${RESET} ${fmt(remaining)}`
      );
      if (remaining <= 0) {
        clearInterval(tick);
        process.stdout.write(CLEAR_LINE);
        resolve();
      }
    }, 250);
  });
}

let completed = 0;

process.on("SIGINT", () => {
  process.stdout.write(CLEAR_LINE);
  console.log(`\nstopped early: ${completed} pomodoro(s) completed (${completed * WORK_MIN} min focused).`);
  process.exit(130);
});

for (let cycle = 1; cycle <= CYCLES; cycle++) {
  process.stdout.write(`${GREEN}pomodoro ${cycle}/${CYCLES} — focus!${RESET}\n`);
  await countdown(WORK_MIN * 60_000, GREEN);
  completed += 1;
  process.stdout.write(`${BELL}${GREEN}done! time for a break.${RESET}\n`);

  if (cycle === CYCLES) break;

  process.stdout.write(`${CYAN}break — step away from the screen${RESET}\n`);
  await countdown(BREAK_MIN * 60_000, CYAN);
  process.stdout.write(`${BELL}${CYAN}break over.${RESET}\n\n`);
}

console.log(`\nsession complete: ${completed}/${CYCLES} pomodoros (${completed * WORK_MIN} min focused).`);
