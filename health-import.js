/* health-import.js — client-side import of PDF, text, and Office exports.
   Synthetic sample only in this public repo. Anonymize in the browser.
   Nothing is sent to a server. */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  function anonymize(text) {
    return String(text || "")
      .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]")
      .replace(/\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g, "[phone]")
      .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[id]")
      .replace(/\b(?:MRN|mrn|record)\s*[:#]?\s*[A-Z0-9-]{4,}\b/g, "[record]")
      .replace(/\b(?:DOB|dob|born)\s*[:#]?\s*\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}\b/g, "[birth-date]")
      .replace(/\b(?:Patient|Name)\s*:\s*[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+\b/g, "Patient: [name]");
  }

  function statsFrom(text) {
    var lines = String(text || "").split(/\r?\n/).filter(function (l) { return l.trim(); });
    var dates = String(text || "").match(/\b20\d{2}-\d{2}-\d{2}\b/g) || [];
    var visits = lines.filter(function (l) { return /visit|follow-up|lab/i.test(l); }).length;
    var sleep = [];
    lines.forEach(function (l) {
      var m = l.match(/Hours slept\s+(\d+(?:\.\d+)?)/i);
      if (m) sleep.push(Number(m[1]));
    });
    var avgSleep = sleep.length ? (sleep.reduce(function (a, b) { return a + b; }, 0) / sleep.length) : null;
    return {
      lines: lines.length,
      words: String(text || "").trim().split(/\s+/).filter(Boolean).length,
      dates: dates.length,
      visits: visits,
      avgSleep: avgSleep,
      history: lines.filter(function (l) { return /\b20\d{2}-\d{2}-\d{2}\b/.test(l); })
    };
  }

  function lifestyleNotes(text) {
    var notes = [];
    var t = String(text || "");
    if (/2:10 AM|late walk|odd place/i.test(t)) {
      notes.push("One late outing sits apart from the usual morning walks. Worth a calm look, not a worry.");
    }
    if (/Hours slept\s+3\b/.test(t)) {
      notes.push("One night of sleep is much shorter than the other nights in this sample.");
    }
    if (!notes.length) notes.push("No odd lifestyle notes stood out in this text.");
    return notes;
  }

  function inflateRaw(bytes) {
    if (typeof DecompressionStream === "undefined") {
      return Promise.reject(new Error("This browser cannot unpack Office files."));
    }
    var ds = new DecompressionStream("deflate-raw");
    var stream = new Blob([bytes]).stream().pipeThrough(ds);
    return new Response(stream).arrayBuffer().then(function (buf) { return new Uint8Array(buf); });
  }

  function u16(view, off) { return view.getUint16(off, true); }
  function u32(view, off) { return view.getUint32(off, true); }

  function unzip(buf) {
    var view = new DataView(buf);
    var bytes = new Uint8Array(buf);
    var files = {};
    var i = 0;
    var jobs = [];
    while (i + 30 < bytes.length) {
      if (u32(view, i) !== 0x04034b50) break;
      var method = u16(view, i + 8);
      var comp = u32(view, i + 18);
      var nameLen = u16(view, i + 26);
      var extra = u16(view, i + 28);
      var name = new TextDecoder().decode(bytes.subarray(i + 30, i + 30 + nameLen));
      var start = i + 30 + nameLen + extra;
      var slice = bytes.subarray(start, start + comp);
      (function (fileName, methodId, data) {
        if (methodId === 0) {
          files[fileName] = Promise.resolve(data);
        } else if (methodId === 8) {
          files[fileName] = inflateRaw(data);
        } else {
          files[fileName] = Promise.reject(new Error("Unsupported zip method"));
        }
        jobs.push(files[fileName]);
      })(name, method, slice);
      i = start + comp;
    }
    return Promise.all(jobs).then(function () {
      var out = {};
      var names = Object.keys(files);
      return names.reduce(function (p, name) {
        return p.then(function () {
          return files[name].then(function (data) {
            out[name] = new TextDecoder().decode(data);
          });
        });
      }, Promise.resolve()).then(function () { return out; });
    });
  }

  function xmlText(xml) {
    return String(xml || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }

  function pdfText(buf) {
    var raw = new TextDecoder("latin1").decode(new Uint8Array(buf));
    var chunks = [];
    raw.replace(/\((?:\\.|[^\\)])*\)/g, function (m) {
      chunks.push(m.slice(1, -1).replace(/\\n/g, "\n").replace(/\\\(/g, "(").replace(/\\\)/g, ")"));
      return m;
    });
    return chunks.join(" ").trim() || raw.replace(/[^\x09\x0a\x0d\x20-\x7e]/g, " ").replace(/\s+/g, " ").trim();
  }

  function readFile(file) {
    var name = (file.name || "").toLowerCase();
    return file.arrayBuffer().then(function (buf) {
      if (name.endsWith(".txt") || file.type === "text/plain") {
        return new TextDecoder().decode(buf);
      }
      if (name.endsWith(".pdf") || file.type === "application/pdf") {
        return pdfText(buf);
      }
      if (name.endsWith(".docx") || name.endsWith(".xlsx")) {
        return unzip(buf).then(function (files) {
          if (name.endsWith(".docx")) return xmlText(files["word/document.xml"] || "");
          var shared = xmlText(files["xl/sharedStrings.xml"] || "");
          var sheet = xmlText(files["xl/worksheets/sheet1.xml"] || "");
          return (shared + "\n" + sheet).trim();
        });
      }
      throw new Error("Please choose a PDF, text, Word, or Excel file.");
    });
  }

  function show(text, source) {
    var clean = anonymize(text);
    var stats = statsFrom(clean);
    $("healthOut").hidden = false;
    $("healthSource").textContent = source;
    $("healthHistory").textContent = stats.history.join("\n") || "No dated history lines found.";
    $("healthStats").textContent =
      "Lines: " + stats.lines +
      " · Words: " + stats.words +
      " · Dated lines: " + stats.dates +
      " · Visit-like lines: " + stats.visits +
      (stats.avgSleep != null ? " · Average sleep hours: " + stats.avgSleep.toFixed(1) : "");
    $("healthNotes").textContent = lifestyleNotes(clean).join(" ");
    $("healthPreview").textContent = clean.slice(0, 4000);
    $("healthStatus").textContent = "Read on this device only. Names and contact details are hidden before display.";
  }

  function loadSample() {
    if (!window.ShipDB) return;
    window.ShipDB.read("health-sample").then(function (text) {
      show(text, "Synthetic sample file");
    }).catch(function () {
      $("healthStatus").textContent = "The sample file could not load.";
    });
  }

  function init() {
    $("loadSample").addEventListener("click", loadSample);
    $("healthFile").addEventListener("change", function () {
      var file = $("healthFile").files && $("healthFile").files[0];
      if (!file) return;
      $("healthStatus").textContent = "Reading " + file.name + " on this device.";
      readFile(file).then(function (text) {
        show(text, file.name);
      }).catch(function (err) {
        $("healthStatus").textContent = err.message || "That file could not be read.";
      });
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
