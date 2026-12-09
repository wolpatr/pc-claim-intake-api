# Claim Intake Study Quiz

A small offline quiz app for self-testing the material in this repository and the
two-week study plan: project & P&C, software fundamentals, Java, object-oriented
design, Agile, Git, REST, and testing & CI.

It is plain HTML, CSS, and JavaScript. There is no build step, no server, and no
network access.

The study quiz and timed exam stay self-contained. The optional live coding page
is the exception: its first run downloads the CheerpJ Java runtime from the
leaningtech CDN, as described below.

## Run it

Open `quiz/index.html` in a modern browser. That is the whole install.

You can double-click the file, or use the browser's File > Open menu. Scores are
saved in that browser's `localStorage`; nothing is uploaded anywhere.

## Timed exam

Open `quiz/exam.html`, or follow **Take the timed exam** from the study quiz. It is a
timed, scored exam built from the same `questions.js` bank: 20 unique questions drawn
round-robin from all eight topics, a default 25-minute timer you can change before
starting, and client-side scoring. The report shows the grade, a correct/total
breakdown for every topic, every missed question with the bank's explanation, and a
tailored remediation plan with a focused retake of exactly the missed questions. It
needs no server and makes no network requests.

Validate the bank with `node quiz/validate.mjs`. Run the real-browser check, which
exercises the exam page end to end, with `node quiz/browser-check.mjs` when
`chrome-devtools-axi` is installed.

## Live coding and debugging

Open `quiz/live.html`, or follow **Live coding (Java)** from the study quiz. It is a
browser-side practice page for every coding and debugging exercise in the local
interview simulator, from Beginner to Consultant. Design rounds stay in the
simulator, not on this page.

- The picker filters by difficulty (Beginner, Associate, Intermediate, Senior,
  Consultant) and by topic, and shows each exercise's title and one-line tagline.
  Every round ships with a starter, `TestSupport`, the base tests, a change request
  with its own tests, hints, a rubric, and a reference solution. Debugging rounds
  also show the reproduction note and score the root-cause diagnosis.
- The first **Run tests** click lazy-loads CheerpJ 5.0 from
  `https://cjrtnc.leaningtech.com/5.0/loader.js`, then compiles with
  `javac --release 17` and runs each test with a generated runner. The runtime
  (several MB) downloads once; later runs use the browser cache.
- Compilation and execution happen in a Web Worker. If a test loops forever, a
  timeout stops the worker and the page stays responsive. The console shows
  PASS/FAIL/TIMEOUT and the captured Java output.
- Scoring uses the scenario rubric and grade bands: base and change tests,
  clarification coverage, hint use, time discipline against the phase budgets,
  and diagnosis keyword coverage on debugging rounds.
- Drafts and history use only the `pc-claim-live.*` `localStorage` keys. The debrief
  shows the rubric, tests, diagnosis score, reference solution, and a focused retry.
- **Download this exercise** builds a ZIP with the sources, tests, reference,
  `scenario.json`, and a README containing the local `javac --release 17` and
  `java` commands, plus a pointer to the local simulator.

The page needs an HTTP origin (the published GitHub Pages site or a local server);
browsers block the worker and CheerpJ's range requests on `file://`. From the
repository root, a static server with range support is enough; the page's own
browser check starts one automatically.

Privacy and licence: the visitor's Java source and the tests stay in the browser.
On first use the page fetches the CheerpJ runtime from the leaningtech CDN, which
sees the visitor's IP and the page address. The page has no analytics, accounts,
AI, or API-key field. The hidden tests ship inside the page and are visible. Treat
the page as a practice tool; proctored assessment has different requirements.
CheerpJ is used under its Community licence for this personal, non-commercial
learning site with the "Built with CheerpJ" credit; commercial use needs its own
licence.

Validate the live scenario data and download bundle with
`node quiz/validate-live.mjs`. Run its real-browser check, which compiles every
coding and debugging scenario through CheerpJ and exercises the page, with
`node quiz/browser-check-live.mjs` when `chrome-devtools-axi` is installed.

## How to use it

1. Choose one topic or **Mixed set**.
2. Choose a mode:
   - **Practice** walks through every question in the chosen set and shows the
     answer and explanation immediately after each choice.
   - **Scored round** asks up to 10 random questions, scores them at the end, and
     shows a review of the questions you missed. Your last and best scored rounds
     are remembered in this browser.
3. Restart with **Play again** or pick another topic with **Choose another topic**.

Keyboard shortcuts during a round: `1`–`4` choose an answer (true/false uses
`1`–`2`), and `Enter` continues. All controls are normal buttons and radio
buttons, so they can be reached with `Tab` as well.

The layout is responsive and remains readable on narrow screens. Colours follow
the operating system's light or dark preference.

## Editing the question bank

Questions live in `questions.js`, separate from the UI code. Each question is an
object:

```js
{
  id: "java-01",                  // unique across the whole bank
  topic: "java",                  // must match a topic id
  type: "multiple-choice",        // or "true-false"
  prompt: "What executes Java bytecode?",
  options: ["A", "B", "C", "D"],  // exactly four for multiple-choice
  answer: 0,                      // index of the correct option
  explanation: "Short reason shown after answering."
}
```

True/false questions use `type: "true-false"`, `options: ["True", "False"]`, and
an `answer` of `0` (True) or `1` (False).

Topics are listed in the `TOPICS` array at the top of the same file. Adding a
topic means adding it there and using its `id` on questions.

## Validate the bank

From the repository root:

```sh
node quiz/validate.mjs
```

The check fails (nonzero exit) on duplicate topic or question ids, unknown
topics, a missing topic name or prompt, an empty explanation, a multiple-choice
question that does not have exactly four options, an out-of-range answer index,
malformed true/false options or answers, a topic with fewer than 10 questions
or without at least one multiple-choice and one true/false question, and a bank
with fewer than 20 questions or fewer than eight topics (the timed exam needs
both). Run it after editing questions.
