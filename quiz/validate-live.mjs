#!/usr/bin/env node
/*
 * Validator for the live coding page and its bundled scenario data.
 *
 * Run from the repository root:
 *   node quiz/validate-live.mjs
 *
 * It checks the scenario contract (every coding and debugging round, tests,
 * change request, reference, rubric, hints, diagnosis) and the downloadable ZIP
 * contents. The page's behavior, including the Java fixtures compiling and
 * running in the browser, is covered by quiz/browser-check-live.mjs.
 */
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const scenarios = require("./live-scenarios.js");
const download = require("./live-download.js");
const scoring = require("./live-scoring.js");

const here = path.dirname(fileURLToPath(import.meta.url));
const scenarioDir = path.join(here, "..", "interview-sim", "scenarios");

function expectedScenarioIds() {
  const ids = [];
  for (const file of readdirSync(scenarioDir).filter((name) => name.endsWith(".json")).sort()) {
    const parsed = JSON.parse(readFileSync(path.join(scenarioDir, file), "utf8"));
    const roundType = parsed.roundType === "debugging" || parsed.roundType === "design" ? parsed.roundType : "coding";
    if (roundType === "design") continue;
    ids.push(parsed.id);
  }
  return ids;
}

const errors = [];
const checks = [];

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
  check(`${where}: has examples`, Array.isArray(scenario.examples) && scenario.examples.length > 0);
  check(`${where}: has testSupport`, nonEmpty(scenario.testSupport));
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
  const expected = expectedScenarioIds();
  check("ships every coding and debugging scenario from interview-sim", list.length === expected.length,
    `${list.length} live vs ${expected.length} expected`);
  const liveIds = new Set(list.map((scenario) => scenario && scenario.id).filter(Boolean));
  expected.forEach((id) => {
    check(`scenario "${id}" is bundled`, liveIds.has(id));
  });
  check("ships one coding round", list.some((scenario) => scenario.roundType === "coding"));
  check("ships one debugging round", list.some((scenario) => scenario.roundType === "debugging"));
  check("ships the full difficulty spread",
    ["Beginner", "Associate", "Intermediate", "Senior", "Consultant"].every((level) => list.some((scenario) => scenario.difficulty === level)));
  check("excludes design rounds", list.every((scenario) => scenario.roundType !== "design"));
  const ids = new Set();
  list.forEach((scenario, index) => {
    checkScenario(scenario, index);
    if (scenario && nonEmpty(scenario.id)) {
      check(`scenario id "${scenario.id}" is unique`, !ids.has(scenario.id));
      ids.add(scenario.id);
    }
  });
}

function passingRun(tests) {
  return {
    compiled: true,
    results: (tests || []).map((test) => ({ name: test.name, passed: true }))
  };
}

function perfectInput(scenario, elapsed) {
  const clarifyMatched = {};
  (scenario.clarifyingQuestions || []).forEach((question) => {
    clarifyMatched[question.id] = true;
  });
  const notesKeywords = (scenario.rubric || [])
    .filter((item) => item.type === "notes")
    .flatMap((item) => item.keywords || []);
  const diagnosisKeywords = scenario.diagnosis ? scenario.diagnosis.keywords || [] : [];
  return {
    scenario,
    baseRun: passingRun(scenario.hiddenTests),
    changeRun: passingRun(scenario.changeRequest && scenario.changeRequest.hiddenTests),
    clarifyMatched,
    hintsUsed: 0,
    evidence: notesKeywords.join(" "),
    diagnosisText: diagnosisKeywords.join(" "),
    elapsed: elapsed || {}
  };
}

function overBudgetElapsed(scenario) {
  const elapsed = {};
  Object.keys(scenario.phaseTimes || {}).forEach((key) => {
    if (key !== "debrief") elapsed[key] = Number(scenario.phaseTimes[key]) * 60 * 2;
  });
  return elapsed;
}

function checkScoring() {
  const list = scenarios && Array.isArray(scenarios.scenarios) ? scenarios.scenarios : [];
  list.forEach((scenario) => {
    const fast = scoring.scoreSession(perfectInput(scenario, {}));
    check(`scoring (${scenario.id}): a fast perfect run scores 100`, fast.score === 100, String(fast.score));

    const efficiencyWeight = (scenario.rubric || [])
      .filter((item) => item.type === "efficiency")
      .reduce((sum, item) => sum + Number(item.weight || 0), 0);
    if (!efficiencyWeight) {
      check(`scoring (${scenario.id}): has no efficiency criterion`, !fast.criteria.some((item) => item.type === "efficiency"));
      return;
    }

    const slow = scoring.scoreSession(perfectInput(scenario, overBudgetElapsed(scenario)));
    const fastEfficiency = fast.criteria.find((item) => item.type === "efficiency");
    const slowEfficiency = slow.criteria.find((item) => item.type === "efficiency");
    check(`scoring (${scenario.id}): efficiency is fully earned on a timely run`,
      Boolean(fastEfficiency) && fastEfficiency.value === 1 && fastEfficiency.met === true, JSON.stringify(fastEfficiency));
    check(`scoring (${scenario.id}): efficiency is zero when over budget`,
      Boolean(slowEfficiency) && slowEfficiency.value === 0 && slowEfficiency.met === false, JSON.stringify(slowEfficiency));
    check(`scoring (${scenario.id}): over budget lowers the score by the efficiency weight`,
      fast.score - slow.score === efficiencyWeight, `${fast.score} - ${slow.score} vs ${efficiencyWeight}`);
    const otherFast = fast.criteria.filter((item) => item.type !== "efficiency");
    const otherSlow = slow.criteria.filter((item) => item.type !== "efficiency");
    check(`scoring (${scenario.id}): elapsed does not change the other sources`,
      JSON.stringify(otherFast) === JSON.stringify(otherSlow));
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

checkScenarios();
checkScoring();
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
  console.log(`OK: ${checks.length} live-scenario checks passed across ${scenarios.scenarios.length} scenarios.`);
}
