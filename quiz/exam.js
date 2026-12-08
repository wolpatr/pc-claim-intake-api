(function () {
  "use strict";

  var data = window.QuizData;
  var TOPICS = data && Array.isArray(data.topics) ? data.topics : [];
  var QUESTIONS = data && Array.isArray(data.questions) ? data.questions : [];

  var DEFAULT_EXAM_COUNT = 20;
  var DEFAULT_EXAM_MINUTES = 25;
  var MIN_EXAM_MINUTES = 5;
  var MAX_EXAM_MINUTES = 120;
  var GRADE_BANDS = [
    { min: 85, label: "Strong hire signal" },
    { min: 70, label: "Solid, with gaps" },
    { min: 50, label: "Developing" },
    { min: 0, label: "Needs another pass" }
  ];

  var QUESTIONS_BY_ID = {};
  QUESTIONS.forEach(function (question) {
    QUESTIONS_BY_ID[question.id] = question;
  });
  var TOPIC_ORDER = {};
  TOPICS.forEach(function (topic, index) {
    TOPIC_ORDER[topic.id] = index;
  });

  var setupScreen = document.getElementById("examSetup");
  var setupForm = document.getElementById("examSetupForm");
  var minutesInput = document.getElementById("examMinutes");
  var setupError = document.getElementById("examSetupError");
  var setupHeading = document.getElementById("setupHeading");

  var examScreen = document.getElementById("examScreen");
  var examTitle = document.getElementById("examTitle");
  var statusLine = document.getElementById("examStatusLine");
  var timerValue = document.getElementById("examTimerValue");
  var progressTrack = document.getElementById("examProgressTrack");
  var progressLabel = document.getElementById("examProgressLabel");
  var progressBar = document.getElementById("examProgressBar");
  var examLegend = document.getElementById("examLegend");
  var examOptions = document.getElementById("examOptions");
  var questionMeta = document.getElementById("examQuestionMeta");
  var prevBtn = document.getElementById("examPrevBtn");
  var pauseBtn = document.getElementById("examPauseBtn");
  var nextBtn = document.getElementById("examNextBtn");
  var submitBtn = document.getElementById("examSubmitBtn");
  var exitBtn = document.getElementById("examExitBtn");
  var timerNote = document.getElementById("examTimerNote");

  var reportScreen = document.getElementById("examReport");
  var reportTitle = document.getElementById("examReportTitle");
  var reportBody = document.getElementById("examReportBody");
  var retakeMissedBtn = document.getElementById("examRetakeMissedBtn");
  var retakeAllBtn = document.getElementById("examRetakeAllBtn");
  var backToSetupBtn = document.getElementById("examBackToSetupBtn");
  var resultAnnouncement = document.getElementById("examResultAnnouncement");

  var state = {
    active: false,
    submitted: false,
    submitting: false,
    running: false,
    manualPause: false,
    pausedByVisibility: false,
    questions: [],
    index: 0,
    answers: new Map(),
    minutes: DEFAULT_EXAM_MINUTES,
    durationSeconds: DEFAULT_EXAM_MINUTES * 60,
    remaining: DEFAULT_EXAM_MINUTES * 60,
    elapsed: 0,
    lastTick: 0,
    ticker: null,
    focused: false,
    timedOut: false,
    report: null
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "class") {
          node.className = value;
        } else if (key === "text") {
          node.textContent = value;
        } else if (key.indexOf("on") === 0 && typeof value === "function") {
          node.addEventListener(key.slice(2).toLowerCase(), value);
        } else if (value === true) {
          node.setAttribute(key, "");
        } else {
          node.setAttribute(key, String(value));
        }
      });
    }
    if (children) {
      [].concat(children).forEach(function (child) {
        if (child === null || child === undefined) return;
        if (child.nodeType) node.appendChild(child);
        else node.appendChild(document.createTextNode(String(child)));
      });
    }
    return node;
  }

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy;
  }

  function topicName(topicId) {
    for (var i = 0; i < TOPICS.length; i += 1) {
      if (TOPICS[i].id === topicId) return TOPICS[i].name;
    }
    return topicId;
  }

  function selectExamQuestions(count, ids) {
    if (Array.isArray(ids)) {
      var picked = [];
      var seen = {};
      ids.forEach(function (id) {
        if (seen[id]) return;
        seen[id] = true;
        var question = QUESTIONS_BY_ID[id];
        if (question) picked.push(question);
      });
      return picked;
    }

    var limit = Math.max(1, Math.min(Number(count) || DEFAULT_EXAM_COUNT, QUESTIONS.length));
    var buckets = TOPICS.map(function (topic) {
      return shuffle(
        QUESTIONS.filter(function (question) {
          return question.topic === topic.id;
        })
      );
    });
    var selected = [];
    var round = 0;
    while (selected.length < limit) {
      var added = false;
      for (var i = 0; i < buckets.length; i += 1) {
        if (!buckets[i][round]) continue;
        selected.push(buckets[i][round]);
        added = true;
        if (selected.length >= limit) break;
      }
      if (!added) break;
      round += 1;
    }
    return selected.slice(0, limit);
  }

  function clampExamMinutes(value, fallback) {
    if (value === "" || value === null || value === undefined) return fallback;
    var minutes = Number(value);
    if (!isFinite(minutes)) return fallback;
    return Math.max(MIN_EXAM_MINUTES, Math.min(MAX_EXAM_MINUTES, Math.round(minutes)));
  }

  function gradeForPercentage(value) {
    var percentage = isFinite(Number(value)) ? Number(value) : 0;
    for (var i = 0; i < GRADE_BANDS.length; i += 1) {
      if (percentage >= GRADE_BANDS[i].min) return GRADE_BANDS[i].label;
    }
    return GRADE_BANDS[GRADE_BANDS.length - 1].label;
  }

  function normalizeSelected(question, raw) {
    var selected = typeof raw === "string" && raw.trim() !== "" ? Number(raw) : raw;
    if (!Number.isInteger(selected) || selected < 0 || selected >= question.options.length) {
      return null;
    }
    return selected;
  }

  function scoreExam(questionIds, answers) {
    var results = [];
    for (var i = 0; i < questionIds.length; i += 1) {
      var id = questionIds[i];
      var question = QUESTIONS_BY_ID[id];
      if (!question) throw new Error("Unknown question id: " + id);
      var selected = normalizeSelected(question, answers.get(id));
      results.push({
        question: question,
        selected: selected,
        correct: selected === question.answer
      });
    }

    var total = results.length;
    var correct = results.filter(function (result) {
      return result.correct;
    }).length;
    var percentage = total ? Math.round((correct / total) * 100) : 0;

    var topicBreakdown = TOPICS.map(function (topic) {
      var items = results.filter(function (result) {
        return result.question.topic === topic.id;
      });
      var topicCorrect = items.filter(function (result) {
        return result.correct;
      }).length;
      return {
        id: topic.id,
        name: topic.name,
        total: items.length,
        correct: topicCorrect,
        percentage: items.length ? Math.round((topicCorrect / items.length) * 100) : 0,
        missedIds: items
          .filter(function (result) {
            return !result.correct;
          })
          .map(function (result) {
            return result.question.id;
          })
      };
    }).filter(function (topic) {
      return topic.total > 0;
    });

    var missed = results
      .filter(function (result) {
        return !result.correct;
      })
      .map(function (result) {
        var question = result.question;
        return {
          id: question.id,
          topic: question.topic,
          topicName: topicName(question.topic),
          type: question.type,
          prompt: question.prompt,
          options: question.options.slice(),
          selectedIndex: result.selected,
          selectedAnswer: result.selected === null ? null : question.options[result.selected],
          correctIndex: question.answer,
          correctAnswer: question.options[question.answer],
          explanation: question.explanation || ""
        };
      });

    var missedById = {};
    missed.forEach(function (item) {
      missedById[item.id] = item;
    });

    var plan = topicBreakdown
      .filter(function (topic) {
        return topic.missedIds.length > 0;
      })
      .map(function (topic) {
        return {
          id: topic.id,
          topic: topic.id,
          name: topic.name,
          total: topic.total,
          correct: topic.correct,
          accuracy: topic.percentage,
          missedCount: topic.missedIds.length,
          missed: topic.missedIds.map(function (id) {
            return {
              id: id,
              prompt: missedById[id] ? missedById[id].prompt : ""
            };
          })
        };
      })
      .sort(function (left, right) {
        return (
          right.missedCount - left.missedCount ||
          left.accuracy - right.accuracy ||
          (TOPIC_ORDER[left.id] || 0) - (TOPIC_ORDER[right.id] || 0)
        );
      });

    return {
      total: total,
      correct: correct,
      percentage: percentage,
      grade: gradeForPercentage(percentage),
      topicBreakdown: topicBreakdown,
      missed: missed,
      plan: plan
    };
  }

  function clock(seconds) {
    var safe = Math.max(0, Math.floor(seconds));
    var minutes = Math.floor(safe / 60);
    var rest = safe % 60;
    return String(minutes).padStart(2, "0") + ":" + String(rest).padStart(2, "0");
  }

  function renderTimer() {
    timerValue.textContent = clock(state.remaining);
    timerValue.classList.toggle("low", state.remaining <= 60);
  }

  function renderProgress() {
    var total = state.questions.length;
    var answered = state.answers.size;
    progressLabel.textContent = total
      ? "Question " + (state.index + 1) + " of " + total + " · " + answered + " answered"
      : "No questions";
    progressBar.style.width = total ? Math.round(((state.index + 1) / total) * 100) + "%" : "0%";
    progressTrack.setAttribute("aria-valuemax", String(total));
    progressTrack.setAttribute("aria-valuenow", String(total ? state.index + 1 : 0));
  }

  function renderNav() {
    var last = state.questions.length - 1;
    prevBtn.disabled = state.index <= 0;
    nextBtn.disabled = state.index >= last;
    pauseBtn.textContent = state.running ? "Pause" : "Resume";
    pauseBtn.disabled = state.submitted || state.remaining <= 0;
    submitBtn.disabled = state.submitted || state.submitting;
    submitBtn.textContent = state.submitting ? "Submitting..." : "Submit exam";
  }

  function renderQuestionMeta() {
    var question = state.questions[state.index];
    if (!question) {
      questionMeta.textContent = "";
      return;
    }
    var kind = question.type === "true-false" ? "True / false" : "Multiple choice";
    var answered = state.answers.has(question.id) ? "Answer saved" : "Not answered yet";
    questionMeta.textContent = topicName(question.topic) + " · " + kind + " · " + answered;
  }

  function renderQuestion() {
    var question = state.questions[state.index];
    if (!question) return;

    examLegend.textContent = "Question " + (state.index + 1) + ". " + question.prompt;
    examOptions.replaceChildren();

    question.options.forEach(function (optionText, index) {
      var input = el("input", {
        type: "radio",
        name: "exam-option",
        value: String(index)
      });
      input.checked = state.answers.get(question.id) === index;
      input.addEventListener("change", function () {
        if (state.submitted) return;
        state.answers.set(question.id, index);
        renderQuestionMeta();
        renderProgress();
      });
      examOptions.appendChild(
        el("label", { class: "exam-option" }, [
          input,
          el("span", { class: "exam-option-text", text: optionText })
        ])
      );
    });

    renderQuestionMeta();
    renderProgress();
    renderNav();
  }

  function startTicker() {
    stopTicker();
    state.ticker = window.setInterval(tick, 250);
  }

  function stopTicker() {
    if (state.ticker) window.clearInterval(state.ticker);
    state.ticker = null;
  }

  function tick() {
    if (!state.active || !state.running || state.submitted) return;
    if (document.hidden) {
      state.lastTick = performance.now();
      return;
    }
    var now = performance.now();
    var delta = Math.max(0, (now - state.lastTick) / 1000);
    state.lastTick = now;
    state.elapsed += delta;
    state.remaining = Math.max(0, state.remaining - delta);
    renderTimer();
    if (state.remaining <= 0) {
      state.running = false;
      timerNote.textContent = "Time is up. Your exam was submitted automatically.";
      submitExam({ timedOut: true });
    }
  }

  function togglePause() {
    if (!state.active || state.submitted || state.remaining <= 0) return;
    if (state.running) {
      state.running = false;
      state.manualPause = true;
      state.pausedByVisibility = false;
      timerNote.textContent = "Timer paused.";
      resultAnnouncement.textContent = "Timer paused.";
    } else {
      state.running = true;
      state.manualPause = false;
      state.pausedByVisibility = false;
      state.lastTick = performance.now();
      timerNote.textContent = "Timer resumed.";
      resultAnnouncement.textContent = "Timer resumed.";
    }
    renderNav();
  }

  function goToQuestion(index) {
    if (!state.active || state.submitted) return;
    state.index = Math.max(0, Math.min(state.questions.length - 1, index));
    renderQuestion();
    examLegend.focus();
  }

  function showSetup() {
    stopTicker();
    state.active = false;
    state.running = false;
    state.submitted = false;
    state.submitting = false;
    state.report = null;
    state.answers = new Map();
    examScreen.hidden = true;
    reportScreen.hidden = true;
    setupScreen.hidden = false;
    timerNote.textContent = "";
    resultAnnouncement.textContent = "";
    document.title = "Claim Intake Timed Exam";
    setupHeading.focus();
  }

  function startExam(options) {
    var config = options || {};
    var minutes = clampExamMinutes(
      config.minutes === undefined || config.minutes === null ? minutesInput.value : config.minutes,
      DEFAULT_EXAM_MINUTES
    );
    var questions = selectExamQuestions(DEFAULT_EXAM_COUNT, config.ids || null);

    if (!questions.length) {
      setupError.textContent = "No exam questions were available.";
      setupError.hidden = false;
      return;
    }

    setupError.hidden = true;
    stopTicker();

    state.active = true;
    state.submitted = false;
    state.submitting = false;
    state.questions = questions;
    state.answers = new Map();
    state.index = 0;
    state.minutes = minutes;
    state.durationSeconds = minutes * 60;
    state.remaining = state.durationSeconds;
    state.elapsed = 0;
    state.running = true;
    state.manualPause = false;
    state.pausedByVisibility = false;
    state.lastTick = performance.now();
    state.focused = Boolean(config.ids && config.ids.length);
    state.timedOut = false;
    state.report = null;

    examTitle.textContent = state.focused
      ? "Focused retake: " + questions.length + " question" + (questions.length === 1 ? "" : "s")
      : questions.length + "-question exam";
    statusLine.textContent = state.focused
      ? "Only the questions you missed last time. Answer each one, then submit."
      : "Answer every question, then submit. You can change answers until you submit.";

    minutesInput.value = String(minutes);
    timerNote.textContent = "";
    resultAnnouncement.textContent = "";
    document.title = (state.focused ? "Focused retake" : "Timed exam") + " · Claim Intake Timed Exam";

    setupScreen.hidden = true;
    reportScreen.hidden = true;
    examScreen.hidden = false;

    renderQuestion();
    renderTimer();
    renderNav();
    startTicker();
    examTitle.focus();
  }

  function exitExam() {
    if (!state.active || state.submitted) {
      showSetup();
      return;
    }
    if (!window.confirm("Leave the exam? Your answers will not be saved.")) return;
    showSetup();
  }

  function submitExam(options) {
    var config = options || {};
    if (!state.active || state.submitted || state.submitting) return;

    state.submitting = true;
    state.submitted = true;
    state.running = false;
    state.timedOut = state.timedOut || Boolean(config.timedOut);
    stopTicker();
    renderNav();

    var ids = state.questions.map(function (question) {
      return question.id;
    });
    var report = scoreExam(ids, state.answers);
    state.report = report;
    state.submitting = false;

    renderReport(report, { timedOut: state.timedOut });
    examScreen.hidden = true;
    reportScreen.hidden = false;
    document.title =
      (state.focused ? "Focused retake result" : "Exam result") + " · Claim Intake Timed Exam";

    var summary = reportSummary(report, { timedOut: state.timedOut });
    resultAnnouncement.textContent = "";
    window.setTimeout(function () {
      resultAnnouncement.textContent = summary;
    }, 60);
    reportTitle.focus();
  }

  function reportSummary(report, options) {
    var config = options || {};
    var areas = report.topicBreakdown
      .filter(function (topic) {
        return topic.correct < topic.total;
      })
      .map(function (topic) {
        return topic.name;
      });
    var lead = config.timedOut ? "Time expired, so the exam was submitted automatically. " : "";
    var areaText = areas.length
      ? "Areas to work on: " + areas.join(", ") + "."
      : "No areas were done incorrectly.";
    var first = report.plan[0];
    var focus = first
      ? "The tailored plan starts with " +
        first.name +
        ", where " +
        first.missedCount +
        " question" +
        (first.missedCount === 1 ? " was" : "s were") +
        " missed."
      : "";
    return (lead +
      "You scored " +
      report.correct +
      " out of " +
      report.total +
      ", " +
      report.percentage +
      " percent. Grade: " +
      report.grade +
      ". " +
      areaText +
      " " +
      focus)
      .replace(/\s+/g, " ")
      .trim();
  }

  function buildScoreBanner(report, summary) {
    var banner = el("div", { class: "score-banner" }, [
      el("div", { class: "score-value" }, [
        String(report.percentage),
        el("small", { text: "%" })
      ]),
      el("div", {}, [
        el("h3", { text: report.grade }),
        el("p", { text: summary })
      ])
    ]);
    return banner;
  }

  function buildAreasCard(report) {
    var areas = report.topicBreakdown.filter(function (topic) {
      return topic.correct < topic.total;
    });
    var card = el("div", { class: "debrief-card" }, [el("h3", { text: "Areas done incorrectly" })]);
    if (!areas.length) {
      card.appendChild(el("p", { class: "muted", text: "No topic was done incorrectly." }));
      return card;
    }
    var list = el("ul", { class: "exam-areas" });
    areas.forEach(function (topic) {
      var wrong = topic.total - topic.correct;
      list.appendChild(
        el("li", {
          text:
            topic.name +
            ": " +
            wrong +
            " incorrect of " +
            topic.total +
            " (" +
            topic.percentage +
            "% correct)"
        })
      );
    });
    card.appendChild(list);
    return card;
  }

  function buildTopicCard(report) {
    var card = el("div", { class: "debrief-card" }, [el("h3", { text: "Per-topic breakdown" })]);
    var table = el("table", { class: "exam-topic-table" });
    table.appendChild(
      el("thead", {}, [
        el("tr", {}, [
          el("th", { scope: "col", text: "Topic" }),
          el("th", { scope: "col", class: "numeric", text: "Correct" }),
          el("th", { scope: "col", class: "numeric", text: "Score" })
        ])
      ])
    );
    var tbody = el("tbody");
    report.topicBreakdown.forEach(function (topic) {
      tbody.appendChild(
        el("tr", {}, [
          el("td", { text: topic.name }),
          el("td", { class: "numeric", text: topic.correct + "/" + topic.total }),
          el("td", { class: "numeric", text: topic.percentage + "%" })
        ])
      );
    });
    table.appendChild(tbody);
    card.appendChild(table);
    card.appendChild(
      el("p", {
        class: "muted",
        text: report.correct + " of " + report.total + " correct overall."
      })
    );
    return card;
  }

  function buildPlanCard(report) {
    var card = el("div", { class: "debrief-card" }, [el("h3", { text: "Tailored remediation plan" })]);
    if (!report.plan.length) {
      card.appendChild(
        el("p", { class: "muted", text: "No missed questions, so no remediation plan is needed." })
      );
      return card;
    }
    var list = el("ol", { class: "exam-plan" });
    report.plan.forEach(function (item) {
      var entry = el("li", {}, [
        el("div", { class: "exam-plan-head" }, [
          el("strong", { text: item.name }),
          el("span", {
            text:
              item.missedCount +
              " missed · " +
              item.accuracy +
              "% correct"
          })
        ])
      ]);
      var missedList = el("ul");
      item.missed.forEach(function (missed) {
        missedList.appendChild(el("li", { text: missed.prompt }));
      });
      entry.appendChild(missedList);
      list.appendChild(entry);
    });
    card.appendChild(list);
    return card;
  }

  function buildMissedCard(report) {
    var card = el("div", { class: "debrief-card" }, [el("h3", { text: "Every incorrect answer" })]);
    if (!report.missed.length) {
      card.appendChild(el("p", { class: "muted", text: "Every question was correct." }));
      return card;
    }
    var list = el("div", { class: "exam-miss-list" });
    report.missed.forEach(function (item) {
      var article = el("article", { class: "exam-miss" }, [
        el("h4", { text: item.prompt }),
        el("div", { class: "exam-miss-rows" }, [
          el("div", { class: "exam-miss-row" }, [
            el("span", { text: "Topic" }),
            el("span", { text: item.topicName })
          ]),
          el("div", { class: "exam-miss-row" }, [
            el("span", { text: "Your answer" }),
            el("span", {
              class: "wrong",
              text: item.selectedAnswer === null ? "No answer" : item.selectedAnswer
            })
          ]),
          el("div", { class: "exam-miss-row" }, [
            el("span", { text: "Correct answer" }),
            el("span", { class: "right", text: item.correctAnswer })
          ])
        ]),
        el("p", { text: item.explanation })
      ]);
      list.appendChild(article);
    });
    card.appendChild(list);
    return card;
  }

  function renderReport(report, options) {
    var summary = reportSummary(report, options || {});
    reportTitle.textContent = state.focused ? "Focused retake result" : "Exam result";
    reportBody.replaceChildren();

    reportBody.appendChild(buildScoreBanner(report, summary));
    reportBody.appendChild(
      el("div", { class: "debrief-grid" }, [buildAreasCard(report), buildTopicCard(report)])
    );
    reportBody.appendChild(buildPlanCard(report));
    reportBody.appendChild(buildMissedCard(report));

    retakeMissedBtn.disabled = report.missed.length === 0;
  }

  function restartFullExam() {
    startExam({ minutes: state.minutes });
  }

  function restartMissedExam() {
    if (!state.report || !state.report.missed.length) return;
    var ids = state.report.missed.map(function (item) {
      return item.id;
    });
    startExam({ ids: ids, minutes: state.minutes });
  }

  setupForm.addEventListener("submit", function (event) {
    event.preventDefault();
    startExam({ minutes: minutesInput.value });
  });

  prevBtn.addEventListener("click", function () {
    goToQuestion(state.index - 1);
  });

  nextBtn.addEventListener("click", function () {
    goToQuestion(state.index + 1);
  });

  pauseBtn.addEventListener("click", togglePause);
  submitBtn.addEventListener("click", function () {
    submitExam({ timedOut: false });
  });
  exitBtn.addEventListener("click", exitExam);
  retakeMissedBtn.addEventListener("click", restartMissedExam);
  retakeAllBtn.addEventListener("click", restartFullExam);
  backToSetupBtn.addEventListener("click", showSetup);

  document.addEventListener("visibilitychange", function () {
    if (!state.active || state.submitted) return;
    if (document.hidden) {
      if (state.running) {
        state.running = false;
        state.pausedByVisibility = true;
        state.lastTick = performance.now();
        timerNote.textContent = "Timer paused while this tab is hidden.";
        renderNav();
      }
    } else if (state.pausedByVisibility && !state.manualPause) {
      state.running = true;
      state.pausedByVisibility = false;
      state.lastTick = performance.now();
      timerNote.textContent = "Timer resumed.";
      renderNav();
    }
  });

  if (!data || !Array.isArray(data.topics) || !Array.isArray(data.questions)) {
    setupError.textContent =
      "The question bank could not be loaded. Check that questions.js is next to exam.html.";
    setupError.hidden = false;
    setupForm.querySelector("#startExamBtn").disabled = true;
    return;
  }

  renderTimer();
  minutesInput.focus();
})();
