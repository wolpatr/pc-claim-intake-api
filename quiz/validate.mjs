#!/usr/bin/env node
import { createRequire } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const data = require("./questions.js");
const here = path.dirname(fileURLToPath(import.meta.url));

const errors = [];

function fail(message) {
  errors.push(message);
}

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function checkQuestion(question, index, topicIds, seenIds) {
  const where = `question[${index}]${question && question.id ? ` (${question.id})` : ""}`;

  if (!question || typeof question !== "object") {
    fail(`${where}: must be an object`);
    return;
  }

  if (!isNonEmptyString(question.id)) {
    fail(`${where}: id must be a non-empty string`);
  } else if (seenIds.has(question.id)) {
    fail(`${where}: duplicate id "${question.id}"`);
  } else {
    seenIds.add(question.id);
  }

  if (!isNonEmptyString(question.topic)) {
    fail(`${where}: topic must be a non-empty string`);
  } else if (!topicIds.has(question.topic)) {
    fail(`${where}: unknown topic "${question.topic}"`);
  }

  if (!isNonEmptyString(question.prompt)) {
    fail(`${where}: prompt must be a non-empty string`);
  }

  if (!isNonEmptyString(question.explanation)) {
    fail(`${where}: explanation must be a non-empty string`);
  }

  if (question.type === "multiple-choice") {
    if (!Array.isArray(question.options) || question.options.length !== 4) {
      fail(`${where}: multiple-choice questions need exactly four options`);
    } else if (!question.options.every(isNonEmptyString)) {
      fail(`${where}: every option must be a non-empty string`);
    }
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer > 3) {
      fail(`${where}: answer must be an integer index from 0 to 3`);
    }
  } else if (question.type === "true-false") {
    const options = Array.isArray(question.options) ? question.options : [];
    const validOptions =
      options.length === 2 && options[0] === "True" && options[1] === "False";
    if (!validOptions) {
      fail(`${where}: true-false questions need options exactly ["True", "False"]`);
    }
    if (question.answer !== 0 && question.answer !== 1) {
      fail(`${where}: answer must be 0 (True) or 1 (False)`);
    }
  } else {
    fail(`${where}: type must be "multiple-choice" or "true-false"`);
  }
}

if (!data || typeof data !== "object") {
  fail("questions.js must export an object with topics and questions");
} else {
  const { topics, questions } = data;

  if (!Array.isArray(topics) || topics.length === 0) {
    fail("topics must be a non-empty array");
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    fail("questions must be a non-empty array");
  }

  if (!errors.length) {
    const topicIds = new Set();
    for (const topic of topics) {
      if (!topic || !isNonEmptyString(topic.id)) {
        fail("every topic needs a non-empty id");
        continue;
      }
      if (topicIds.has(topic.id)) {
        fail(`duplicate topic id "${topic.id}"`);
      }
      topicIds.add(topic.id);
      if (!isNonEmptyString(topic.name)) {
        fail(`topic "${topic.id}": name must be a non-empty string`);
      }
    }

    const seenIds = new Set();
    questions.forEach((question, index) => {
      checkQuestion(question, index, topicIds, seenIds);
    });

    const counts = new Map();
    const typesByTopic = new Map();
    for (const question of questions) {
      if (!question || !isNonEmptyString(question.topic)) continue;
      counts.set(question.topic, (counts.get(question.topic) || 0) + 1);
      if (!typesByTopic.has(question.topic)) typesByTopic.set(question.topic, new Set());
      typesByTopic.get(question.topic).add(question.type);
    }

    for (const topic of topics) {
      if (!topic || !isNonEmptyString(topic.id)) continue;
      const count = counts.get(topic.id) || 0;
      if (count < 10) {
        fail(`topic "${topic.id}": needs at least 10 questions, found ${count}`);
      }
      const types = typesByTopic.get(topic.id) || new Set();
      if (!types.has("multiple-choice")) {
        fail(`topic "${topic.id}": needs at least one multiple-choice question`);
      }
      if (!types.has("true-false")) {
        fail(`topic "${topic.id}": needs at least one true-false question`);
      }
    }

    if (!errors.length) {
      console.log(`OK: ${questions.length} questions across ${topics.length} topics.`);
      for (const topic of topics) {
        console.log(`  ${topic.id}: ${counts.get(topic.id)} questions`);
      }
    }
  }
}

function readQuizFile(name) {
  const file = path.join(here, name);
  if (!existsSync(file)) {
    fail(`${name} is missing`);
    return null;
  }
  return readFileSync(file, "utf8");
}

function requireIncludes(fileName, text, needles) {
  for (const needle of needles) {
    if (!text.includes(needle)) {
      fail(`${fileName} must include ${JSON.stringify(needle)}`);
    }
  }
}

function forbidIncludes(fileName, text, needles) {
  for (const needle of needles) {
    if (text.includes(needle)) {
      fail(`${fileName} must not include ${JSON.stringify(needle)}`);
    }
  }
}

function checkExam() {
  const html = readQuizFile("exam.html");
  const css = readQuizFile("exam.css");
  const js = readQuizFile("exam.js");
  const indexHtml = readQuizFile("index.html");
  const sharedStyles = readQuizFile("styles.css");

  if (html) {
    requireIncludes("exam.html", html, [
      'href="styles.css"',
      'href="exam.css"',
      'src="questions.js"',
      'src="exam.js"',
      'href="index.html"',
      'name="examMinutes"',
      'id="startExamBtn"',
      'id="examTimerValue"',
      'id="examPrevBtn"',
      'id="examPauseBtn"',
      'id="examNextBtn"',
      'id="examSubmitBtn"',
      'id="examReportBody"',
      'id="examRetakeMissedBtn"',
      'id="examResultAnnouncement"',
      'aria-live="polite"'
    ]);
    forbidIncludes("exam.html", html, [
      "http://",
      "https://",
      "apiKey",
      "api-key",
      "API key"
    ]);
    if (!/Take the study quiz/i.test(html)) {
      fail("exam.html must link back to the study quiz");
    }
  }

  if (indexHtml) {
    requireIncludes("index.html", indexHtml, ['href="exam.html"', "Take the timed exam"]);
  }

  if (css) {
    requireIncludes("exam.css", css, ["prefers-reduced-motion"]);
    forbidIncludes("exam.css", css, ["http://", "https://"]);
  }

  if (sharedStyles) {
    requireIncludes("styles.css", sharedStyles, ["prefers-color-scheme: dark"]);
  }

  if (js) {
    requireIncludes("exam.js", js, [
      "window.QuizData",
      "DEFAULT_EXAM_COUNT = 20",
      "DEFAULT_EXAM_MINUTES = 25",
      "Strong hire signal",
      "Solid, with gaps",
      "Developing",
      "Needs another pass",
      "topicBreakdown",
      "visibilitychange",
      "document.hidden",
      "performance.now",
      "scoreExam"
    ]);
    forbidIncludes("exam.js", js, [
      "fetch(",
      "XMLHttpRequest",
      "sendBeacon",
      "http://",
      "https://",
      "localStorage"
    ]);
    if (/id:\s*["']project-01["']/.test(js) || /prompt:\s*["']/.test(js)) {
      fail("exam.js must reuse questions.js instead of duplicating the question bank");
    }
  }

  if (data && Array.isArray(data.questions) && data.questions.length < 20) {
    fail("the question bank needs at least 20 questions for the timed exam");
  }
  if (data && Array.isArray(data.topics) && data.topics.length < 8) {
    fail("the question bank needs all eight topics for the timed exam");
  }
}

checkExam();

if (errors.length) {
  console.error(`Validation failed with ${errors.length} problem(s):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exitCode = 1;
}
