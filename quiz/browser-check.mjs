#!/usr/bin/env node
/*
 * Real-browser check for the timed exam, driven through chrome-devtools-axi.
 *
 * It loads quiz/exam.html from disk, then exercises the timer, pause,
 * navigation, keyboard use, submission, scoring, per-topic breakdown,
 * remediation, focused retake, 320 px layout, dark mode, and network silence.
 *
 * Run from the repository root:
 *   node quiz/browser-check.mjs
 *
 * If chrome-devtools-axi is not installed the check is skipped (exit 0).
 */
import { execFileSync, execSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const bank = require("./questions.js");
const examUrl = pathToFileURL(path.join(here, "exam.html")).href;
const session = "pc-claim-exam-browser-check";

const GRADE_BANDS = [
  { min: 85, label: "Strong hire signal" },
  { min: 70, label: "Solid, with gaps" },
  { min: 50, label: "Developing" },
  { min: 0, label: "Needs another pass" }
];

function gradeForPercentage(value) {
  const percentage = Number.isFinite(Number(value)) ? Number(value) : 0;
  for (const band of GRADE_BANDS) if (percentage >= band.min) return band.label;
  return GRADE_BANDS[GRADE_BANDS.length - 1].label;
}

function findAxiEntry() {
  if (process.env.CHROME_DEVTOOLS_AXI_BIN) return process.env.CHROME_DEVTOOLS_AXI_BIN;
  const roots = [];
  if (process.env.npm_config_prefix) {
    roots.push(path.join(process.env.npm_config_prefix, "node_modules"));
  }
  if (process.platform === "win32") {
    if (process.env.APPDATA) roots.push(path.join(process.env.APPDATA, "npm", "node_modules"));
  } else {
    roots.push("/usr/local/lib/node_modules");
    roots.push(path.join(os.homedir(), ".npm-global", "lib", "node_modules"));
  }
  for (const root of roots) {
    const entry = path.join(root, "chrome-devtools-axi", "dist", "bin", "chrome-devtools-axi.js");
    if (existsSync(entry)) return entry;
  }
  try {
    const root = execSync("npm root -g", { encoding: "utf8" }).trim();
    const entry = path.join(root, "chrome-devtools-axi", "dist", "bin", "chrome-devtools-axi.js");
    if (existsSync(entry)) return entry;
  } catch (error) {
    /* Fall through to skip. */
  }
  return null;
}

const axiEntry = findAxiEntry();
if (!axiEntry) {
  console.log("SKIP: chrome-devtools-axi is not installed; browser check not run.");
  process.exit(0);
}

const env = { ...process.env, CHROME_DEVTOOLS_AXI_SESSION: session };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let failures = 0;
let checks = 0;

function axi(args, { allowFail = false } = {}) {
  try {
    return execFileSync(process.execPath, [axiEntry, ...args], {
      encoding: "utf8",
      env,
      timeout: 120000,
      maxBuffer: 16 * 1024 * 1024,
      windowsHide: true
    });
  } catch (error) {
    if (allowFail) return (error.stdout || "") + (error.stderr || "");
    throw error;
  }
}

function evalValue(expression) {
  const output = axi(["eval", expression]);
  const line = output.split(/\r?\n/).find((entry) => entry.startsWith("result: "));
  if (!line) throw new Error(`eval produced no result: ${output.slice(0, 400)}`);
  let value = JSON.parse(line.slice("result: ".length));
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch (error) {
      /* A genuine string result. */
    }
  }
  return value;
}

function check(name, condition, detail) {
  checks += 1;
  if (condition) {
    console.log(`PASS ${name}`);
  } else {
    failures += 1;
    console.log(`FAIL ${name}${detail === undefined ? "" : ` — ${detail}`}`);
  }
}

function parseClock(text) {
  const match = /^(\d+):([0-5]\d)$/.exec(String(text).trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

async function waitFor(expression, timeout = 8000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      if (evalValue(expression)) return true;
    } catch (error) {
      /* Keep polling while the page reloads. */
    }
    await sleep(150);
  }
  return false;
}

function installVirtualClock() {
  evalValue(`() => {
    if (!window.__origNow) {
      window.__origNow = performance.now.bind(performance);
      window.__nowOffset = 0;
      window.__advance = (ms) => { window.__nowOffset += ms; return window.__nowOffset; };
      Object.defineProperty(performance, "now", {
        configurable: true,
        value: () => window.__origNow() + window.__nowOffset
      });
    }
    return true;
  }`);
}

function startExamByKeyboard(minutes) {
  evalValue(`() => {
    document.getElementById("examMinutes").value = ${JSON.stringify(String(minutes))};
    document.getElementById("startExamBtn").focus();
    return document.activeElement.id;
  }`);
  axi(["press", "Enter"]);
}

function readExamState() {
  return evalValue(`() => ({
    setupHidden: document.getElementById("examSetup").hidden,
    examHidden: document.getElementById("examScreen").hidden,
    reportHidden: document.getElementById("examReport").hidden,
    title: document.getElementById("examTitle").textContent.trim(),
    timer: document.getElementById("examTimerValue").textContent.trim(),
    progress: document.getElementById("examProgressLabel").textContent.trim(),
    pauseLabel: document.getElementById("examPauseBtn").textContent.trim(),
    options: document.querySelectorAll('input[name="exam-option"]').length,
    checked: (document.querySelector('input[name="exam-option"]:checked') || {}).value || null,
    optionHeight: (document.querySelector(".exam-option") || { getBoundingClientRect: () => ({ height: 0 }) }).getBoundingClientRect().height,
    submitHeight: document.getElementById("examSubmitBtn").getBoundingClientRect().height
  })`);
}

function readReport() {
  return evalValue(`() => {
    const text = (node) => (node ? node.textContent.replace(/\\s+/g, " ").trim() : null);
    return {
      reportHidden: document.getElementById("examReport").hidden,
      percentage: text(document.querySelector(".score-banner .score-value")),
      grade: text(document.querySelector(".score-banner h3")),
      summary: text(document.querySelector(".score-banner p")),
      areas: [...document.querySelectorAll(".exam-areas li")].map(text),
      rows: [...document.querySelectorAll(".exam-topic-table tbody tr")].map((row) =>
        [...row.children].map(text)
      ),
      plan: [...document.querySelectorAll(".exam-plan > li")].map((item) => ({
        name: text(item.querySelector(".exam-plan-head strong")),
        meta: text(item.querySelector(".exam-plan-head span")),
        missed: [...item.querySelectorAll("ul li")].map(text)
      })),
      misses: [...document.querySelectorAll(".exam-miss")].map((article) => ({
        prompt: text(article.querySelector("h4")),
        rows: [...article.querySelectorAll(".exam-miss-row")].map((row) =>
          [...row.children].map(text)
        ),
        explanation: text(article.querySelector("p"))
      })),
      retakeDisabled: document.getElementById("examRetakeMissedBtn").disabled,
      announcement: text(document.getElementById("examResultAnnouncement")),
      timer: document.getElementById("examTimerValue").textContent.trim()
    };
  }`);
}

function expectedFromRecorded(recorded) {
  const topicNames = new Map(bank.topics.map((topic) => [topic.id, topic.name]));
  const topicOrder = new Map(bank.topics.map((topic, index) => [topic.id, index]));
  const byId = new Map(bank.questions.map((question) => [question.id, question]));
  const topics = new Map();
  const missed = [];
  let correct = 0;
  for (const item of recorded) {
    const question = byId.get(item.id);
    const isCorrect = item.choice !== null && item.choice === question.answer;
    if (isCorrect) correct += 1;
    const entry =
      topics.get(item.topic) || {
        id: item.topic,
        name: topicNames.get(item.topic) || item.topic,
        total: 0,
        correct: 0,
        missed: []
      };
    entry.total += 1;
    if (isCorrect) {
      entry.correct += 1;
    } else {
      entry.missed.push(question);
      missed.push(question);
    }
    topics.set(item.topic, entry);
  }

  const total = recorded.length;
  const percentage = total ? Math.round((correct / total) * 100) : 0;
  const breakdown = [...topics.values()].map((topic) => ({
    ...topic,
    percentage: Math.round((topic.correct / topic.total) * 100)
  }));
  const plan = breakdown
    .filter((topic) => topic.missed.length > 0)
    .map((topic) => ({
      id: topic.id,
      name: topic.name,
      missedCount: topic.missed.length,
      accuracy: topic.percentage
    }))
    .sort(
      (left, right) =>
        right.missedCount - left.missedCount ||
        left.accuracy - right.accuracy ||
        (topicOrder.get(left.id) || 0) - (topicOrder.get(right.id) || 0)
    );

  return {
    total,
    correct,
    percentage,
    grade: gradeForPercentage(percentage),
    breakdown,
    plan,
    missed
  };
}

async function main() {
  axi(["open", examUrl]);
  await sleep(900);

  const setup = readExamState();
  check("setup screen is shown first", !setup.setupHidden && setup.examHidden && setup.reportHidden);

  installVirtualClock();
  startExamByKeyboard(25);
  await sleep(600);

  const started = readExamState();
  check("keyboard start opens the exam", started.setupHidden && !started.examHidden, JSON.stringify(started));
  check("exam title shows 20 questions", started.title === "20-question exam", started.title);
  check("exam starts on question 1 of 20", /Question 1 of 20/.test(started.progress), started.progress);
  check("default timer is 25 minutes", parseClock(started.timer) >= 1490 && parseClock(started.timer) <= 1500, started.timer);
  check("exam options are present", started.options >= 2, String(started.options));

  const tapTargets = evalValue(`() => ({
    option: document.querySelector(".exam-option").getBoundingClientRect().height,
    submit: document.getElementById("examSubmitBtn").getBoundingClientRect().height
  })`);
  check("tap targets are at least 44 px", tapTargets.option >= 44 && tapTargets.submit >= 44, JSON.stringify(tapTargets));

  evalValue(`() => { document.getElementById("examNextBtn").click(); return true; }`);
  const afterNext = readExamState();
  check("Next moves to question 2", /Question 2 of 20/.test(afterNext.progress), afterNext.progress);
  evalValue(`() => { document.getElementById("examPrevBtn").click(); return true; }`);
  const afterPrev = readExamState();
  check("Previous returns to question 1", /Question 1 of 20/.test(afterPrev.progress), afterPrev.progress);

  evalValue(`() => {
    const radio = document.querySelector('input[name="exam-option"]');
    radio.focus();
    return document.activeElement === radio;
  }`);
  axi(["press", "ArrowDown"]);
  await sleep(200);
  const afterArrow = readExamState();
  check("arrow keys change the selected answer", afterArrow.checked !== null, afterArrow.checked);
  check("answering updates the progress count", /1 answered/.test(afterArrow.progress), afterArrow.progress);

  evalValue(`() => { document.getElementById("examPauseBtn").click(); return true; }`);
  const pausedStart = readExamState();
  check("Pause control reads Resume", pausedStart.pauseLabel === "Resume", pausedStart.pauseLabel);
  evalValue(`() => { window.__advance(5000); return true; }`);
  await sleep(500);
  const pausedEnd = readExamState();
  check("timer holds while paused", pausedStart.timer === pausedEnd.timer, `${pausedStart.timer} -> ${pausedEnd.timer}`);
  evalValue(`() => { document.getElementById("examPauseBtn").click(); return true; }`);

  evalValue(`() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
    return true;
  }`);
  const hiddenStart = readExamState();
  evalValue(`() => { window.__advance(10000); return true; }`);
  await sleep(500);
  const hiddenEnd = readExamState();
  check("timer holds while the tab is hidden", hiddenStart.timer === hiddenEnd.timer, `${hiddenStart.timer} -> ${hiddenEnd.timer}`);
  evalValue(`() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
    return true;
  }`);
  await sleep(300);
  const visibleBefore = readExamState();
  evalValue(`() => { window.__advance(3000); return true; }`);
  await sleep(600);
  const visibleAfter = readExamState();
  check(
    "timer resumes when the tab is visible again",
    parseClock(visibleAfter.timer) < parseClock(visibleBefore.timer),
    `${visibleBefore.timer} -> ${visibleAfter.timer}`
  );

  const recorded = evalValue(`() => {
    const bank = new Map(window.QuizData.questions.map((question) => [question.prompt, question]));
    const total = Number((document.getElementById("examProgressLabel").textContent.match(/of (\\d+)/) || [])[1]);
    const recorded = [];
    for (let index = 0; index < total; index += 1) {
      const legend = document.getElementById("examLegend").textContent.replace(/^Question \\d+\\.\\s*/, "");
      const question = bank.get(legend);
      const radios = [...document.querySelectorAll('input[name="exam-option"]')];
      let choice = question.answer;
      if (index === total - 1) choice = null;
      else if (question.topic === "java") choice = (question.answer + 1) % question.options.length;
      if (choice !== null) radios[choice].click();
      recorded.push({ id: question.id, prompt: question.prompt, topic: question.topic, answer: question.answer, choice });
      if (index < total - 1) document.getElementById("examNextBtn").click();
    }
    return recorded;
  }`);
  check("recorded all 20 exam questions", recorded.length === 20, String(recorded.length));

  evalValue(`() => { document.getElementById("examSubmitBtn").click(); return true; }`);
  await sleep(500);
  const reported = readReport();
  const expected = expectedFromRecorded(recorded);

  check("submission shows the report", !reported.reportHidden, JSON.stringify(reported).slice(0, 200));
  check(
    "score percentage matches the answers",
    reported.percentage === `${expected.percentage}%`,
    `${reported.percentage} vs ${expected.percentage}%`
  );
  check("grade band matches the simulator", reported.grade === expected.grade, `${reported.grade} vs ${expected.grade}`);
  check(
    "summary reports the correct score",
    reported.summary === `You scored ${expected.correct} out of ${expected.total}, ${expected.percentage} percent. Grade: ${expected.grade}. ` +
      (expected.breakdown.some((topic) => topic.correct < topic.total)
        ? `Areas to work on: ${expected.breakdown.filter((topic) => topic.correct < topic.total).map((topic) => topic.name).join(", ")}. `
        : "No areas were done incorrectly. ") +
      (expected.plan.length
        ? `The tailored plan starts with ${expected.plan[0].name}, where ${expected.plan[0].missedCount} question${expected.plan[0].missedCount === 1 ? " was" : "s were"} missed.`
        : ""),
    reported.summary
  );
  check(
    "results are announced in the live region",
    reported.announcement.includes(`You scored ${expected.correct} out of ${expected.total}`),
    reported.announcement
  );

  check("per-topic breakdown lists every represented topic", reported.rows.length === expected.breakdown.length, `${reported.rows.length} vs ${expected.breakdown.length}`);
  for (const topic of expected.breakdown) {
    const row = reported.rows.find((cells) => cells[0] === topic.name);
    check(
      `breakdown row for ${topic.name}`,
      Boolean(row) && row[1] === `${topic.correct}/${topic.total}` && row[2] === `${topic.percentage}%`,
      row ? row.join(" | ") : "missing"
    );
  }

  check("remediation plan order matches the simulator", reported.plan.map((item) => item.name).join("|") === expected.plan.map((item) => item.name).join("|"), reported.plan.map((item) => item.name).join("|"));
  for (const item of expected.plan) {
    const planItem = reported.plan.find((entry) => entry.name === item.name);
    check(
      `plan lists the missed ${item.name} questions`,
      Boolean(planItem) && planItem.missed.length === item.missedCount,
      planItem ? `${planItem.missed.length}/${item.missedCount}` : "missing"
    );
  }

  check("every missed question is reviewed", reported.misses.length === expected.missed.length, `${reported.misses.length} vs ${expected.missed.length}`);
  for (const question of expected.missed) {
    const article = reported.misses.find((item) => item.prompt === question.prompt);
    const selected = recorded.find((item) => item.id === question.id).choice;
    const yourAnswer = selected === null ? "No answer" : question.options[selected];
    const rows = article ? article.rows : [];
    const hasYourAnswer = rows.some((cells) => cells[0] === "Your answer" && cells[1] === yourAnswer);
    const hasCorrect = rows.some((cells) => cells[0] === "Correct answer" && cells[1] === question.options[question.answer]);
    check(
      `miss review repeats ${question.id} with answers and explanation`,
      Boolean(article) && hasYourAnswer && hasCorrect && article.explanation === question.explanation,
      article ? JSON.stringify(article).slice(0, 200) : "missing"
    );
  }
  check("focused retake is offered", !reported.retakeDisabled, String(reported.retakeDisabled));

  const layout = await (async () => {
    axi(["emulate", "--viewport", "320x640x1"]);
    await sleep(400);
    return evalValue(`() => ({
      inner: window.innerWidth,
      doc: document.documentElement.scrollWidth,
      body: document.body.scrollWidth
    })`);
  })();
  check("320 px viewport has no horizontal scroll", layout.inner <= 320 && layout.doc <= layout.inner + 1 && layout.body <= layout.inner + 1, JSON.stringify(layout));
  axi(["emulate", "--viewport", "1280x800x1"]);
  await sleep(300);

  axi(["emulate", "--color-scheme", "dark"]);
  await sleep(300);
  const dark = evalValue(`() => ({
    matches: matchMedia("(prefers-color-scheme: dark)").matches,
    background: getComputedStyle(document.body).backgroundColor
  })`);
  check("dark scheme is honoured", dark.matches && dark.background === "rgb(17, 24, 32)", JSON.stringify(dark));
  axi(["emulate", "--color-scheme", "light"]);
  await sleep(300);
  const light = evalValue(`() => ({
    matches: matchMedia("(prefers-color-scheme: dark)").matches,
    background: getComputedStyle(document.body).backgroundColor
  })`);
  check("light scheme is honoured", !light.matches && light.background === "rgb(244, 247, 250)", JSON.stringify(light));

  const network = evalValue(`() => ({
    protocol: location.protocol,
    resources: performance.getEntriesByType("resource").map((entry) => entry.name)
  })`);
  check("page runs from the filesystem", network.protocol === "file:", network.protocol);
  check(
    "zero network requests",
    network.resources.every((url) => !/^https?:/i.test(url)),
    network.resources.filter((url) => /^https?:/i.test(url)).join(", ")
  );

  evalValue(`() => { document.getElementById("examRetakeMissedBtn").click(); return true; }`);
  await sleep(500);
  const retake = evalValue(`() => {
    const title = document.getElementById("examTitle").textContent.trim();
    const total = Number((document.getElementById("examProgressLabel").textContent.match(/of (\\d+)/) || [])[1]);
    const prompts = [];
    for (let index = 0; index < total; index += 1) {
      prompts.push(document.getElementById("examLegend").textContent.replace(/^Question \\d+\\.\\s*/, ""));
      if (index < total - 1) document.getElementById("examNextBtn").click();
    }
    return { title, total, prompts, examHidden: document.getElementById("examScreen").hidden };
  }`);
  check(
    "focused retake uses exactly the missed questions",
    !retake.examHidden &&
      retake.total === expected.missed.length &&
      retake.title === `Focused retake: ${expected.missed.length} question${expected.missed.length === 1 ? "" : "s"}` &&
      retake.prompts.slice().sort().join("|") === expected.missed.map((question) => question.prompt).sort().join("|"),
    JSON.stringify({ title: retake.title, total: retake.total })
  );

  axi(["reload"]);
  const reloaded = await waitFor(
    `() => typeof window.__origNow === "undefined" && !!document.getElementById("startExamBtn")`
  );
  check("page reloads for the expiry check", reloaded);
  installVirtualClock();
  evalValue(`() => {
    document.getElementById("examMinutes").value = "5";
    document.getElementById("startExamBtn").focus();
    return true;
  }`);
  axi(["press", "Enter"]);
  await sleep(600);
  const beforeExpiry = readExamState();
  check(
    "five-minute exam starts before expiry",
    !beforeExpiry.examHidden && parseClock(beforeExpiry.timer) >= 295 && parseClock(beforeExpiry.timer) <= 300,
    `${beforeExpiry.timer} hidden=${beforeExpiry.examHidden}`
  );
  evalValue(`() => { window.__advance(301000); return true; }`);
  await sleep(900);
  const expired = evalValue(`() => {
    const text = (selector) => {
      const node = document.querySelector(selector);
      return node ? node.textContent.replace(/\\s+/g, " ").trim() : null;
    };
    return {
      reportHidden: document.getElementById("examReport").hidden,
      percentage: text(".score-banner .score-value"),
      summary: text(".score-banner p"),
      announcement: text("#examResultAnnouncement"),
      timer: document.getElementById("examTimerValue").textContent.trim()
    };
  }`);
  check(
    "exam submits automatically at zero",
    Boolean(expired) &&
      !expired.reportHidden &&
      expired.timer === "00:00" &&
      /Time expired/.test(expired.summary || ""),
    JSON.stringify({ timer: expired && expired.timer, summary: expired && expired.summary, hidden: expired && expired.reportHidden })
  );
  check(
    "automatic submission reports zero progress",
    Boolean(expired) && String(expired.announcement).includes("Time expired") && expired.percentage === "0%",
    `${expired && expired.percentage} ${expired && expired.announcement}`
  );
}

try {
  await main();
} catch (error) {
  failures += 1;
  console.error(`FAIL browser check crashed — ${error && error.message ? error.message : error}`);
} finally {
  try {
    execFileSync(process.execPath, [axiEntry, "stop"], {
      env,
      stdio: "ignore",
      timeout: 30000,
      windowsHide: true
    });
  } catch (error) {
    /* The check is over; a lingering bridge is harmless. */
  }
}

console.log(`\n${checks - failures}/${checks} checks passed.`);
if (failures > 0) {
  console.error(`${failures} check(s) failed.`);
  process.exitCode = 1;
}
