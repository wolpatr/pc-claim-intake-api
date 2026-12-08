#!/usr/bin/env node
/*
 * Validator for the live coding page and its bundled scenario data.
 *
 * Run from the repository root:
 *   node quiz/validate-live.mjs
 *
 * It checks the scenario contract (two end-to-end rounds, tests, change
 * request, reference, rubric, hints, diagnosis), the page structure and local
 * script wiring, privacy/licence wording, the absence of an API-key field, the
 * worker's CheerpJ/javac/exit-code contract, and the downloadable ZIP contents.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const scenarios = require("./live-scenarios.js");
const download = require("./live-download.js");

const errors = [];
const checks = [];
const read = (name) => readFileSync(path.join(here, name), "utf8");

function fail(message) {
  errors.push(message);
}

function check(name, condition, detail) {
  checks.push(name);
  if (!condition) fail(`${name}${detail === undefined ? "" : ` - ${detail}`}`);
}

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function checkJavaClass(code, className, where) {
  check(`${where}: declares class ${className}`, new RegExp(`\\bclass\\s+${className}\\b`).test(code));
  check(`${where}: has a static main`, /public\s+static\s+void\s+main\s*\(/.test(code));
}

function checkScenario(scenario, index) {
  const where = `scenario[${index}]${scenario && scenario.id ? ` (${scenario.id})` : ""}`;
  check(`${where}: is an object`, scenario && typeof scenario === "object");
  if (!scenario || typeof scenario !== "object") return;
  check(`${where}: has a non-empty id`, nonEmpty(scenario.id));
  check(`${where}: has a title`, nonEmpty(scenario.title));
  check(`${where}: has a tagline`, nonEmpty(scenario.tagline));
  check(`${where}: has a difficulty`, nonEmpty(scenario.difficulty));
  check(`${where}: roundType is coding or debugging`, scenario.roundType === "coding" || scenario.roundType === "debugging", scenario.roundType);
  check(`${where}: has a non-empty topics list`, Array.isArray(scenario.topics) && scenario.topics.length > 0);
  check(`${where}: has phaseTimes`, scenario.phaseTimes && typeof scenario.phaseTimes === "object");
  ["brief", "implement", "test", "change", "debrief"].forEach((key) => {
    check(`${where}: phaseTimes.${key} is a positive number`, Number(scenario.phaseTimes && scenario.phaseTimes[key]) > 0);
  });
  check(`${where}: has an intro`, nonEmpty(scenario.intro));
  check(`${where}: has a problem statement`, nonEmpty(scenario.problemStatement));
  check(`${where}: fileName ends with .java`, nonEmpty(scenario.fileName) && scenario.fileName.endsWith(".java"), scenario.fileName);
  check(`${where}: starterCode is non-empty`, nonEmpty(scenario.starterCode));
  check(`${where}: starterCode contains its file's class`, new RegExp(`\\bclass\\s+${String(scenario.fileName).replace(/\.java$/, "")}\\b`).test(scenario.starterCode || ""));
  check(`${where}: has examples`, Array.isArray(scenario.examples) && scenario.examples.length > 0);
  check(`${where}: has testSupport`, nonEmpty(scenario.testSupport));
  check(`${where}: testSupport declares TestSupport`, /\bclass\s+TestSupport\b/.test(scenario.testSupport || ""));
  check(`${where}: has hints`, Array.isArray(scenario.hints) && scenario.hints.length > 0);
  check(`${where}: hints are non-empty strings`, (scenario.hints || []).every(nonEmpty));
  check(`${where}: has a referenceSolution`, nonEmpty(scenario.referenceSolution));
  check(`${where}: has clarifyingQuestions`, Array.isArray(scenario.clarifyingQuestions) && scenario.clarifyingQuestions.length > 0);
  check(`${where}: has a clarifyingFallback`, nonEmpty(scenario.clarifyingFallback));
  check(`${where}: has phasePrompts`, scenario.phasePrompts && typeof scenario.phasePrompts === "object");
  check(`${where}: has a non-empty rubric`, Array.isArray(scenario.rubric) && scenario.rubric.length > 0);
  const weight = (scenario.rubric || []).reduce((sum, item) => sum + Number(item.weight || 0), 0);
  check(`${where}: rubric weights total 100`, weight === 100, String(weight));
  check(`${where}: every rubric row has a type, weight, criterion, and strong answer`,
    (scenario.rubric || []).every((item) => nonEmpty(item.type) && Number(item.weight) > 0 && nonEmpty(item.criterion) && nonEmpty(item.strongAnswer)));

  check(`${where}: has hiddenTests`, Array.isArray(scenario.hiddenTests) && scenario.hiddenTests.length > 0);
  const classNames = new Set();
  (scenario.hiddenTests || []).forEach((test, testIndex) => {
    const testWhere = `${where} hiddenTests[${testIndex}]`;
    check(`${testWhere}: has a name`, nonEmpty(test.name));
    check(`${testWhere}: has a className`, nonEmpty(test.className));
    check(`${testWhere}: className is unique`, !classNames.has(test.className), test.className);
    classNames.add(test.className);
    check(`${testWhere}: has code`, nonEmpty(test.code));
    if (nonEmpty(test.className) && nonEmpty(test.code)) checkJavaClass(test.code, test.className, testWhere);
  });

  check(`${where}: has a changeRequest`, scenario.changeRequest && typeof scenario.changeRequest === "object");
  if (scenario.changeRequest) {
    check(`${where}: change has a prompt`, nonEmpty(scenario.changeRequest.prompt));
    check(`${where}: change has a statement`, nonEmpty(scenario.changeRequest.statement));
    check(`${where}: change has a starterCode`, nonEmpty(scenario.changeRequest.starterCode));
    check(`${where}: change has a fileName`, nonEmpty(scenario.changeRequest.fileName) && scenario.changeRequest.fileName.endsWith(".java"));
    check(`${where}: change has hiddenTests`, Array.isArray(scenario.changeRequest.hiddenTests) && scenario.changeRequest.hiddenTests.length > 0);
    const changeNames = new Set();
    (scenario.changeRequest.hiddenTests || []).forEach((test, testIndex) => {
      const testWhere = `${where} changeRequest.hiddenTests[${testIndex}]`;
      check(`${testWhere}: has a name`, nonEmpty(test.name));
      check(`${testWhere}: has a className`, nonEmpty(test.className));
      check(`${testWhere}: className is unique`, !changeNames.has(test.className), test.className);
      changeNames.add(test.className);
      check(`${testWhere}: has code`, nonEmpty(test.code));
      if (nonEmpty(test.className) && nonEmpty(test.code)) checkJavaClass(test.code, test.className, testWhere);
    });
  }

  if (scenario.roundType === "debugging") {
    check(`${where}: debugging has a reproductionNote`, nonEmpty(scenario.reproductionNote));
    check(`${where}: debugging has a diagnosis prompt`, scenario.diagnosis && nonEmpty(scenario.diagnosis.prompt));
    check(`${where}: debugging has diagnosis keywords`, scenario.diagnosis && Array.isArray(scenario.diagnosis.keywords) && scenario.diagnosis.keywords.length > 0);
    check(`${where}: debugging has a diagnosis strong answer`, scenario.diagnosis && nonEmpty(scenario.diagnosis.strongAnswer));
    check(`${where}: diagnosis rubric exists`, (scenario.rubric || []).some((item) => item.type === "diagnosis"));
  }
}

function checkScenarios() {
  check("live-scenarios exports an object", scenarios && typeof scenarios === "object");
  const list = scenarios && Array.isArray(scenarios.scenarios) ? scenarios.scenarios : [];
  check("ships at least two scenarios", list.length >= 2, String(list.length));
  check("ships one coding round", list.some((scenario) => scenario.roundType === "coding"));
  check("ships one debugging round", list.some((scenario) => scenario.roundType === "debugging"));
  const ids = new Set();
  list.forEach((scenario, index) => {
    checkScenario(scenario, index);
    if (scenario && nonEmpty(scenario.id)) {
      check(`scenario id "${scenario.id}" is unique`, !ids.has(scenario.id));
      ids.add(scenario.id);
    }
  });
}

function checkZipEntryNames(scenario) {
  const files = download.buildFiles(scenario);
  const names = files.map((file) => file.name);
  const where = `download (${scenario.id})`;
  check(`${where}: has README.md`, names.includes("README.md"));
  check(`${where}: has scenario.json`, names.includes("scenario.json"));
  check(`${where}: has the base starter`, names.includes(`base/${scenario.fileName}`));
  check(`${where}: has base TestSupport`, names.includes("base/TestSupport.java"));
  check(`${where}: has the change starter`, names.includes(`change/${scenario.changeRequest.fileName}`));
  check(`${where}: has change TestSupport`, names.includes("change/TestSupport.java"));
  check(`${where}: has the reference solution`, names.includes(`reference/${scenario.fileName}`));
  scenario.hiddenTests.forEach((test) => {
    check(`${where}: has base test ${test.className}`, names.includes(`base/${test.className}.java`));
  });
  scenario.changeRequest.hiddenTests.forEach((test) => {
    check(`${where}: has change test ${test.className}`, names.includes(`change/${test.className}.java`));
  });
  const readme = files.find((file) => file.name === "README.md");
  check(`${where}: README has javac --release 17`, Boolean(readme) && readme.content.includes("javac --release 17"));
  check(`${where}: README has a java command`, Boolean(readme) && /java -cp out/.test(readme.content));
  check(`${where}: README points at the local simulator`, Boolean(readme) && readme.content.includes("interview-sim/server.mjs"));
  return names;
}

function checkZip(scenario) {
  const expected = checkZipEntryNames(scenario);
  const bytes = download.buildZip(scenario, new Date("2026-12-08T00:00:00Z"));
  const where = `ZIP (${scenario.id})`;
  check(`${where}: is a Uint8Array`, bytes instanceof Uint8Array);
  if (!(bytes instanceof Uint8Array) || bytes.length < 22) return;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  check(`${where}: starts with a local file header`, view.getUint32(0, true) === 0x04034b50);

  let eocd = -1;
  for (let index = bytes.length - 22; index >= 0; index -= 1) {
    if (view.getUint32(index, true) === 0x06054b50) {
      eocd = index;
      break;
    }
  }
  check(`${where}: has an end-of-central-directory record`, eocd >= 0);
  if (eocd < 0) return;
  const count = view.getUint16(eocd + 10, true);
  const centralSize = view.getUint32(eocd + 12, true);
  const centralOffset = view.getUint32(eocd + 16, true);
  check(`${where}: declares every file`, count === expected.length, `${count} vs ${expected.length}`);
  check(`${where}: central directory lies inside the archive`, centralOffset + centralSize <= bytes.length);

  const names = [];
  let cursor = centralOffset;
  const decoder = new TextDecoder();
  for (let index = 0; index < count; index += 1) {
    if (view.getUint32(cursor, true) !== 0x02014b50) {
      fail(`${where}: central header ${index} has the wrong signature`);
      break;
    }
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    names.push(decoder.decode(bytes.slice(cursor + 46, cursor + 46 + nameLength)));
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  check(`${where}: entry names match the bundle`, expected.every((name) => names.includes(name)));
}

function checkStructure() {
  const html = read("live.html");
  const js = read("live.js");
  const css = read("live.css");
  const worker = read("live-worker.js");
  const index = read("index.html");

  [
    "announcement", "privacyNote", "scenarioPicker", "workspace", "editor", "runBtn",
    "consoleOutput", "debrief", "downloadBtn", "downloadPickerBtn", "runtimeNotice",
    "runtimeSpinner", "clarifyForm", "diagnosisInput", "referenceSolution", "historyList"
  ].forEach((id) => {
    check(`live.html has #${id}`, html.includes(`id="${id}"`));
  });

  check("live.html loads styles.css", /href="styles\.css"/.test(html));
  check("live.html loads live.css", /href="live\.css"/.test(html));
  check("live.html loads live-scenarios.js", /src="live-scenarios\.js"/.test(html));
  check("live.html loads live-download.js", /src="live-download\.js"/.test(html));
  check("live.html loads live.js", /src="live\.js"/.test(html));
  check("live.html makes no third-party script request", !/<script[^>]+src="https?:/i.test(html));
  const fields = Array.from(html.matchAll(/<(?:input|textarea)\b[^>]*>/gi), (match) => match[0]);
  check("live.html has no API-key field", !fields.some((field) => /type="password"|(?:name|id|placeholder)="[^"]*(?:key|secret|token)/i.test(field)));
  check("live.html says there is no key field", /no API-key field/i.test(html));
  check("live.html credits CheerpJ", html.includes("Built with CheerpJ"));
  check("live.html links the CheerpJ licence", html.includes("cheerpj.com/docs/licensing"));
  check("live.html states source stays in the browser", /stay in this browser/i.test(html));
  check("live.html discloses the CDN request", html.includes("cjrtnc.leaningtech.com"));
  check("live.html says hidden tests are visible", /hidden tests are visible/i.test(html));
  check("live.html says AI stays off", /AI stays off/i.test(html));
  check("live.html links back to the quiz", /href="index\.html"/.test(html));
  check("live.html links the timed exam", /href="exam\.html"/.test(html));
  check("live.css defines the editor layout", /#editor\s*\{/.test(css));
  check("live.css has a mobile layout", /@media \(max-width: 520px\)/.test(css));
  check("live.css supports dark mode through tokens", /var\(--surface\)/.test(css));

  check("live.js uses namespaced storage", js.includes('pc-claim-live.'));
  check("live.js persists drafts and history", js.includes("localStorage") && js.includes("history"));
  check("live.js has no service worker", !/serviceWorker/.test(js));
  check("live.js makes no network fetch for source", !/\bfetch\s*\(/.test(js) && !/XMLHttpRequest/.test(js));
  check("live.js loads no CDN itself", !js.includes("cjrtnc.leaningtech.com"));
  check("live.js creates the worker", js.includes('new Worker("live-worker.js")'));
  check("live.js enforces timeouts", js.includes("RUN_TIMEOUT_MS") && js.includes("terminate()"));
  check("live.js scores hints and time", js.includes("HINT_SCORES") && js.includes("efficiencyRatio"));
  check("live.js scores diagnosis keywords", js.includes("keywordCoverage") && js.includes("diagnosis"));

  check("worker loads CheerpJ 5.0 from the CDN", worker.includes("https://cjrtnc.leaningtech.com/5.0/loader.js"));
  check("worker initializes Java 17", /cheerpjInit\(\{\s*version:\s*17/.test(worker));
  check("worker compiles with javac", worker.includes("com.sun.tools.javac.Main"));
  check("worker uses --release 17", worker.includes('"--release"') && worker.includes('"17"'));
  check("worker generates a runner per test", worker.includes("Runner_") && worker.includes("runnerSource"));
  check("worker catches Throwable", /catch\s*\(\s*Throwable/.test(worker));
  check("worker exits 1 on failure", worker.includes("System.exit(1)"));
  check("worker writes TestSupport", worker.includes("TestSupport.java"));
  check("worker captures Java output", worker.includes("console") && worker.includes("captured"));

  check("quiz/index.html links the live page", /href="live\.html"/.test(index));
  check("quiz/index.html names the live page", /Live coding/i.test(index));
}

checkScenarios();
checkStructure();
if (scenarios && Array.isArray(scenarios.scenarios)) {
  scenarios.scenarios.forEach((scenario) => {
    checkZip(scenario);
  });
}

if (errors.length) {
  console.error(`Live page validation failed with ${errors.length} problem(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exitCode = 1;
} else {
  console.log(`OK: ${checks.length} live-page checks passed across ${scenarios.scenarios.length} scenarios.`);
}
