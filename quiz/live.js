/*
 * Live coding and debugging page for the public study site.
 *
 * The page edits one Java file, runs the bundled hidden tests in the browser
 * through CheerpJ (in a Web Worker, so a timeout can terminate an infinite
 * loop), renders a PASS/FAIL/TIMEOUT console, and scores the same rubric as the
 * local interview simulator. Drafts and history stay in namespaced
 * localStorage keys. No network request carries Java source; only the CheerpJ
 * runtime is fetched, on first use.
 */
(function () {
  "use strict";

  var SCENARIOS = (window.LiveScenarios && Array.isArray(window.LiveScenarios.scenarios))
    ? window.LiveScenarios.scenarios
    : [];
  var DOWNLOAD = window.LiveDownload || null;

  var PHASE_SETS = {
    coding: [
      { key: "brief", label: "Brief & Clarify", short: "Brief" },
      { key: "implement", label: "Implement", short: "Implement" },
      { key: "test", label: "Test", short: "Test" },
      { key: "change", label: "Change Request", short: "Change" },
      { key: "debrief", label: "Debrief", short: "Debrief" }
    ],
    debugging: [
      { key: "brief", label: "Brief & Reproduce", short: "Brief" },
      { key: "implement", label: "Diagnose", short: "Diagnose" },
      { key: "test", label: "Fix & Verify", short: "Fix" },
      { key: "change", label: "Harden", short: "Harden" },
      { key: "debrief", label: "Debrief", short: "Debrief" }
    ]
  };

  var HINT_SCORES = [1, 0.8, 0.6, 0.4];
  var NOTE_THRESHOLD = 0.6;
  var SOURCE_THRESHOLD = 0.75;
  var GRADE_BANDS = [
    { min: 85, label: "Strong hire signal" },
    { min: 70, label: "Solid, with gaps" },
    { min: 50, label: "Developing" },
    { min: 0, label: "Needs another pass" }
  ];

  var LOAD_TIMEOUT_MS = 4 * 60 * 1000;
  var RUN_TIMEOUT_MS = 30 * 1000;

  var STORAGE_PREFIX = "pc-claim-live.";
  var KEYS = {
    selected: STORAGE_PREFIX + "selected",
    history: STORAGE_PREFIX + "history"
  };

  var state = {
    scenario: null,
    phaseIndex: 0,
    phaseStartedAt: null,
    timerRunning: false,
    elapsed: {},
    hintsUsed: 0,
    clarifyAsked: 0,
    clarifyMatched: {},
    diagnosisText: "",
    baseRun: null,
    changeRun: null,
    savedImplement: null,
    runBusy: false,
    runSeq: 0,
    runEpoch: 0,
    worker: null,
    activeRun: null,
    debriefVisible: false,
    historyId: null,
    fileProtocol: false,
    workerResources: []
  };

  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function create(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Private mode or a full quota: drafts are a convenience. */
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      /* Ignore. */
    }
  }

  function draftKey(scenarioId, phase) {
    return STORAGE_PREFIX + "draft." + scenarioId + "." + (phase === "change" ? "change" : "implement");
  }

  function diagnosisKey(scenarioId) {
    return STORAGE_PREFIX + "diagnosis." + scenarioId;
  }

  function readDraft(scenarioId, phase) {
    return readStorage(draftKey(scenarioId, phase));
  }

  function writeDraft(scenarioId, phase, value) {
    writeStorage(draftKey(scenarioId, phase), value);
  }

  function formatClock(totalSeconds) {
    var seconds = Math.max(0, Math.round(totalSeconds));
    var minutes = Math.floor(seconds / 60);
    var rest = seconds % 60;
    return minutes + ":" + (rest < 10 ? "0" : "") + rest;
  }

  function announce(text) {
    if (els.announcement) els.announcement.textContent = text;
  }

  function phases() {
    return PHASE_SETS[state.scenario ? state.scenario.roundType : "coding"] || PHASE_SETS.coding;
  }

  function currentPhase() {
    return phases()[state.phaseIndex].key;
  }

  function roundTypeLabel(roundType) {
    if (roundType === "debugging") return "Debugging";
    return "Coding";
  }

  function normalizeEvidence(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean)
      .map(stemToken)
      .join(" ");
  }

  function stemToken(word) {
    if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
    if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("ies")) return word.slice(0, -3) + "y";
    if (word.length > 4 && /(?:ss|us|is|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("s") && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1);
    return word;
  }

  function keywordCoverage(text, keywords) {
    var haystack = " " + normalizeEvidence(text) + " ";
    var list = (keywords || []).map(normalizeEvidence).filter(Boolean);
    if (!normalizeEvidence(text) || !list.length) return { matched: 0, total: list.length, value: 0 };
    var matched = 0;
    list.forEach(function (keyword) {
      if (haystack.indexOf(" " + keyword + " ") !== -1) matched += 1;
    });
    return { matched: matched, total: list.length, value: matched / list.length };
  }

  function criterionThreshold(type) {
    return type === "notes" || type === "diagnosis" ? NOTE_THRESHOLD : SOURCE_THRESHOLD;
  }

  function gradeForPercentage(value) {
    var percentage = Number.isFinite(Number(value)) ? Number(value) : 0;
    for (var index = 0; index < GRADE_BANDS.length; index += 1) {
      if (percentage >= GRADE_BANDS[index].min) return GRADE_BANDS[index].label;
    }
    return GRADE_BANDS[GRADE_BANDS.length - 1].label;
  }

  function renderProse(container, text) {
    clearNode(container);
    var lines = String(text || "").split(/\r?\n/);
    var list = null;
    lines.forEach(function (rawLine) {
      var line = rawLine.trim();
      if (!line) {
        list = null;
        return;
      }
      if (/^###?\s+/.test(line)) {
        list = null;
        container.appendChild(create("h3", null, line.replace(/^#+\s+/, "")));
        return;
      }
      if (/^-\s+/.test(line)) {
        if (!list) {
          list = create("ul", "prose-list");
          container.appendChild(list);
        }
        var item = create("li");
        appendInline(item, line.replace(/^-\s+/, ""));
        list.appendChild(item);
        return;
      }
      list = null;
      var paragraph = create("p");
      appendInline(paragraph, line);
      container.appendChild(paragraph);
    });
  }

  function appendInline(parent, text) {
    var parts = String(text).split("`");
    parts.forEach(function (part, index) {
      if (!part) return;
      if (index % 2 === 1) {
        parent.appendChild(create("code", null, part));
      } else {
        parent.appendChild(document.createTextNode(part));
      }
    });
  }

  var DIFFICULTY_ORDER = ["Beginner", "Associate", "Intermediate", "Senior", "Consultant"];

  function difficultyRank(value) {
    var index = DIFFICULTY_ORDER.indexOf(value);
    return index === -1 ? DIFFICULTY_ORDER.length : index;
  }

  function collectTopics() {
    var seen = {};
    var topics = [];
    SCENARIOS.forEach(function (scenario) {
      (scenario.topics || []).forEach(function (topic) {
        if (!seen[topic]) {
          seen[topic] = true;
          topics.push(topic);
        }
      });
    });
    return topics.sort(function (a, b) {
      return a.localeCompare(b);
    });
  }

  function collectDifficulties() {
    var seen = {};
    SCENARIOS.forEach(function (scenario) {
      if (scenario.difficulty) seen[scenario.difficulty] = true;
    });
    return Object.keys(seen).sort(function (a, b) {
      return difficultyRank(a) - difficultyRank(b);
    });
  }

  function buildFilters() {
    var difficulties = collectDifficulties();
    var topics = collectTopics();
    fillSelect(els.difficultyFilter, "All difficulties", difficulties);
    fillSelect(els.topicFilter, "All topics", topics);
    els.difficultyFilter.addEventListener("change", renderPicker);
    els.topicFilter.addEventListener("change", renderPicker);
  }

  function fillSelect(select, allLabel, values) {
    clearNode(select);
    var all = create("option", null, allLabel);
    all.value = "";
    select.appendChild(all);
    values.forEach(function (value) {
      var option = create("option", null, value);
      option.value = value;
      select.appendChild(option);
    });
  }

  function filteredScenarios() {
    var difficulty = els.difficultyFilter ? els.difficultyFilter.value : "";
    var topic = els.topicFilter ? els.topicFilter.value : "";
    return SCENARIOS.filter(function (scenario) {
      if (difficulty && scenario.difficulty !== difficulty) return false;
      if (topic && (scenario.topics || []).indexOf(topic) === -1) return false;
      return true;
    });
  }

  function renderPicker() {
    var list = filteredScenarios();
    var selectedId = state.scenario ? state.scenario.id : null;
    clearNode(els.scenarioPicker);
    list.forEach(function (scenario) {
      var label = create("label", "scenario-card");
      label.setAttribute("data-scenario", scenario.id);
      var input = create("input");
      input.type = "radio";
      input.name = "scenario";
      input.value = scenario.id;
      input.checked = scenario.id === selectedId;
      input.addEventListener("change", function () {
        if (input.checked) selectScenario(scenario.id);
      });
      var body = create("span", "scenario-body");
      body.appendChild(create("span", "scenario-kind", roundTypeLabel(scenario.roundType) + " · " + scenario.difficulty
        + (scenario.topics && scenario.topics.length ? " · " + scenario.topics[0] : "")));
      body.appendChild(create("span", "scenario-name", scenario.title));
      body.appendChild(create("span", "scenario-note", scenario.tagline));
      label.appendChild(input);
      label.appendChild(body);
      els.scenarioPicker.appendChild(label);
    });
    if (els.pickerCount) {
      els.pickerCount.textContent = "Showing " + list.length + " of " + SCENARIOS.length + " exercises.";
    }
    if (els.scenarioStatus) {
      els.scenarioStatus.textContent = list.length
        ? ""
        : "No exercise matches that difficulty and topic. Change a filter to see the rest.";
    }
  }

  function selectScenario(id) {
    var scenario = SCENARIOS.filter(function (item) {
      return item.id === id;
    })[0];
    if (!scenario) return;
    var hadScenario = Boolean(state.scenario);
    cancelActiveRun();
    // CheerpJ's WebAssembly heap cannot shrink, and every compile and test run
    // allocates into it. A fresh exercise gets a fresh worker so a long practice
    // session cannot exhaust memory; the runtime itself stays in the HTTP cache.
    recycleWorker();
    if (state.scenario && state.scenario.id !== id) {
      saveCurrentDraft();
    }
    state.scenario = scenario;
    state.phaseIndex = 0;
    state.phaseStartedAt = null;
    state.timerRunning = false;
    state.elapsed = {};
    state.hintsUsed = 0;
    state.clarifyAsked = 0;
    state.clarifyMatched = {};
    state.baseRun = null;
    state.changeRun = null;
    state.debriefVisible = false;
    state.historyId = null;
    state.savedImplement = readDraft(scenario.id, "implement");
    state.diagnosisText = readStorage(diagnosisKey(scenario.id)) || "";
    writeStorage(KEYS.selected, scenario.id);

    document.querySelectorAll('input[name="scenario"]').forEach(function (input) {
      input.checked = input.value === id;
    });

    els.workspace.hidden = false;
    els.pickerPanel.classList.add("picker-compact");
    els.scenarioTitle.textContent = scenario.title;
    els.scenarioTagline.textContent = scenario.tagline;
    els.roundTypeLabel.textContent = roundTypeLabel(scenario.roundType) + " exercise";
    els.scenarioMeta.textContent = roundTypeLabel(scenario.roundType) + " round · " + scenario.difficulty
      + " · " + (scenario.topics || []).join(", ");
    renderProse(els.problemStatement, scenario.problemStatement);
    renderProse(els.changeStatement, scenario.changeRequest ? scenario.changeRequest.statement : "");

    els.reproductionBox.hidden = !scenario.reproductionNote;
    if (scenario.reproductionNote) els.reproductionNote.textContent = scenario.reproductionNote;

    els.diagnosisPanel.hidden = scenario.roundType !== "debugging";
    els.diagnosisPrompt.textContent = scenario.diagnosis ? scenario.diagnosis.prompt : "";
    els.diagnosisInput.value = state.diagnosisText;

    els.hintLog.textContent = "";
    els.clarifyLog.textContent = "";
    els.clarifyInput.value = "";
    els.debrief.hidden = true;
    if (hadScenario) {
      clearNode(els.consoleOutput);
      els.consoleStatus.textContent = "Idle";
      els.runtimeStatus.textContent = "";
      els.runtimeStatus.classList.remove("warn");
    }

    loadEditorForPhase();
    renderAll();
    announce("Selected " + scenario.title + ".");
    els.scenarioTitle.focus();
  }

  function loadEditorForPhase() {
    if (!state.scenario) return;
    var phase = currentPhase();
    if (phase === "change") {
      var changeDraft = readDraft(state.scenario.id, "change");
      els.editor.value = changeDraft !== null && changeDraft !== undefined
        ? changeDraft
        : (state.scenario.changeRequest ? state.scenario.changeRequest.starterCode : state.scenario.starterCode);
      els.fileLabel.textContent = (state.scenario.changeRequest && state.scenario.changeRequest.fileName)
        ? state.scenario.changeRequest.fileName
        : state.scenario.fileName;
    } else {
      var draft = readDraft(state.scenario.id, "implement");
      els.editor.value = draft !== null && draft !== undefined ? draft : state.scenario.starterCode;
      els.fileLabel.textContent = state.scenario.fileName;
    }
    updateRestoreButton();
  }

  function saveCurrentDraft() {
    if (!state.scenario || !els.editor || state.phaseIndex >= 4) return;
    writeDraft(state.scenario.id, currentPhase(), els.editor.value);
  }

  function updateRestoreButton() {
    var show = currentPhase() === "change" && state.savedImplement !== null && state.savedImplement !== undefined;
    els.restoreBtn.hidden = !show;
  }

  function renderAll() {
    renderPhaseSteps();
    renderPhase();
    renderHintButton();
    renderClarifyCounter();
    renderRuntimeStatus();
    updateTimerDisplay();
  }

  function renderPhaseSteps() {
    clearNode(els.phaseSteps);
    phases().forEach(function (phase, index) {
      var item = create("li", "phase-step" + (index === state.phaseIndex ? " is-current" : "") + (index < state.phaseIndex ? " is-done" : ""));
      item.appendChild(create("span", "phase-step-name", phase.label));
      els.phaseSteps.appendChild(item);
    });
  }

  function renderPhase() {
    var phase = currentPhase();
    var list = phases();
    var next = list[state.phaseIndex + 1];
    els.nextPhaseBtn.hidden = phase === "debrief";
    els.nextPhaseBtn.disabled = state.runBusy;
    els.nextPhaseBtn.textContent = next && next.key !== "debrief" ? "Next: " + next.label : "Finish & debrief";
    els.runBtn.disabled = state.runBusy || phase === "debrief";
    els.debriefBtn.disabled = state.runBusy || phase === "debrief";
    els.changeBox.hidden = phase !== "change" || !state.scenario.changeRequest;
    els.diagnosisPanel.hidden = state.scenario.roundType !== "debugging" || phase === "debrief";
    els.diagnosisInput.disabled = phase === "debrief";
    els.clarifyInput.disabled = phase === "debrief";
    els.editor.readOnly = phase === "debrief";
    els.clarifyForm.querySelector('button[type="submit"]').disabled = phase === "debrief";
    els.briefHeading.textContent = phase === "brief" ? phases()[0].label : "Exercise";
    els.phaseName.textContent = phases()[state.phaseIndex].label;
    els.fileLabel.textContent = phase === "change" && state.scenario.changeRequest
      ? state.scenario.changeRequest.fileName
      : state.scenario.fileName;
    updateRestoreButton();
    updateTimerDisplay();
  }

  function renderHintButton() {
    var total = state.scenario && Array.isArray(state.scenario.hints) ? state.scenario.hints.length : 0;
    var left = Math.max(0, total - state.hintsUsed);
    els.hintBtn.textContent = left === 0 ? "Hints used" : "Request hint (" + left + " left)";
    els.hintBtn.disabled = left === 0 || !state.scenario || currentPhase() === "debrief";
  }

  function renderClarifyCounter() {
    if (!state.scenario) {
      els.clarifyCounter.textContent = "";
      return;
    }
    var expected = (state.scenario.clarifyingQuestions || []).length;
    els.clarifyCounter.textContent = state.clarifyAsked + " asked · "
      + Object.keys(state.clarifyMatched).length + "/" + expected + " scripted topics matched";
  }

  function renderRuntimeStatus() {
    if (state.fileProtocol) {
      els.runtimeStatus.textContent = "Live compile and run need the published HTTPS page or a local HTTP server; this file is open from disk. Reading and the download fallback still work.";
      els.runtimeStatus.classList.add("warn");
    }
  }

  function ensureTimerStarted() {
    if (!state.scenario || state.timerRunning || state.phaseIndex >= 4) return;
    state.timerRunning = true;
    state.phaseStartedAt = Date.now();
    tickTimer();
  }

  function accumulatePhase() {
    if (!state.timerRunning || !state.phaseStartedAt || state.phaseIndex >= 4) return;
    var key = currentPhase();
    state.elapsed[key] = (state.elapsed[key] || 0) + (Date.now() - state.phaseStartedAt) / 1000;
    state.phaseStartedAt = Date.now();
  }

  function tickTimer() {
    updateTimerDisplay();
  }

  function updateTimerDisplay() {
    if (!state.scenario) {
      els.phaseTimer.textContent = "0:00";
      els.phaseBudget.textContent = "";
      return;
    }
    var key = currentPhase();
    var budget = ((state.scenario.phaseTimes && state.scenario.phaseTimes[key]) || 0) * 60;
    var live = state.timerRunning && state.phaseStartedAt ? (Date.now() - state.phaseStartedAt) / 1000 : 0;
    var total = (state.elapsed[key] || 0) + live;
    els.phaseTimer.textContent = formatClock(total);
    els.phaseBudget.textContent = budget ? " / " + formatClock(budget) : "";
    els.phaseTimer.classList.toggle("over", budget > 0 && total > budget);
  }

  function advancePhase() {
    if (!state.scenario || state.phaseIndex >= 4 || state.runBusy) return;
    ensureTimerStarted();
    accumulatePhase();
    var next = phases()[state.phaseIndex + 1];
    if (!next || next.key === "debrief") {
      finishExercise();
      return;
    }
    if (next.key === "change") {
      state.savedImplement = els.editor.value;
      writeDraft(state.scenario.id, "implement", els.editor.value);
    }
    state.phaseIndex += 1;
    state.phaseStartedAt = Date.now();
    loadEditorForPhase();
    renderAll();
    announce("Phase: " + phases()[state.phaseIndex].label + ".");
    els.phaseName.focus ? els.phaseName.focus() : null;
  }

  function previousPhase() {
    if (!state.scenario || state.phaseIndex <= 0 || state.runBusy) return;
    accumulatePhase();
    state.phaseIndex = state.phaseIndex >= 4 ? 3 : state.phaseIndex - 1;
    state.phaseStartedAt = Date.now();
    loadEditorForPhase();
    els.debrief.hidden = true;
    state.debriefVisible = false;
    renderAll();
    announce("Phase: " + phases()[state.phaseIndex].label + ".");
  }

  function finishExercise() {
    if (!state.scenario || state.runBusy) return;
    ensureTimerStarted();
    accumulatePhase();
    state.timerRunning = false;
    state.phaseStartedAt = null;
    state.phaseIndex = 4;
    state.debriefVisible = true;
    renderAll();
    var scoring = scoreSession();
    saveHistory(scoring);
    renderDebrief(scoring);
    els.debrief.hidden = false;
    announce("Debrief ready. Score " + scoring.score + " out of 100. " + scoring.grade + ".");
    els.debrief.scrollIntoView({ behavior: "smooth", block: "start" });
    els.debriefTitle.focus();
  }

  function ratio(run) {
    if (!run || !run.compiled || !Array.isArray(run.results) || !run.results.length) return 0;
    var passed = run.results.filter(function (test) {
      return test.passed;
    }).length;
    return passed / run.results.length;
  }

  function summarizeRun(run) {
    if (!run) return { passed: 0, total: 0, compiled: false, ran: false };
    if (!run.compiled) return { passed: 0, total: Array.isArray(run.results) ? run.results.length : 0, compiled: false, ran: false };
    return {
      passed: run.results.filter(function (test) { return test.passed; }).length,
      total: run.results.length,
      compiled: true,
      ran: true
    };
  }

  function scoreSession() {
    var baseRatio = ratio(state.baseRun);
    var changeRatio = ratio(state.changeRun);
    var expectedTopics = Math.max(1, (state.scenario.clarifyingQuestions || []).length);
    var clarifyRatio = Math.min(1, Object.keys(state.clarifyMatched).length / expectedTopics);
    var hintRatio = HINT_SCORES[Math.min(state.hintsUsed, HINT_SCORES.length - 1)];
    var evidence = els.editor.value + "\n" + state.diagnosisText;
    var diagnosisText = state.diagnosisText;
    var sources = {
      tests: baseRatio,
      change: changeRatio,
      clarify: clarifyRatio,
      hints: hintRatio
    };

    var criteria = (state.scenario.rubric || []).map(function (item) {
      var value;
      var coverage = null;
      if (item.type === "notes") {
        coverage = keywordCoverage(evidence, item.keywords || []);
        value = coverage.value;
      } else if (item.type === "diagnosis") {
        coverage = keywordCoverage(diagnosisText, state.scenario.diagnosis ? state.scenario.diagnosis.keywords : []);
        value = coverage.value;
      } else {
        value = sources[item.type] !== undefined ? sources[item.type] : 0;
      }
      var threshold = criterionThreshold(item.type);
      return {
        id: item.id,
        criterion: item.criterion,
        weight: item.weight,
        strongAnswer: item.strongAnswer,
        type: item.type,
        value: value,
        coverage: coverage,
        earned: Math.round(item.weight * value * 10) / 10,
        met: value >= threshold
      };
    });
    var score = Math.round(criteria.reduce(function (sum, item) {
      return sum + item.earned;
    }, 0));
    var missed = criteria.filter(function (item) {
      return !item.met;
    }).map(function (item) {
      return item.criterion;
    });
    return {
      score: score,
      grade: gradeForPercentage(score),
      criteria: criteria,
      missed: missed,
      baseRatio: baseRatio,
      changeRatio: changeRatio,
      clarifyRatio: clarifyRatio,
      hintRatio: hintRatio,
      diagnosis: state.scenario.roundType === "debugging"
        ? keywordCoverage(diagnosisText, state.scenario.diagnosis ? state.scenario.diagnosis.keywords : [])
        : null
    };
  }

  function renderDebrief(scoring) {
    var scenario = state.scenario;
    els.debriefTitle.textContent = scenario.title + " · debrief";
    els.scoreValue.textContent = String(scoring.score);
    els.gradeValue.textContent = scoring.grade;
    var base = summarizeRun(state.baseRun);
    var change = summarizeRun(state.changeRun);
    var summary = roundTypeLabel(scenario.roundType) + " round · base tests "
      + base.passed + "/" + base.total + " · change tests " + change.passed + "/" + change.total
      + " · " + state.hintsUsed + " hint" + (state.hintsUsed === 1 ? "" : "s") + " used";
    if (!state.baseRun || !state.changeRun) {
      summary += " · run both suites before finishing for a complete score";
    }
    if (scoring.diagnosis) {
      summary += " · diagnosis " + scoring.diagnosis.matched + "/" + scoring.diagnosis.total + " signals";
    }
    els.debriefSummary.textContent = summary;

    clearNode(els.rubricRows);
    scoring.criteria.forEach(function (item) {
      var row = create("tr");
      row.appendChild(create("td", null, item.criterion));
      row.appendChild(create("td", "num", String(item.weight)));
      row.appendChild(create("td", "num", item.earned.toFixed(1)));
      var status = create("td");
      status.appendChild(create("span", "rubric-pill " + (item.met ? "pass" : "fail"), item.met ? "met" : "gap"));
      if (item.coverage) {
        status.appendChild(create("span", "rubric-coverage", item.coverage.matched + "/" + item.coverage.total + " signals"));
      }
      row.appendChild(status);
      els.rubricRows.appendChild(row);
    });

    clearNode(els.debriefTests);
    els.debriefTests.appendChild(renderRunSummary("Base tests", state.baseRun));
    els.debriefTests.appendChild(renderRunSummary("Change-request tests", state.changeRun));

    els.diagnosisResultPanel.hidden = !scoring.diagnosis;
    if (scoring.diagnosis) {
      els.diagnosisCoverage.textContent = "Matched " + scoring.diagnosis.matched + " of "
        + scoring.diagnosis.total + " diagnosis signals (threshold 60%).";
      els.diagnosisStrong.textContent = scenario.diagnosis ? scenario.diagnosis.strongAnswer : "";
      els.diagnosisYourText.textContent = state.diagnosisText.trim()
        ? state.diagnosisText.trim()
        : "Add a root-cause note to score this criterion.";
    }

    els.referenceSolution.textContent = scenario.referenceSolution || "This exercise has no reference solution.";
    renderHistory();
  }

  function renderRunSummary(label, run) {
    var box = create("div", "debrief-run");
    box.appendChild(create("h3", null, label));
    if (!run) {
      box.appendChild(create("p", "panel-hint", "Run this suite to score it."));
      return box;
    }
    if (!run.compiled) {
      box.appendChild(create("p", "compile-fail", run.error || "Compilation failed."));
      return box;
    }
    var passed = run.results.filter(function (test) { return test.passed; }).length;
    box.appendChild(create("p", "panel-hint", passed + "/" + run.results.length + " passing"));
    var list = create("ul", "debrief-tests");
    run.results.forEach(function (test) {
      var item = create("li");
      item.appendChild(create("span", "result-pill " + (test.passed ? "pass" : "fail"), test.passed ? "PASS" : (test.timedOut ? "TIMEOUT" : "FAIL")));
      item.appendChild(create("span", null, test.name));
      list.appendChild(item);
    });
    box.appendChild(list);
    return box;
  }

  function loadHistory() {
    var raw = readStorage(KEYS.history);
    if (!raw) return [];
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function saveHistory(scoring) {
    var history = loadHistory();
    var base = summarizeRun(state.baseRun);
    var change = summarizeRun(state.changeRun);
    var record = {
      id: state.historyId,
      scenarioId: state.scenario.id,
      title: state.scenario.title,
      roundType: state.scenario.roundType,
      score: scoring.score,
      grade: scoring.grade,
      date: new Date().toISOString(),
      base: base,
      change: change,
      hintsUsed: state.hintsUsed,
      diagnosis: scoring.diagnosis ? { matched: scoring.diagnosis.matched, total: scoring.diagnosis.total } : null
    };
    var existing = -1;
    if (state.historyId !== null) {
      for (var index = 0; index < history.length; index += 1) {
        if (history[index].id === state.historyId) {
          existing = index;
          break;
        }
      }
    }
    if (existing === -1) {
      record.id = Date.now();
      state.historyId = record.id;
      history.unshift(record);
    } else {
      history[existing] = record;
    }
    writeStorage(KEYS.history, JSON.stringify(history.slice(0, 20)));
  }

  function renderHistory() {
    var history = loadHistory();
    clearNode(els.historyList);
    if (!history.length) {
      els.historyList.appendChild(create("li", "panel-hint", "A debrief adds a run here in this browser."));
      return;
    }
    history.forEach(function (record) {
      var item = create("li", "history-item");
      item.appendChild(create("span", "history-title", record.title));
      item.appendChild(create("span", "history-score", record.score + "/100"));
      item.appendChild(create("span", "history-grade", record.grade));
      var when = record.date ? new Date(record.date) : null;
      item.appendChild(create("span", "history-date", when && !isNaN(when.getTime()) ? when.toLocaleString() : ""));
      els.historyList.appendChild(item);
    });
  }

  function renderConsole(result, set) {
    var output = els.consoleOutput;
    clearNode(output);
    var label = set === "change" ? "Change-request tests" : "Base tests";

    if (result.error) {
      output.appendChild(create("p", "compile-fail", result.error));
      if (result.output) output.appendChild(create("pre", "test-detail", result.output));
      els.consoleStatus.textContent = "Run failed";
      return;
    }

    if (result.timedOut && !result.compiled) {
      output.appendChild(create("p", "compile-fail", result.timeoutMessage || "The Java run timed out."));
      els.consoleStatus.textContent = "Timed out";
      return;
    }

    if (!result.compiled) {
      output.appendChild(create("p", "run-head", label + ": compilation failed"));
      output.appendChild(create("pre", "compile-fail", result.compileOutput || "javac returned an error and printed no output."));
      els.consoleStatus.textContent = label + " · build failed";
      return;
    }

    var summary = summarizeRun(result);
    output.appendChild(create("p", "run-head", label + ": " + summary.passed + "/" + summary.total + " passing"));
    if (result.timedOut) {
      output.appendChild(create("p", "compile-fail", result.timeoutMessage || "The Java run timed out."));
    }
    (result.results || []).forEach(function (test) {
      var row = create("div", "test-row");
      row.appendChild(create("span", "result-pill " + (test.passed ? "pass" : "fail"), test.passed ? "PASS" : (test.timedOut ? "TIMEOUT" : "FAIL")));
      row.appendChild(create("span", "test-name", test.name));
      output.appendChild(row);
      if (test.output) {
        if (test.passed) {
          var details = create("details", "test-details");
          details.appendChild(create("summary", null, "Output"));
          details.appendChild(create("pre", "test-detail ok", test.output));
          output.appendChild(details);
        } else {
          output.appendChild(create("pre", "test-detail", test.output));
        }
      }
    });
    var timings = result.timings || {};
    if (timings.compileMs || timings.runMs) {
      output.appendChild(create("p", "run-timing",
        "Compile " + ((timings.compileMs || 0) / 1000).toFixed(1) + "s · run " + ((timings.runMs || 0) / 1000).toFixed(1) + "s"));
    }
    els.consoleStatus.textContent = label + " · " + summary.passed + "/" + summary.total + " passing";
  }

  function ensureWorker() {
    if (state.worker) return state.worker;
    state.worker = new Worker("live-worker.js");
    state.worker.onmessage = handleWorkerMessage;
    state.worker.onerror = function (event) {
      var active = state.activeRun;
      state.worker = null;
      if (active && !active.finished) {
        finishActive(active, {
          error: "The Java worker failed: " + (event.message || "unknown error")
        });
      } else {
        els.runtimeStatus.textContent = "The Java worker failed to start. Use Download this exercise to run locally.";
        els.runtimeStatus.classList.add("warn");
      }
    };
    return state.worker;
  }

  function finishActive(active, outcome) {
    if (!active || active.finished) return;
    active.finished = true;
    clearTimeout(active.timer);
    if (state.activeRun === active) state.activeRun = null;
    active.resolve(outcome);
  }

  function cancelActiveRun() {
    state.runEpoch += 1;
    if (state.activeRun) {
      finishActive(state.activeRun, { cancelled: true });
      if (state.worker) {
        state.worker.terminate();
        state.worker = null;
      }
      setRuntimeStatus("Ready.", false);
    }
    state.runBusy = false;
    if (els.runBtn) els.runBtn.textContent = "Run tests";
  }

  function recycleWorker() {
    if (state.worker) {
      state.worker.terminate();
      state.worker = null;
    }
    state.workerResources = [];
    window.__liveResources = [];
  }

  function armTimeout(active, phase) {
    active.phase = phase;
    clearTimeout(active.timer);
    var limit = phase === "run" ? RUN_TIMEOUT_MS : LOAD_TIMEOUT_MS;
    active.timer = setTimeout(function () {
      if (active.finished) return;
      var seconds = Math.round(limit / 1000);
      var message = phase === "run"
        ? "TIMEOUT after " + seconds + " seconds: a test did not finish. The Java runtime was stopped to keep an infinite loop from freezing the page. Fix the loop and run again; the runtime restarts."
        : "TIMEOUT after " + Math.round(limit / 60000) + " minutes: the Java runtime did not finish starting or compiling. Check your connection and try again.";
      if (state.worker) {
        state.worker.terminate();
        state.worker = null;
      }
      finishActive(active, timeoutOutcome(active, message));
    }, limit);
  }

  function timeoutOutcome(active, message) {
    if (active.phase !== "run") {
      return {
        compiled: false,
        timedOut: true,
        timeoutMessage: message,
        compileOutput: message,
        results: [],
        timings: {}
      };
    }
    var tests = active.request.tests;
    var results = active.collected.slice();
    var started = results.length;
    for (var index = started; index < tests.length; index += 1) {
      results.push({
        name: tests[index].name,
        className: tests[index].className,
        passed: false,
        timedOut: index === started,
        ran: index === started,
        exitCode: null,
        output: index === started ? message : "This test did not run because the previous test timed out."
      });
    }
    return {
      compiled: true,
      timedOut: true,
      timeoutMessage: message,
      compileOutput: "",
      results: results,
      timings: {}
    };
  }

  function handleWorkerMessage(event) {
    var message = event.data || {};
    var active = state.activeRun;
    if (message.type === "resources") {
      state.workerResources = Array.from(new Set((state.workerResources || []).concat(message.entries || [])));
      window.__liveResources = state.workerResources.slice();
      return;
    }
    if (message.type === "phase") {
      if (active) {
        if (message.phase === "boot") setRuntimeStatus("Loading the CheerpJ loader from the leaningtech CDN...", true);
        if (message.phase === "init") setRuntimeStatus("Starting Java 17. First use downloads the runtime (several MB) once.", true);
        if (message.phase === "compile") setRuntimeStatus("Compiling with javac --release 17...", true);
        if (message.phase === "run") setRuntimeStatus("Running " + (message.testName || "the test") + "...", true);
        armTimeout(active, message.phase === "run" ? "run" : "load");
      }
      return;
    }
    if (!active || active.finished) return;
    if (message.runId && message.runId !== active.id) return;
    if (message.type === "test") {
      active.collected.push(message.result);
      armTimeout(active, "run");
      return;
    }
    if (message.type === "result") {
      finishActive(active, message);
      return;
    }
    if (message.type === "run-error") {
      recycleWorker();
      finishActive(active, { error: message.message || "The Java run failed.", output: message.output || "", compiled: false });
    }
  }

  function setRuntimeStatus(text, busy) {
    els.runtimeStatus.classList.remove("warn");
    els.runtimeStatus.textContent = text;
    els.runtimeNotice.hidden = false;
    els.runtimeNotice.classList.toggle("is-busy", Boolean(busy));
    els.runtimeSpinner.hidden = !busy;
  }

  function runTests() {
    if (state.runBusy || !state.scenario || state.phaseIndex >= 4) return;
    if (state.fileProtocol) {
      els.consoleStatus.textContent = "Needs an HTTP page";
      clearNode(els.consoleOutput);
      els.consoleOutput.appendChild(create("p", "compile-fail",
        "Live compile and run need the published HTTPS page or a local HTTP server. Use Download this exercise to work locally."));
      return;
    }
    ensureTimerStarted();
    saveCurrentDraft();
    var scenarioId = state.scenario.id;
    state.runEpoch += 1;
    var epoch = state.runEpoch;
    var set = currentPhase() === "change" ? "change" : "base";
    var change = state.scenario.changeRequest;
    var tests = set === "change" ? (change ? change.hiddenTests : []) : state.scenario.hiddenTests;
    var fileName = set === "change" && change && change.fileName ? change.fileName : state.scenario.fileName;

    state.runBusy = true;
    renderPhase();
    els.runBtn.textContent = "Running...";
    els.consoleStatus.textContent = "Running";
    clearNode(els.consoleOutput);
    els.consoleOutput.appendChild(create("p", "run-head",
      "Running " + (set === "change" ? "change-request" : "base") + " tests..."));
    setRuntimeStatus("Preparing the Java runtime...", true);
    announce("Running the " + set + " tests.");

    var request = {
      runId: "run_" + Date.now() + "_" + (state.runSeq += 1),
      fileName: fileName,
      source: els.editor.value,
      testSupport: state.scenario.testSupport,
      tests: tests.map(function (test) {
        return { name: test.name, className: test.className, code: test.code };
      })
    };

    executeRequest(request).then(function (outcome) {
      if (epoch !== state.runEpoch || !state.scenario || state.scenario.id !== scenarioId) return;
      state.runBusy = false;
      els.runBtn.textContent = "Run tests";
      if (set === "change") state.changeRun = outcome;
      else state.baseRun = outcome;
      renderConsole(outcome, set);
      if (outcome.error) {
        setRuntimeStatus("The Java run failed. Read the console; Download this exercise is the fallback.", false);
        announce("The Java run failed.");
      } else if (outcome.timedOut) {
        setRuntimeStatus("The Java runtime was stopped after a timeout. Running again restarts it.", false);
        els.runtimeStatus.classList.add("warn");
        announce("The test run timed out.");
      } else if (outcome.compiled) {
        var passed = outcome.results.filter(function (test) { return test.passed; }).length;
        setRuntimeStatus("Java runtime ready. Code and tests stayed in this browser.", false);
        announce("Tests finished. " + passed + " of " + outcome.results.length + " passing.");
      } else {
        setRuntimeStatus("javac reported errors. Read the compiler output in the console.", false);
        announce("The build failed.");
      }
      renderPhase();
    });
  }

  function executeRequest(request) {
    return new Promise(function (resolve) {
      var worker;
      try {
        worker = ensureWorker();
      } catch (error) {
        resolve({ error: "The live Java worker failed to start: " + error.message + ". Use Download this exercise instead.", compiled: false });
        return;
      }
      var active = {
        id: request.runId,
        request: request,
        resolve: resolve,
        phase: "load",
        collected: [],
        finished: false,
        timer: null
      };
      state.activeRun = active;
      armTimeout(active, "load");
      worker.postMessage({ type: "run", request: request });
    });
  }

  function requestHint() {
    if (!state.scenario || currentPhase() === "debrief") return;
    ensureTimerStarted();
    var hints = state.scenario.hints || [];
    if (state.hintsUsed >= hints.length) {
      announce("All hints are used.");
      return;
    }
    var text = hints[state.hintsUsed];
    state.hintsUsed += 1;
    var item = create("div", "hint-item");
    item.appendChild(create("span", "hint-label", "Hint " + state.hintsUsed + " of " + hints.length));
    item.appendChild(create("p", null, text));
    els.hintLog.appendChild(item);
    renderHintButton();
    announce("Hint " + state.hintsUsed + " of " + hints.length + " shown.");
  }

  function bestClarifyMatch(text) {
    var normalized = " " + normalizeEvidence(text) + " ";
    if (!normalized.trim() || !state.scenario) return null;
    var best = null;
    (state.scenario.clarifyingQuestions || []).forEach(function (question) {
      var matched = (question.keywords || []).filter(function (keyword) {
        return normalized.indexOf(" " + normalizeEvidence(keyword) + " ") !== -1;
      }).length;
      if (matched > 0 && (!best || matched > best.matched)) {
        best = { question: question, matched: matched };
      }
    });
    return best;
  }

  function submitClarify(event) {
    event.preventDefault();
    if (!state.scenario || state.phaseIndex >= 4) return;
    var text = els.clarifyInput.value.trim();
    if (!text) return;
    ensureTimerStarted();
    state.clarifyAsked += 1;
    var match = bestClarifyMatch(text);
    var answer;
    if (match) {
      state.clarifyMatched[match.question.id] = true;
      answer = match.question.answer;
    } else {
      answer = state.scenario.clarifyingFallback || "Choose the simplest rule and say the assumption out loud.";
    }
    var entry = create("div", "clarify-item");
    entry.appendChild(create("p", "clarify-question", "You: " + text));
    entry.appendChild(create("p", "clarify-answer", "Interviewer: " + answer));
    els.clarifyLog.appendChild(entry);
    els.clarifyInput.value = "";
    els.clarifyInput.focus();
    renderClarifyCounter();
    announce(match ? "Scripted answer shown for " + match.question.topic + "." : "Scripted fallback answer shown.");
  }

  function resetEditor() {
    if (!state.scenario || state.phaseIndex >= 4) return;
    var phase = currentPhase();
    var source = phase === "change" && state.scenario.changeRequest
      ? state.scenario.changeRequest.starterCode
      : state.scenario.starterCode;
    if (!window.confirm("Replace the editor contents with the starter code for this phase?")) return;
    els.editor.value = source;
    writeDraft(state.scenario.id, phase, source);
    if (phase === "change") state.savedImplement = null;
    updateRestoreButton();
    announce("Editor reset to the starter code.");
  }

  function restoreImplementation() {
    if (!state.scenario || state.savedImplement === null || state.savedImplement === undefined) return;
    els.editor.value = state.savedImplement;
    writeDraft(state.scenario.id, "change", els.editor.value);
    state.savedImplement = null;
    updateRestoreButton();
    announce("Restored your implementation from before the change request.");
  }

  function downloadExercise() {
    if (!state.scenario || !DOWNLOAD) {
      announce("Select an exercise first, then download it.");
      return;
    }
    DOWNLOAD.download(state.scenario);
    announce("Downloading the exercise ZIP with the sources, tests, reference, and local commands.");
  }

  function retryWithReference() {
    if (!state.scenario || state.runBusy) return;
    state.savedImplement = null;
    els.editor.value = state.scenario.referenceSolution || state.scenario.starterCode;
    state.phaseIndex = 3;
    state.phaseStartedAt = Date.now();
    state.timerRunning = false;
    writeDraft(state.scenario.id, "change", els.editor.value);
    els.debrief.hidden = true;
    state.debriefVisible = false;
    renderAll();
    announce("Loaded the reference solution into the editor. Run the tests to compare.");
    els.editor.focus();
    els.editor.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function runNeedsRetry(run) {
    if (!run) return false;
    if (!run.compiled) return true;
    return Array.isArray(run.results) && run.results.some(function (test) {
      return !test.passed;
    });
  }

  function retryFailedTests() {
    if (!state.scenario || state.runBusy) return;
    var changeFailed = runNeedsRetry(state.changeRun);
    var baseFailed = runNeedsRetry(state.baseRun);
    if (!changeFailed && !baseFailed) {
      announce("No failing run is saved. Run the tests or choose another option.");
      return;
    }
    els.debrief.hidden = true;
    state.debriefVisible = false;
    state.phaseStartedAt = Date.now();
    if (changeFailed) {
      state.phaseIndex = 3;
      loadEditorForPhase();
    } else {
      state.phaseIndex = 2;
      var implement = readDraft(state.scenario.id, "implement");
      if (implement === null || implement === undefined) implement = state.savedImplement;
      els.editor.value = implement !== null && implement !== undefined ? implement : state.scenario.starterCode;
    }
    renderAll();
    runTests();
  }

  function restartExercise() {
    if (!state.scenario) return;
    if (!window.confirm("Restart this exercise and clear its saved draft?")) return;
    cancelActiveRun();
    removeStorage(draftKey(state.scenario.id, "implement"));
    removeStorage(draftKey(state.scenario.id, "change"));
    removeStorage(diagnosisKey(state.scenario.id));
    state.phaseIndex = 0;
    state.elapsed = {};
    state.phaseStartedAt = null;
    state.timerRunning = false;
    state.hintsUsed = 0;
    state.clarifyAsked = 0;
    state.clarifyMatched = {};
    state.baseRun = null;
    state.changeRun = null;
    state.savedImplement = null;
    state.diagnosisText = "";
    state.historyId = null;
    els.editor.value = state.scenario.starterCode;
    els.diagnosisInput.value = "";
    els.hintLog.textContent = "";
    els.clarifyLog.textContent = "";
    els.clarifyInput.value = "";
    els.debrief.hidden = true;
    state.debriefVisible = false;
    clearNode(els.consoleOutput);
    els.consoleStatus.textContent = "Idle";
    renderAll();
    announce("Exercise restarted.");
  }

  function backToExercise() {
    if (!state.scenario || state.runBusy) return;
    if (state.phaseIndex >= 4) {
      state.phaseIndex = 3;
      state.phaseStartedAt = Date.now();
      loadEditorForPhase();
      renderAll();
    }
    els.debrief.hidden = true;
    state.debriefVisible = false;
    els.editor.focus();
    els.editor.scrollIntoView({ behavior: "smooth", block: "center" });
    announce("Back to the exercise.");
  }

  function clearHistory() {
    if (!window.confirm("Clear the saved run history in this browser?")) return;
    removeStorage(KEYS.history);
    renderHistory();
    announce("History cleared.");
  }

  function bindEvents() {
    els.nextPhaseBtn.addEventListener("click", advancePhase);
    els.runBtn.addEventListener("click", runTests);
    els.debriefBtn.addEventListener("click", finishExercise);
    els.hintBtn.addEventListener("click", requestHint);
    els.resetBtn.addEventListener("click", resetEditor);
    els.restoreBtn.addEventListener("click", restoreImplementation);
    els.downloadBtn.addEventListener("click", downloadExercise);
    els.downloadPickerBtn.addEventListener("click", downloadExercise);
    els.clarifyForm.addEventListener("submit", submitClarify);
    els.referenceBtn.addEventListener("click", retryWithReference);
    els.retryFailedBtn.addEventListener("click", retryFailedTests);
    els.retryExerciseBtn.addEventListener("click", restartExercise);
    els.backToExerciseBtn.addEventListener("click", backToExercise);
    els.clearHistoryBtn.addEventListener("click", clearHistory);

    els.editor.addEventListener("input", function () {
      ensureTimerStarted();
      saveCurrentDraft();
    });
    els.editor.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        runTests();
      }
    });
    els.diagnosisInput.addEventListener("input", function () {
      if (state.phaseIndex >= 4) return;
      ensureTimerStarted();
      state.diagnosisText = els.diagnosisInput.value;
      if (state.scenario) writeStorage(diagnosisKey(state.scenario.id), state.diagnosisText);
    });

    document.addEventListener("keydown", function (event) {
      if (!state.scenario || event.target === els.editor || event.target === els.diagnosisInput) return;
      if (event.altKey && event.key === "ArrowRight") {
        event.preventDefault();
        advancePhase();
      } else if (event.altKey && event.key === "ArrowLeft") {
        event.preventDefault();
        previousPhase();
      }
    });
  }

  function collectElements() {
    [
      "announcement", "pickerPanel", "scenarioPicker", "scenarioStatus", "difficultyFilter", "topicFilter",
      "pickerCount", "workspace", "roundTypeLabel",
      "scenarioTitle", "scenarioTagline",
      "scenarioMeta", "problemStatement", "reproductionBox", "reproductionNote", "changeBox",
      "changeStatement", "briefHeading", "phaseName", "phaseSteps", "phaseTimer", "phaseBudget",
      "nextPhaseBtn", "hintBtn", "hintLog", "editor", "fileLabel", "runBtn", "debriefBtn",
      "resetBtn", "restoreBtn", "downloadBtn", "downloadPickerBtn", "runtimeStatus",
      "runtimeNotice", "runtimeSpinner", "consoleStatus", "consoleOutput", "clarifyForm",
      "clarifyInput", "clarifyCounter", "clarifyLog", "diagnosisPanel", "diagnosisPrompt",
      "diagnosisInput", "debrief", "debriefTitle", "scoreValue", "gradeValue", "debriefSummary",
      "rubricRows", "debriefTests", "diagnosisResultPanel", "diagnosisCoverage", "diagnosisStrong",
      "diagnosisYourText", "referenceSolution", "referenceBtn", "retryFailedBtn",
      "retryExerciseBtn", "backToExerciseBtn", "historyList", "clearHistoryBtn"
    ].forEach(function (id) {
      els[id] = $(id);
    });
  }

  function init() {
    collectElements();
    if (!SCENARIOS.length) {
      els.workspace.hidden = true;
      els.pickerPanel.hidden = false;
      els.scenarioStatus.textContent = "Scenario data failed to load.";
      return;
    }
    state.fileProtocol = window.location.protocol === "file:";
    buildFilters();
    renderPicker();
    bindEvents();
    renderRuntimeStatus();
    setInterval(tickTimer, 500);

    var saved = readStorage(KEYS.selected);
    var initial = SCENARIOS.filter(function (scenario) {
      return scenario.id === saved;
    })[0] || SCENARIOS[0];
    selectScenario(initial.id);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
