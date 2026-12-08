/*
 * "Download this exercise" bundle for quiz/live.html.
 *
 * Builds an uncompressed ZIP in the browser with the visitor starter, the
 * shared TestSupport, every base and change test, the reference solution, a
 * scenario.json, and a README with the local javac/java commands. It is a
 * fallback for devices that cannot run CheerpJ or when the visitor wants to
 * work in a local IDE.
 *
 * The module is a UMD-style global plus CommonJS export so quiz/validate-live.mjs
 * can verify the generated file list and ZIP structure without a browser.
 */
(function (global) {
  "use strict";

  var CRC_TABLE = (function () {
    var table = new Uint32Array(256);
    for (var n = 0; n < 256; n += 1) {
      var value = n;
      for (var bit = 0; bit < 8; bit += 1) {
        value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
      }
      table[n] = value >>> 0;
    }
    return table;
  })();

  function crc32(bytes) {
    var crc = 0xffffffff;
    for (var index = 0; index < bytes.length; index += 1) {
      crc = CRC_TABLE[(crc ^ bytes[index]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function dosDateTime(date) {
    var year = Math.max(1980, date.getFullYear());
    var time = ((date.getHours() & 0x1f) << 11) | ((date.getMinutes() & 0x3f) << 5) | ((Math.floor(date.getSeconds() / 2)) & 0x1f);
    var day = (((year - 1980) & 0x7f) << 9) | (((date.getMonth() + 1) & 0x0f) << 5) | (date.getDate() & 0x1f);
    return { time: time, date: day };
  }

  function joinCommand(files, outDir) {
    return "javac --release 17 -encoding UTF-8 -d " + outDir + " " + files.join(" ");
  }

  function javaCommand(className, outDir) {
    return "java -cp " + outDir + " " + className;
  }

  function buildFiles(scenario) {
    var files = [];
    var change = scenario.changeRequest || null;
    var baseDir = "base";
    var changeDir = "change";
    var readme = [];
    var baseSources = [baseDir + "/" + scenario.fileName, baseDir + "/TestSupport.java"];
    var changeSources = [changeDir + "/" + (change.fileName || scenario.fileName), changeDir + "/TestSupport.java"];
    var baseRuns = [];
    var changeRuns = [];

    scenario.hiddenTests.forEach(function (test) {
      files.push({ name: baseDir + "/" + test.className + ".java", content: test.code });
      baseSources.push(baseDir + "/" + test.className + ".java");
      baseRuns.push(javaCommand(test.className, "out"));
    });
    files.push({ name: baseDir + "/" + scenario.fileName, content: scenario.starterCode });
    files.push({ name: baseDir + "/TestSupport.java", content: scenario.testSupport });

    if (change) {
      change.hiddenTests.forEach(function (test) {
        files.push({ name: changeDir + "/" + test.className + ".java", content: test.code });
        changeSources.push(changeDir + "/" + test.className + ".java");
        changeRuns.push(javaCommand(test.className, "out-change"));
      });
      files.push({ name: changeDir + "/" + (change.fileName || scenario.fileName), content: change.starterCode });
      files.push({ name: changeDir + "/TestSupport.java", content: scenario.testSupport });
    }

    if (scenario.referenceSolution) {
      files.push({ name: "reference/" + scenario.fileName, content: scenario.referenceSolution });
    }
    files.push({ name: "scenario.json", content: JSON.stringify(scenario, null, 2) });

    readme.push("# " + scenario.title + " - live coding exercise", "");
    readme.push("Bundled from the pc-claim-intake-api live coding page for offline practice.");
    readme.push("");
    readme.push("- Round type: " + scenario.roundType);
    readme.push("- Difficulty: " + scenario.difficulty);
    readme.push("- Source file: " + scenario.fileName);
    readme.push("");
    readme.push("The hidden tests ship in this download for practice.");
    readme.push("");
    readme.push("## Requirements");
    readme.push("");
    readme.push("A JDK 17 or newer. The commands use `javac --release 17`.");
    readme.push("");
    readme.push("## Base round");
    readme.push("");
    readme.push("```sh");
    readme.push("mkdir -p out");
    readme.push(joinCommand(baseSources, "out"));
    baseRuns.forEach(function (command) {
      readme.push(command);
    });
    readme.push("```");
    readme.push("");
    readme.push("A test passes when it exits with status 0. The test classes throw an AssertionError on failure, so a nonzero exit or an exception means FAIL.");
    readme.push("");
    if (change) {
      readme.push("## Change request: " + change.prompt);
      readme.push("");
      readme.push(change.statement);
      readme.push("");
      readme.push("```sh");
      readme.push("mkdir -p out-change");
      readme.push(joinCommand(changeSources, "out-change"));
      changeRuns.forEach(function (command) {
        readme.push(command);
      });
      readme.push("```");
      readme.push("");
    }
    if (scenario.reproductionNote) {
      readme.push("## Reproduction note");
      readme.push("");
      readme.push(scenario.reproductionNote);
      readme.push("");
    }
    if (scenario.diagnosis) {
      readme.push("## Diagnosis");
      readme.push("");
      readme.push(scenario.diagnosis.prompt);
      readme.push("");
    }
    readme.push("## Reference solution");
    readme.push("");
    readme.push(scenario.referenceSolution ? "`reference/" + scenario.fileName + "` passes the base and change tests." : "This exercise has no reference solution.");
    readme.push("");
    readme.push("## Privacy and fallback");
    readme.push("");
    readme.push("On the page, your Java source and the tests stay in the browser. On first use the page fetches the CheerpJ runtime from the leaningtech CDN. This download is plain files for your local JDK.");
    readme.push("");
    readme.push("The local interview simulator can run the same scenario after `node interview-sim/server.mjs` and http://127.0.0.1:4321.");
    readme.push("");

    files.unshift({ name: "README.md", content: readme.join("\n") });
    return files;
  }

  function buildZip(scenario, when) {
    var files = buildFiles(scenario);
    var encoder = new TextEncoder();
    var stamp = dosDateTime(when || new Date());
    var localParts = [];
    var centralParts = [];
    var offset = 0;

    files.forEach(function (file) {
      var nameBytes = encoder.encode(file.name);
      var data = encoder.encode(file.content);
      var checksum = crc32(data);
      var local = new Uint8Array(30 + nameBytes.length);
      var localView = new DataView(local.buffer);
      localView.setUint32(0, 0x04034b50, true);
      localView.setUint16(4, 20, true);
      localView.setUint16(6, 0x0800, true);
      localView.setUint16(8, 0, true);
      localView.setUint16(10, stamp.time, true);
      localView.setUint16(12, stamp.date, true);
      localView.setUint32(14, checksum, true);
      localView.setUint32(18, data.length, true);
      localView.setUint32(22, data.length, true);
      localView.setUint16(26, nameBytes.length, true);
      localView.setUint16(28, 0, true);
      local.set(nameBytes, 30);

      var central = new Uint8Array(46 + nameBytes.length);
      var centralView = new DataView(central.buffer);
      centralView.setUint32(0, 0x02014b50, true);
      centralView.setUint16(4, 20, true);
      centralView.setUint16(6, 20, true);
      centralView.setUint16(8, 0x0800, true);
      centralView.setUint16(10, 0, true);
      centralView.setUint16(12, stamp.time, true);
      centralView.setUint16(14, stamp.date, true);
      centralView.setUint32(16, checksum, true);
      centralView.setUint32(20, data.length, true);
      centralView.setUint32(24, data.length, true);
      centralView.setUint16(28, nameBytes.length, true);
      centralView.setUint16(30, 0, true);
      centralView.setUint16(32, 0, true);
      centralView.setUint16(34, 0, true);
      centralView.setUint16(36, 0, true);
      centralView.setUint32(38, 0, true);
      centralView.setUint32(42, offset, true);
      central.set(nameBytes, 46);

      localParts.push(local, data);
      centralParts.push(central);
      offset += local.length + data.length;
    });

    var centralSize = centralParts.reduce(function (sum, part) {
      return sum + part.length;
    }, 0);
    var end = new Uint8Array(22);
    var endView = new DataView(end.buffer);
    endView.setUint32(0, 0x06054b50, true);
    endView.setUint16(8, files.length, true);
    endView.setUint16(10, files.length, true);
    endView.setUint32(12, centralSize, true);
    endView.setUint32(16, offset, true);

    var total = offset + centralSize + end.length;
    var output = new Uint8Array(total);
    var cursor = 0;
    localParts.concat(centralParts, [end]).forEach(function (part) {
      output.set(part, cursor);
      cursor += part.length;
    });
    return output;
  }

  function buildBlob(scenario) {
    return new Blob([buildZip(scenario)], { type: "application/zip" });
  }

  function download(scenario) {
    var blob = buildBlob(scenario);
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "live-" + scenario.id + ".zip";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  var api = {
    buildFiles: buildFiles,
    buildZip: buildZip,
    buildBlob: buildBlob,
    download: download
  };

  if (typeof global !== "undefined") global.LiveDownload = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
