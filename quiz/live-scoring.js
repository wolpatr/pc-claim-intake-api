/*
 * Scoring for quiz/live.html.
 *
 * It mirrors the local interview simulator's rubric scoring, including the
 * time-discipline ("efficiency") source computed from each scored phase's
 * budget in scenario.phaseTimes and the elapsed seconds the page timed. The
 * module is a UMD-style global plus CommonJS export so quiz/validate-live.mjs
 * can exercise the scoring without a browser.
 */
(function (global) {
  "use strict";

  var HINT_SCORES = [1, 0.8, 0.6, 0.4];
  var NOTE_THRESHOLD = 0.6;
  var SOURCE_THRESHOLD = 0.75;
  var GRADE_BANDS = [
    { min: 85, label: "Strong hire signal" },
    { min: 70, label: "Solid, with gaps" },
    { min: 50, label: "Developing" },
    { min: 0, label: "Needs another pass" }
  ];

  function gradeForPercentage(value) {
    var percentage = Number.isFinite(Number(value)) ? Number(value) : 0;
    for (var index = 0; index < GRADE_BANDS.length; index += 1) {
      if (percentage >= GRADE_BANDS[index].min) return GRADE_BANDS[index].label;
    }
    return GRADE_BANDS[GRADE_BANDS.length - 1].label;
  }

  function stemToken(word) {
    if (word.length > 4 && word.endsWith("ing")) return word.slice(0, -3);
    if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("ies")) return word.slice(0, -3) + "y";
    if (word.length > 4 && /(?:ss|us|is|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith("s") && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1);
    return word;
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

  function ratio(run) {
    if (!run || !run.compiled || !Array.isArray(run.results) || !run.results.length) return 0;
    var passed = run.results.filter(function (test) {
      return test.passed;
    }).length;
    return passed / run.results.length;
  }

  function efficiency(phaseTimes, elapsed) {
    var times = phaseTimes || {};
    var used = elapsed || {};
    var keys = Object.keys(times).filter(function (key) {
      return key !== "debrief";
    });
    var totalBudget = keys.reduce(function (sum, key) {
      return sum + (Number(times[key]) || 0) * 60;
    }, 0);
    var totalElapsed = keys.reduce(function (sum, key) {
      return sum + (Number(used[key]) || 0);
    }, 0);
    var over = Math.max(0, totalElapsed - totalBudget);
    return totalBudget > 0 ? Math.max(0, 1 - over / totalBudget) : 0;
  }

  function scoreSession(input) {
    var scenario = (input && input.scenario) || {};
    var baseRatio = ratio(input && input.baseRun);
    var changeRatio = ratio(input && input.changeRun);
    var expectedTopics = Math.max(1, (scenario.clarifyingQuestions || []).length);
    var clarifyRatio = Math.min(1, Object.keys((input && input.clarifyMatched) || {}).length / expectedTopics);
    var hintsUsed = Number(input && input.hintsUsed) || 0;
    var hintRatio = HINT_SCORES[Math.min(hintsUsed, HINT_SCORES.length - 1)];
    var evidence = (input && input.evidence) || "";
    var diagnosisText = (input && input.diagnosisText) || "";
    var efficiencyValue = efficiency(scenario.phaseTimes, input && input.elapsed);
    var sources = {
      tests: baseRatio,
      change: changeRatio,
      clarify: clarifyRatio,
      hints: hintRatio,
      efficiency: efficiencyValue
    };

    var criteria = (scenario.rubric || []).map(function (item) {
      var value;
      var coverage = null;
      if (item.type === "notes") {
        coverage = keywordCoverage(evidence, item.keywords || []);
        value = coverage.value;
      } else if (item.type === "diagnosis") {
        coverage = keywordCoverage(diagnosisText, scenario.diagnosis ? scenario.diagnosis.keywords : []);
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
      efficiency: efficiencyValue,
      diagnosis: scenario.roundType === "debugging"
        ? keywordCoverage(diagnosisText, scenario.diagnosis ? scenario.diagnosis.keywords : [])
        : null
    };
  }

  var api = {
    scoreSession: scoreSession,
    efficiency: efficiency,
    normalizeEvidence: normalizeEvidence,
    keywordCoverage: keywordCoverage,
    gradeForPercentage: gradeForPercentage
  };

  if (typeof global !== "undefined") global.LiveScoring = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
