/*
 * Browser-side Java runner for quiz/live.html.
 *
 * This is a classic Web Worker. It lazy-loads CheerpJ 5.0 from the
 * leaningtech CDN on the first run, then writes the visitor file,
 * TestSupport.java, every hidden test, and a generated Runner_<Test>.java
 * wrapper into CheerpJ's /str/ file system. It compiles with javac under
 * --release 17 and runs each wrapper with cheerpjRunMain.
 *
 * A wrapper is required because CheerpJ returns exit code 0 for an uncaught
 * exception. The wrapper catches Throwable, prints it, marks the failure, and
 * calls System.exit(1), so the exit code matches the simulator's protocol.
 *
 * Java stdout/stderr is captured by temporarily wrapping the worker's
 * console.log/warn/error methods, which is where CheerpJ routes Java output.
 * The page runs the worker so it can terminate an infinite loop on timeout.
 */
"use strict";

var LOADER_URL = "https://cjrtnc.leaningtech.com/5.0/loader.js";

var captured = [];
var capturing = false;

function toText(value) {
  if (typeof value === "string") return value;
  try {
    return String(value);
  } catch (error) {
    return "[unprintable value]";
  }
}

["log", "warn", "error"].forEach(function (name) {
  var original = typeof console[name] === "function" ? console[name].bind(console) : function () {};
  console[name] = function () {
    if (capturing) {
      var parts = [];
      for (var index = 0; index < arguments.length; index += 1) {
        parts.push(toText(arguments[index]));
      }
      captured.push(parts.join(" "));
    }
    original.apply(null, arguments);
  };
});

function post(message) {
  self.postMessage(message);
}

var initPromise = null;

function ensureRuntime() {
  if (initPromise) return initPromise;
  initPromise = (async function () {
    post({ type: "phase", phase: "boot" });
    importScripts(LOADER_URL);
    post({ type: "phase", phase: "init" });
    await cheerpjInit({ version: 17, status: "none" });
  })().catch(function (error) {
    initPromise = null;
    throw error;
  });
  return initPromise;
}

function runnerSource(className) {
  return [
    "public final class Runner_" + className + " {",
    "    public static void main(String[] args) {",
    "        try {",
    "            " + className + ".main(args);",
    '            System.out.println("LIVE_RESULT:PASS");',
    "            System.out.flush();",
    "        } catch (Throwable failure) {",
    "            failure.printStackTrace();",
    "            System.out.flush();",
    '            System.out.println("LIVE_RESULT:FAIL");',
    "            System.out.flush();",
    "            System.exit(1);",
    "        }",
    "    }",
    "}"
  ].join("\n");
}

function cleanOutput(lines) {
  var cleaned = [];
  lines.forEach(function (line) {
    String(line).split(/\r?\n/).forEach(function (part) {
      if (part === "LIVE_RESULT:PASS" || part === "LIVE_RESULT:FAIL") return;
      cleaned.push(part);
    });
  });
  return cleaned
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function safeRunId(value) {
  var text = String(value || "");
  var cleaned = text.replace(/[^A-Za-z0-9_]/g, "_");
  return cleaned || "run_" + Date.now();
}

async function runSuite(request) {
  var runId = safeRunId(request.runId);
  var sourcePrefix = "/str/";
  var outDir = "/files/live-out";
  var paths = [];

  function add(name, code) {
    var filePath = sourcePrefix + name;
    try {
      cheerpOSRemoveStringFile(filePath);
    } catch (error) {
      /* The first run has nothing to remove. */
    }
    cheerpOSAddStringFile(filePath, code);
    paths.push(filePath);
  }

  add(request.fileName, request.source);
  add("TestSupport.java", request.testSupport);
  request.tests.forEach(function (test) {
    add(test.className + ".java", test.code);
    add("Runner_" + test.className + ".java", runnerSource(test.className));
  });

  post({ type: "phase", phase: "compile", runId: runId });
  capturing = true;
  captured.length = 0;
  var compileStarted = Date.now();
  var javacArgs = [
    "com.sun.tools.javac.Main",
    "",
    "-d",
    outDir,
    "--release",
    "17",
    "-encoding",
    "UTF-8"
  ].concat(paths);
  var javacRc = await cheerpjRunMain.apply(null, javacArgs);
  var compileMs = Date.now() - compileStarted;
  var compileOutput = cleanOutput(captured.slice());
  captured.length = 0;

  var result = {
    type: "result",
    runId: runId,
    compiled: javacRc === 0,
    javacExitCode: javacRc,
    compileOutput: compileOutput,
    results: [],
    timings: { compileMs: compileMs, runMs: 0 }
  };

  if (javacRc !== 0) {
    capturing = false;
    post(result);
    return;
  }

  var runStarted = Date.now();
  for (var index = 0; index < request.tests.length; index += 1) {
    var test = request.tests[index];
    post({ type: "phase", phase: "run", runId: runId, testIndex: index, testName: test.name });
    captured.length = 0;
    var exitCode = await cheerpjRunMain("Runner_" + test.className, outDir);
    var output = cleanOutput(captured.slice());
    captured.length = 0;
    result.results.push({
      name: test.name,
      className: test.className,
      passed: exitCode === 0,
      timedOut: false,
      ran: true,
      exitCode: exitCode,
      output: output
    });
    post({
      type: "test",
      runId: runId,
      testIndex: index,
      total: request.tests.length,
      result: result.results[result.results.length - 1]
    });
  }
  result.timings.runMs = Date.now() - runStarted;
  capturing = false;
  post(result);
}

self.onmessage = function (event) {
  var data = event.data || {};
  if (data.type === "run") {
    ensureRuntime()
      .then(function () {
        return runSuite(data.request || {});
      })
      .catch(function (error) {
        capturing = false;
        post({
          type: "run-error",
          runId: data.request && data.request.runId ? data.request.runId : null,
          message: String(error && error.stack ? error.stack : error),
          output: cleanOutput(captured.slice())
        });
      })
      .then(function () {
        try {
          post({
            type: "resources",
            entries: performance.getEntriesByType("resource").map(function (entry) {
              return entry.name;
            })
          });
        } catch (error) {
          /* Resource timing is a diagnostic, not part of the run protocol. */
        }
      });
  }
};
