#!/usr/bin/env node
/*
 * Real-browser check for quiz/live.html, driven through chrome-devtools-axi.
 *
 * It serves quiz/ over HTTP with Range support (CheerpJ needs an HTTP origin),
 * then exercises the page end to end: the picker filters by difficulty and
 * topic, and every coding and debugging scenario runs through its starter,
 * reference base suite, change suite, debrief/rubric, and (for debugging)
 * diagnosis coverage. It also checks the console, drafts and history, the
 * download bundle, keyboard and 320 px layouts, and that no Java source appears
 * in any network URL.
 *
 * Java runs in the browser through CheerpJ, so the first run downloads several
 * MB and can take a minute on a cold machine. The check is skipped when
 * chrome-devtools-axi is not installed.
 *
 * Run from the repository root:
 *   node quiz/browser-check-live.mjs
 */
import { execFileSync, execSync, spawn } from "node:child_process";
import { existsSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const liveScenarios = require("./live-scenarios.js").scenarios;
const session = `pc-claim-live-browser-check-${process.pid}`;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

function findAxiEntry() {
  if (process.env.CHROME_DEVTOOLS_AXI_BIN) return process.env.CHROME_DEVTOOLS_AXI_BIN;
  const roots = [];
  if (process.env.npm_config_prefix) roots.push(path.join(process.env.npm_config_prefix, "node_modules"));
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
  console.log("SKIP: chrome-devtools-axi is not installed; live browser check not run.");
  process.exit(0);
}

function startServer() {
  const source = `
import http from "node:http";
import { createReadStream, statSync } from "node:fs";
import path from "node:path";
const root = ${JSON.stringify(here)};
const MIME = ${JSON.stringify(MIME)};
const server = http.createServer((req, res) => {
  let rel = decodeURIComponent((req.url || "/").split("?")[0]);
  if (rel === "/") rel = "/live.html";
  const full = path.join(root, rel);
  if (!full.startsWith(root)) { res.writeHead(403); res.end(); return; }
  let stat;
  try { stat = statSync(full); } catch (error) { res.writeHead(404); res.end("not found"); return; }
  const type = MIME[path.extname(full).toLowerCase()] || "application/octet-stream";
  const range = req.headers.range;
  if (range) {
    const match = /^bytes=(\\d*)-(\\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Number(match[2]) : stat.size - 1;
      res.writeHead(206, { "Content-Type": type, "Content-Range": "bytes " + start + "-" + end + "/" + stat.size, "Accept-Ranges": "bytes", "Content-Length": end - start + 1 });
      createReadStream(full, { start, end }).pipe(res);
      return;
    }
  }
  res.writeHead(200, { "Content-Type": type, "Content-Length": stat.size, "Accept-Ranges": "bytes" });
  createReadStream(full).pipe(res);
});
server.listen(0, "127.0.0.1", () => console.log(server.address().port));
`;
  const scriptPath = path.join(os.tmpdir(), `pc-claim-live-check-${process.pid}.mjs`);
  writeFileSync(scriptPath, source);
  const child = spawn(process.execPath, [scriptPath], { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
  return new Promise((resolve, reject) => {
    let buffer = "";
    const timer = setTimeout(() => reject(new Error("static server did not start")), 15000);
    child.stdout.on("data", (chunk) => {
      buffer += chunk.toString();
      const match = /(\d+)/.exec(buffer);
      if (match) {
        clearTimeout(timer);
        resolve({ port: Number(match[1]), child, scriptPath });
      }
    });
    child.stderr.on("data", (chunk) => {
      buffer += chunk.toString();
    });
    child.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("exit", (code) => {
      if (code !== null && code !== 0) {
        clearTimeout(timer);
        reject(new Error(`static server exited ${code}: ${buffer}`));
      }
    });
  });
}

const env = { ...process.env, CHROME_DEVTOOLS_AXI_SESSION: session };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const only = process.env.LIVE_CHECK_ONLY
  ? new Set(process.env.LIVE_CHECK_ONLY.split(",").map((entry) => entry.trim()).filter(Boolean))
  : null;
let failures = 0;
let checks = 0;

function axi(args, { allowFail = false } = {}) {
  try {
    return execFileSync(process.execPath, [axiEntry, ...args], {
      encoding: "utf8",
      env,
      timeout: 180000,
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
  if (!line) throw new Error(`eval produced no result: ${output.slice(0, 500)}`);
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
    console.log(`FAIL ${name}${detail === undefined ? "" : ` - ${detail}`}`);
  }
}

async function waitFor(expression, timeout = 8000, interval = 250) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    try {
      if (evalValue(expression)) return true;
    } catch (error) {
      /* Keep polling while the page or worker settles. */
    }
    await sleep(interval);
  }
  return false;
}

async function selectLivePage() {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const output = axi(["pages"], { allowFail: true });
    for (const line of output.split(/\r?\n/)) {
      const match = /^\s*(\d+),(.+),(true|false)\s*$/.exec(line);
      if (match && /live\.html/.test(match[2])) {
        axi(["selectpage", match[1]], { allowFail: true });
        return true;
      }
    }
    await sleep(500);
  }
  return false;
}

async function openLive(url) {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    axi(["start"], { allowFail: true });
    axi(["newpage", url], { allowFail: true });
    await sleep(1000);
    if (await selectLivePage()) return true;
    axi(["open", url], { allowFail: true });
    await sleep(1000);
    if (await selectLivePage()) return true;
  }
  return false;
}

function click(id) {
  return evalValue(`() => { const node = document.getElementById(${JSON.stringify(id)}); if (!node) return false; node.click(); return true; }`);
}

function setEditor(code) {
  return evalValue(`() => {
    const editor = document.getElementById("editor");
    editor.value = ${JSON.stringify(code)};
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    return editor.value.length;
  }`);
}

async function runAndWait(label, timeout = 300000) {
  click("runBtn");
  const started = await waitFor(`() => document.getElementById("consoleStatus").textContent.trim() !== "Running" && !document.getElementById("runBtn").disabled`, timeout, 1000);
  if (!started) {
    return {
      timedOutWaiting: true,
      status: "",
      head: "",
      pills: [],
      compileFail: "",
      details: [],
      output: "",
      runtime: "",
      spinnerHidden: true
    };
  }
  return readConsole();
}

function readConsole() {
  return evalValue(`() => {
    const text = (node) => (node ? node.textContent.replace(/\\s+/g, " ").trim() : "");
    return {
      status: text(document.getElementById("consoleStatus")),
      head: text(document.querySelector("#consoleOutput .run-head")),
      pills: [...document.querySelectorAll("#consoleOutput .result-pill")].map((pill) => ({
        kind: pill.className,
        label: text(pill)
      })),
      compileFail: text(document.querySelector("#consoleOutput .compile-fail")),
      details: [...document.querySelectorAll("#consoleOutput .test-detail")].map(text),
      output: text(document.getElementById("consoleOutput")),
      runtime: text(document.getElementById("runtimeStatus")),
      spinnerHidden: document.getElementById("runtimeSpinner").hidden
    };
  }`);
}

function readDebrief() {
    return evalValue(`() => {
    const text = (node) => (node ? node.textContent.replace(/\\s+/g, " ").trim() : "");
    return {
      hidden: document.getElementById("debrief").hidden,
      score: text(document.getElementById("scoreValue")),
      grade: text(document.getElementById("gradeValue")),
      summary: text(document.getElementById("debriefSummary")),
      rubric: [...document.querySelectorAll("#rubricRows tr")].map((row) => [...row.children].map(text)),
      tests: [...document.querySelectorAll("#debriefTests .debrief-run")].map((box) => ({
        label: text(box.querySelector("h3")),
        lines: [text(box.querySelector("p")), ...[...box.querySelectorAll("li")].map(text)].filter(Boolean)
      })),
      diagnosisHidden: document.getElementById("diagnosisResultPanel").hidden,
      diagnosis: text(document.getElementById("diagnosisCoverage")),
      reference: text(document.getElementById("referenceSolution")),
      history: [...document.querySelectorAll("#historyList .history-item")].map(text)
    };
  }`);
}

function readPhase() {
  return evalValue(`() => ({
    title: document.getElementById("scenarioTitle").textContent.trim(),
    phase: document.getElementById("phaseName").textContent.trim(),
    hidden: document.getElementById("workspace").hidden,
    file: document.getElementById("fileLabel").textContent.trim(),
    reproductionHidden: document.getElementById("reproductionBox").hidden,
    diagnosisHidden: document.getElementById("diagnosisPanel").hidden,
    changeHidden: document.getElementById("changeBox").hidden,
    editorHas: document.getElementById("editor").value.length
  })`);
}

function resourceCheck() {
  return evalValue(`() => {
    const pageEntries = performance.getEntriesByType("resource").map((entry) => entry.name);
    const workerEntries = window.__liveResources || [];
    const entries = [...new Set(pageEntries.concat(workerEntries))];
    const external = entries.filter((url) => /^https?:/i.test(url) && !/^https?:\\/\\/127\\.0\\.0\\.1/i.test(url));
    return {
      protocol: location.protocol,
      total: entries.length,
      worker: workerEntries.length,
      externalHosts: [...new Set(external.map((url) => new URL(url).host))],
      javaNames: entries.filter((url) => /\\.java|ClaimPicker|ClaimFilter|TestSupport|LatestClaimTest|OpenClaimsFilterTest/i.test(url)),
      cheerpj: entries.filter((url) => /cjrtnc\\.leaningtech\\.com/i.test(url)).length
    };
  }`);
}

function scenarioReference(id) {
  return evalValue(`() => window.LiveScenarios.scenarios.find((scenario) => scenario.id === ${JSON.stringify(id)}).referenceSolution`);
}

function scenarioStarter(id) {
  return evalValue(`() => window.LiveScenarios.scenarios.find((scenario) => scenario.id === ${JSON.stringify(id)}).starterCode`);
}

function selectScenario(id) {
  return evalValue(`() => {
    const input = document.querySelector('input[name="scenario"][value=${JSON.stringify(id)}]');
    if (!input) return false;
    input.click();
    return true;
  }`);
}

function parsePassing(status) {
  const match = /(\d+)\/(\d+) passing/.exec(status || "");
  return match ? { passed: Number(match[1]), total: Number(match[2]) } : null;
}

function fillDiagnosis(text) {
  return evalValue(`() => {
    const input = document.getElementById("diagnosisInput");
    input.value = ${JSON.stringify(text)};
    input.dispatchEvent(new Event("input", { bubbles: true }));
    return input.value.length;
  }`);
}

async function verifyScenario(meta) {
  const label = meta.id;
  check(`${label}: is selectable`, selectScenario(meta.id));
  const titled = await waitFor(`() => document.getElementById("scenarioTitle").textContent.trim() === ${JSON.stringify(meta.title)}`, 8000);
  check(`${label}: title renders`, titled === true);
  const opened = readPhase();
  check(`${label}: opens ${meta.fileName}`, opened.file === meta.fileName, opened.file);
  check(`${label}: ${meta.reproduction ? "shows" : "hides"} the reproduction note`, opened.reproductionHidden === !meta.reproduction);
  check(`${label}: ${meta.diagnosis ? "shows" : "hides"} the diagnosis card`, opened.diagnosisHidden === !meta.diagnosis);

  check(`${label}: starter loads into the editor`, setEditor(scenarioStarter(meta.id)) > 0);
  const starterRun = await runAndWait(`${label} starter`, 150000);
  check(`${label}: starter run completes`, !starterRun.timedOutWaiting);
  check(`${label}: starter compiles`, !/build failed/i.test(starterRun.status) && !starterRun.compileFail, starterRun.compileFail || starterRun.status);
  const starterPassing = parsePassing(starterRun.status);
  check(`${label}: starter does not pass every base test`,
    starterPassing !== null && starterPassing.passed < starterPassing.total, starterRun.compileFail || starterRun.status);

  check(`${label}: reference loads into the editor`, setEditor(scenarioReference(meta.id)) > 0);
  const baseRun = await runAndWait(`${label} reference base`, 150000);
  check(`${label}: reference base run completes`, !baseRun.timedOutWaiting);
  const basePassing = parsePassing(baseRun.status);
  check(`${label}: reference passes every base test`,
    basePassing !== null && basePassing.passed === basePassing.total && basePassing.total === meta.baseCount, baseRun.compileFail || baseRun.status);

  click("nextPhaseBtn");
  click("nextPhaseBtn");
  click("nextPhaseBtn");
  const changeReached = await waitFor(`() => !document.getElementById("changeBox").hidden`, 8000);
  check(`${label}: change phase is reachable`, changeReached === true);
  check(`${label}: change phase shows ${meta.changeFileName}`, readPhase().file === meta.changeFileName, readPhase().file);

  check(`${label}: reference reloads for the change phase`, setEditor(scenarioReference(meta.id)) > 0);
  const changeRun = await runAndWait(`${label} reference change`, 150000);
  check(`${label}: reference change run completes`, !changeRun.timedOutWaiting);
  const changePassing = parsePassing(changeRun.status);
  check(`${label}: reference passes every change test`,
    changePassing !== null && changePassing.passed === changePassing.total && changePassing.total === meta.changeCount, changeRun.compileFail || changeRun.status);

  if (meta.diagnosis) {
    check(`${label}: diagnosis note accepts text`, fillDiagnosis(meta.keywords.join(" ")) > 0);
  }
  click("debriefBtn");
  const debriefOpened = await waitFor(`() => !document.getElementById("debrief").hidden`, 8000);
  const debrief = readDebrief();
  check(`${label}: debrief opens`, debriefOpened === true && !debrief.hidden);
  check(`${label}: rubric renders ${meta.rubricCount} rows`, debrief.rubric.length === meta.rubricCount, String(debrief.rubric.length));
  check(`${label}: debrief scores`, /^\d+$/.test(debrief.score), debrief.score);
  if (meta.efficiencyCriterion) {
    const row = debrief.rubric.find((item) => item[0] === meta.efficiencyCriterion);
    check(`${label}: efficiency is scored on a timely run`,
      Boolean(row) && row[3] === "met" && Number(row[2]) > 0, JSON.stringify(row));
  }
  if (meta.diagnosis) {
    const coverage = /Matched (\d+) of (\d+)/.exec(debrief.diagnosis);
    check(`${label}: diagnosis keywords cover the note`,
      debrief.diagnosisHidden === false && coverage !== null
        && Number(coverage[1]) >= Math.ceil(Number(coverage[2]) * 0.6), debrief.diagnosis);
  } else {
    check(`${label}: coding debrief hides the diagnosis panel`, debrief.diagnosisHidden === true);
  }

  const bundle = evalValue(`() => {
    const scenario = window.LiveScenarios.scenarios.find((item) => item.id === ${JSON.stringify(meta.id)});
    const files = window.LiveDownload.buildFiles(scenario).map((file) => file.name);
    const bytes = window.LiveDownload.buildZip(scenario);
    return { files, length: bytes.length };
  }`);
  const bundleExpected = meta.baseTests.map((name) => `base/${name}.java`)
    .concat(meta.changeTests.map((name) => `change/${name}.java`),
      [`base/${meta.fileName}`, `change/${meta.changeFileName}`, `reference/${meta.fileName}`, "scenario.json", "README.md"]);
  check(`${label}: download bundles both suites and the reference`,
    bundleExpected.every((name) => bundle.files.includes(name)) && bundle.length > 1000,
    JSON.stringify(bundle.files));
}

async function main() {
  const server = await startServer();
  const port = server.port;
  const url = `http://127.0.0.1:${port}/live.html`;
  console.log(`Live page at ${url}`);

  try {
    if (!(await openLive(url))) {
      const pages = axi(["pages"], { allowFail: true });
      throw new Error(`live page tab did not open:\n${pages}`);
    }
    if (!(await waitFor(`() => !!document.getElementById("scenarioPicker")`, 15000))) {
      throw new Error("live page did not load");
    }

    const initial = evalValue(`() => ({
      title: document.title,
      cards: document.querySelectorAll("#scenarioPicker .scenario-card").length,
      scenarioCount: window.LiveScenarios.scenarios.length,
      difficultyOptions: [...document.getElementById("difficultyFilter").options].map((option) => option.value),
      topicOptions: [...document.getElementById("topicFilter").options].map((option) => option.value),
      privacy: document.getElementById("privacyNote").textContent.replace(/\\s+/g, " "),
      credit: document.querySelector("footer").textContent.replace(/\\s+/g, " "),
      passwordFields: document.querySelectorAll('input[type="password"]').length,
      keyFields: [...document.querySelectorAll("input, textarea")].filter((node) => /key|token|secret/i.test((node.name || "") + (node.id || "") + (node.placeholder || ""))).length,
      cdnBeforeRun: performance.getEntriesByType("resource").filter((entry) => /cjrtnc\\.leaningtech\\.com/i.test(entry.name)).length,
      serviceWorkerController: "serviceWorker" in navigator ? navigator.serviceWorker.controller : null
    })`);
    check("page title names live coding", /live coding/i.test(initial.title), initial.title);
    check("every coding and debugging exercise is offered", initial.cards === initial.scenarioCount && initial.scenarioCount >= 15, `${initial.cards} of ${initial.scenarioCount}`);
    check("privacy note says source stays in the browser", /stay in this browser/i.test(initial.privacy));
    check("privacy note discloses the CDN", /cjrtnc\.leaningtech\.com/i.test(initial.privacy));
    check("privacy note says hidden tests are visible", /hidden tests are visible/i.test(initial.privacy));
    check("privacy note says no AI is involved", /no AI at all/i.test(initial.privacy));
    check("footer credits CheerpJ", /Built with CheerpJ/.test(initial.credit));
    check("footer has the licence note", /Community licence/i.test(initial.credit) && /cheerpj\.com\/docs\/licensing/i.test(initial.credit));
    check("no password field exists", initial.passwordFields === 0, String(initial.passwordFields));
    check("no key/token/secret field exists", initial.keyFields === 0, String(initial.keyFields));
    check("CheerpJ is not requested before Run", initial.cdnBeforeRun === 0, String(initial.cdnBeforeRun));
    check("no service worker controls the page", initial.serviceWorkerController === null, String(initial.serviceWorkerController));

    check("difficulty filter offers every level",
      ["", "Beginner", "Associate", "Intermediate", "Senior", "Consultant"].every((level) => initial.difficultyOptions.includes(level)),
      JSON.stringify(initial.difficultyOptions));
    check("topic filter offers topics", initial.topicOptions.length > 2, JSON.stringify(initial.topicOptions.slice(0, 6)));

    const filterCheck = evalValue(`() => {
      const difficulty = document.getElementById("difficultyFilter");
      const topic = document.getElementById("topicFilter");
      const scenarioFor = (id) => window.LiveScenarios.scenarios.find((item) => item.id === id);
      const cards = () => [...document.querySelectorAll("#scenarioPicker .scenario-card")].map((node) => node.getAttribute("data-scenario"));
      difficulty.value = "Senior";
      difficulty.dispatchEvent(new Event("change", { bubbles: true }));
      const senior = cards();
      const seniorOk = senior.length > 0 && senior.every((id) => scenarioFor(id).difficulty === "Senior");
      difficulty.value = "";
      difficulty.dispatchEvent(new Event("change", { bubbles: true }));
      const reset = cards().length;
      const topicValue = topic.options.length > 1 ? topic.options[1].value : "";
      topic.value = topicValue;
      topic.dispatchEvent(new Event("change", { bubbles: true }));
      const topicIds = cards();
      const topicOk = topicIds.length > 0 && topicIds.every((id) => (scenarioFor(id).topics || []).includes(topicValue));
      topic.value = "";
      topic.dispatchEvent(new Event("change", { bubbles: true }));
      return { senior, seniorOk, reset, topicValue, topicOk, topicIds, restored: cards().length };
    }`);
    check("difficulty filter narrows to the chosen level", filterCheck.seniorOk, JSON.stringify(filterCheck.senior));
    check("clearing the difficulty filter restores every exercise", filterCheck.reset === initial.scenarioCount && filterCheck.restored === initial.scenarioCount, `${filterCheck.reset}, ${filterCheck.restored}`);
    check("topic filter narrows to the chosen topic", filterCheck.topicOk && filterCheck.topicValue !== "", JSON.stringify({ topic: filterCheck.topicValue, ids: filterCheck.topicIds }));

    // Coding round: starter fails.
    if (!only) {
    check("coding scenario selectable", selectScenario("beginner-claim-newest"));
    await waitFor(`() => !document.getElementById("workspace").hidden`);
    const codingPhase = readPhase();
    check("coding round starts on the brief", codingPhase.phase === "Brief & Clarify", codingPhase.phase);
    check("coding file is ClaimPicker.java", codingPhase.file === "ClaimPicker.java", codingPhase.file);

    const starterRun = await runAndWait("coding starter");
    check("starter run completes", !starterRun.timedOutWaiting);
    check("starter console shows failures", starterRun.pills.some((pill) => pill.label === "FAIL"), JSON.stringify(starterRun.pills));
    check("starter console reports a partial pass", /2\/4 passing/.test(starterRun.status), starterRun.status);
    check("starter runtime notice turned on", /Java runtime ready/i.test(starterRun.runtime), starterRun.runtime);
    check("spinner stops after the run", starterRun.spinnerHidden === true, String(starterRun.spinnerHidden));

    const workerResourcesReady = await waitFor(`() => (window.__liveResources || []).length > 0`, 5000);
    check("worker reports its runtime requests", workerResourcesReady === true);
    const starterNetwork = resourceCheck();
    check("page runs over HTTP", starterNetwork.protocol === "http:", starterNetwork.protocol);
    check("worker made runtime requests", starterNetwork.worker > 0, String(starterNetwork.worker));
    check("only the CheerpJ CDN is external", starterNetwork.externalHosts.every((host) => host === "cjrtnc.leaningtech.com"), JSON.stringify(starterNetwork.externalHosts));
    check("JVM requests reached the CDN", starterNetwork.cheerpj > 0, String(starterNetwork.cheerpj));
    check("no Java source file name appears in a request URL", starterNetwork.javaNames.length === 0, JSON.stringify(starterNetwork.javaNames));
    const networkList = axi(["network", "--type", "all", "--limit", "600"], { allowFail: true });
    check("network log carries no .java path", !/\\.java\b/.test(networkList));
    check("network log carries no source class name", !/(ClaimPicker|ClaimFilter|TestSupport|LatestClaimTest)/.test(networkList));

    // Coding round: reference passes.
    const codingReference = scenarioReference("beginner-claim-newest");
    check("reference solution loaded", setEditor(codingReference) > 0);
    const referenceRun = await runAndWait("coding reference");
    check("reference run completes", !referenceRun.timedOutWaiting);
    check("reference passes every base test", /4\/4 passing/.test(referenceRun.status), referenceRun.status);
    check("reference console has no failure", !referenceRun.pills.some((pill) => pill.label === "FAIL"), JSON.stringify(referenceRun.pills));
    check("reference output captures Java stdout", referenceRun.output.includes("PASS:"), referenceRun.output.slice(0, 200));

    // Clarify and hint.
    evalValue(`() => {
      const input = document.getElementById("clarifyInput");
      input.value = "What should the method return for an empty list?";
      document.getElementById("clarifyForm").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
      return true;
    }`);
    await sleep(300);
    const clarify = evalValue(`() => ({
      counter: document.getElementById("clarifyCounter").textContent.trim(),
      log: document.getElementById("clarifyLog").textContent.replace(/\\s+/g, " ").trim()
    })`);
    check("clarifying question gets a scripted answer", /1\/3 scripted topics matched/.test(clarify.counter), clarify.counter);
    check("scripted answer mentions null", /null/i.test(clarify.log), clarify.log.slice(0, 160));
    click("hintBtn");
    await sleep(200);
    check("hint renders", evalValue(`() => document.querySelectorAll("#hintLog .hint-item").length`) === 1);

    // Advance to change, run the reference against the change tests.
    click("nextPhaseBtn");
    click("nextPhaseBtn");
    click("nextPhaseBtn");
    await sleep(300);
    const changePhase = readPhase();
    check("change phase reached", changePhase.phase === "Change Request", changePhase.phase);
    setEditor(codingReference);
    const changeRun = await runAndWait("coding change");
    check("change suite completes", !changeRun.timedOutWaiting);
    check("change reference passes every test", /3\/3 passing/.test(changeRun.status), changeRun.status);
    check("change suite has three PASS pills", changeRun.pills.filter((pill) => pill.label === "PASS").length === 3, JSON.stringify(changeRun.pills));

    // Keyboard run.
    evalValue(`() => {
      const editor = document.getElementById("editor");
      editor.focus();
      editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true, cancelable: true }));
      return true;
    }`);
    const keyboardRun = await waitFor(`() => document.getElementById("consoleStatus").textContent.includes("3/3 passing")`, 120000, 1000);
    check("Ctrl+Enter runs the tests", keyboardRun === true);

    // Debrief and scoring.
    click("debriefBtn");
    await waitFor(`() => !document.getElementById("debrief").hidden`, 8000);
    const codingDebrief = readDebrief();
    check("coding debrief opens", !codingDebrief.hidden);
    check("coding score is 84", codingDebrief.score === "84", codingDebrief.score);
    check("coding grade band is correct", codingDebrief.grade === "Solid, with gaps", codingDebrief.grade);
    check("rubric has four rows", codingDebrief.rubric.length === 4, String(codingDebrief.rubric.length));
    check("base tests show 4/4", codingDebrief.tests.some((item) => /Base tests/.test(item.label) && item.lines.some((line) => /4\/4 passing/.test(line))), JSON.stringify(codingDebrief.tests));
    check("change tests show 3/3", codingDebrief.tests.some((item) => /Change-request tests/.test(item.label) && item.lines.some((line) => /3\/3 passing/.test(line))));
    check("reference solution is shown", codingDebrief.reference.includes("ClaimPicker"), codingDebrief.reference.slice(0, 120));
    check("history records the run", codingDebrief.history.length === 1 && /84\/100/.test(codingDebrief.history[0]), JSON.stringify(codingDebrief.history));
    check("coding debrief hides the diagnosis panel", codingDebrief.diagnosisHidden === true);

    const storage = evalValue(`() => ({
      keys: Object.keys(localStorage).filter((key) => key.startsWith("pc-claim-live.")),
      other: Object.keys(localStorage).filter((key) => !key.startsWith("pc-claim-live."))
    })`);
    check("drafts and history use the pc-claim-live namespace", storage.keys.length >= 2, JSON.stringify(storage.keys));
    check("no unprefixed keys are written", storage.other.length === 0, JSON.stringify(storage.other));

    const download = evalValue(`() => {
      const scenario = window.LiveScenarios.scenarios.find((item) => item.id === "beginner-claim-newest");
      const files = window.LiveDownload.buildFiles(scenario).map((file) => file.name);
      const bytes = window.LiveDownload.buildZip(scenario);
      return { files, length: bytes.length, signature: [bytes[0], bytes[1], bytes[2], bytes[3]] };
    }`);
    const downloadExpected = ["README.md", "base/ClaimPicker.java", "base/TestSupport.java", "change/DateTieByIdTest.java", "reference/ClaimPicker.java", "scenario.json"];
    check("download includes the README, both suites, and the reference", downloadExpected.every((name) => download.files.includes(name)), JSON.stringify(download.files));
    check("download builds a ZIP", download.length > 1000 && download.signature.join(",") === "80,75,3,4", JSON.stringify(download));

    // Debugging round.
    check("debugging scenario selectable", selectScenario("beginner-claim-filter-bug"));
    await waitFor(`() => document.getElementById("scenarioTitle").textContent.includes("status filter")`);
    const debuggingPhase = readPhase();
    check("debugging round shows the reproduction", debuggingPhase.reproductionHidden === false);
    check("debugging round shows the diagnosis card", debuggingPhase.diagnosisHidden === false);
    check("debugging file is ClaimFilter.java", debuggingPhase.file === "ClaimFilter.java", debuggingPhase.file);

    const debuggingReference = scenarioReference("beginner-claim-filter-bug");
    setEditor(debuggingReference);
    const debugBase = await runAndWait("debug reference");
    check("debugging reference passes every base test", /4\/4 passing/.test(debugBase.status), debugBase.status);

    click("nextPhaseBtn");
    click("nextPhaseBtn");
    click("nextPhaseBtn");
    await sleep(300);
    setEditor(debuggingReference);
    const debugChange = await runAndWait("debug change");
    check("debugging change suite passes", /3\/3 passing/.test(debugChange.status), debugChange.status);

    const diagnosisText = "The condition is inverted: the negated equals comparison keeps every non-open claim and drops open ones. Remove the negation and compare status equals OPEN.";
    evalValue(`() => {
      const input = document.getElementById("diagnosisInput");
      input.value = ${JSON.stringify(diagnosisText)};
      input.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    }`);
    click("debriefBtn");
    await waitFor(`() => !document.getElementById("debrief").hidden`);
    const debugDebrief = readDebrief();
    check("debugging debrief opens", !debugDebrief.hidden);
    check("debugging debrief shows diagnosis coverage", debugDebrief.diagnosisHidden === false && /Matched [6-8] of 8/.test(debugDebrief.diagnosis), debugDebrief.diagnosis);
    check("debugging grade is a passing band", debugDebrief.grade === "Solid, with gaps" || debugDebrief.grade === "Strong hire signal", debugDebrief.grade);
    check("debugging history has two runs", debugDebrief.history.length === 2, String(debugDebrief.history.length));

    // Keyboard phase navigation works from a non-editor control.
    evalValue(`() => { document.body.focus(); document.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", altKey: true, bubbles: true, cancelable: true })); return true; }`);
    await sleep(200);
    check("Alt+Left returns from the debrief phase", readPhase().phase !== "Debrief", readPhase().phase);

    // Mobile layout.
    axi(["emulate", "--viewport", "320x640x1,mobile,touch"]);
    await sleep(500);
    const mobile = evalValue(`() => {
      const editor = document.getElementById("editor");
      const run = document.getElementById("runBtn");
      return {
        inner: window.innerWidth,
        doc: document.documentElement.scrollWidth,
        body: document.body.scrollWidth,
        editorHeight: editor.getBoundingClientRect().height,
        editorWidth: editor.getBoundingClientRect().width,
        runHeight: run.getBoundingClientRect().height
      };
    }`);
    check("320 px viewport has no horizontal scroll", mobile.inner <= 320 && mobile.doc <= mobile.inner + 1 && mobile.body <= mobile.inner + 1, JSON.stringify(mobile));
    check("mobile editor is usable", mobile.editorHeight >= 240 && mobile.editorWidth <= mobile.inner, JSON.stringify(mobile));
    check("mobile controls meet the 44 px target", mobile.runHeight >= 44, String(mobile.runHeight));
    axi(["emulate", "--viewport", "1280x800x1"]);
    await sleep(300);

    // Dark and light schemes.
    axi(["emulate", "--color-scheme", "dark"]);
    await sleep(300);
    const dark = evalValue(`() => ({ matches: matchMedia("(prefers-color-scheme: dark)").matches, background: getComputedStyle(document.body).backgroundColor })`);
    check("dark scheme is honoured", dark.matches && dark.background === "rgb(17, 24, 32)", JSON.stringify(dark));
    axi(["emulate", "--color-scheme", "light"]);
    await sleep(300);
    const light = evalValue(`() => ({ matches: matchMedia("(prefers-color-scheme: dark)").matches, background: getComputedStyle(document.body).backgroundColor })`);
    check("light scheme is honoured", !light.matches && light.background === "rgb(244, 247, 250)", JSON.stringify(light));
    }

    // Every coding and debugging scenario, end to end. Each exercise gets a fresh
    // worker on the browser-cached CheerpJ runtime so WebAssembly memory is released.
    const scenarioMeta = liveScenarios.map((scenario) => ({
      id: scenario.id,
      title: String(scenario.title).trim(),
      roundType: scenario.roundType,
      difficulty: scenario.difficulty,
      fileName: scenario.fileName,
      changeFileName: scenario.changeRequest ? scenario.changeRequest.fileName : scenario.fileName,
      baseCount: scenario.hiddenTests.length,
      changeCount: scenario.changeRequest ? scenario.changeRequest.hiddenTests.length : 0,
      rubricCount: scenario.rubric.length,
      efficiencyCriterion: (scenario.rubric.find((item) => item.type === "efficiency") || {}).criterion || "",
      reproduction: Boolean(scenario.reproductionNote),
      diagnosis: Boolean(scenario.diagnosis),
      keywords: scenario.diagnosis ? scenario.diagnosis.keywords : [],
      baseTests: scenario.hiddenTests.map((test) => test.className),
      changeTests: scenario.changeRequest ? scenario.changeRequest.hiddenTests.map((test) => test.className) : []
    }));
    const toCheck = only ? scenarioMeta.filter((meta) => only.has(meta.id)) : scenarioMeta;
    check("browser check covers every coding and debugging scenario",
      scenarioMeta.length >= 15 && scenarioMeta.every((meta) => meta.roundType === "coding" || meta.roundType === "debugging"),
      String(scenarioMeta.length));
    check("browser check iterates the full set", only ? toCheck.length === only.size : toCheck.length === scenarioMeta.length, String(toCheck.length));
    evalValue(`() => {
      const difficulty = document.getElementById("difficultyFilter");
      const topic = document.getElementById("topicFilter");
      difficulty.value = "";
      topic.value = "";
      difficulty.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }`);
    for (const meta of toCheck) {
      try {
        await verifyScenario(meta);
      } catch (error) {
        check(`${meta.id}: verification threw`, false, error && error.message ? error.message : String(error));
      }
    }

    const finalNetwork = resourceCheck();
    check("final network still has no Java source URL", finalNetwork.javaNames.length === 0, JSON.stringify(finalNetwork.javaNames));
    check("final external hosts stay on the CheerpJ CDN", finalNetwork.externalHosts.every((host) => host === "cjrtnc.leaningtech.com"), JSON.stringify(finalNetwork.externalHosts));
  } finally {
    try {
      execFileSync(process.execPath, [axiEntry, "stop"], { env, stdio: "ignore", timeout: 30000, windowsHide: true });
    } catch (error) {
      /* The check is over; a lingering bridge is harmless. */
    }
    try { server.child.kill(); } catch (error) { /* stopped */ }
    try { unlinkSync(server.scriptPath); } catch (error) { /* gone */ }
  }
}

try {
  await main();
} catch (error) {
  failures += 1;
  console.error(`FAIL live browser check crashed - ${error && error.message ? error.message : error}`);
}

console.log(`\n${checks - failures}/${checks} checks passed.`);
if (failures > 0) {
  console.error(`${failures} check(s) failed.`);
  process.exitCode = 1;
}
