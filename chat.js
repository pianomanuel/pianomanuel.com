/* Eve chat + Listen — fixed Dec 19, 2026 (KAN-424).
   Knowledge-first answers from knowledge.json (public-safe).
   Speaks replies via EveVoice (preferred warm female voice) on user gesture.
   Persists conversation in localStorage so it survives navigation/reload.
   Optional free-model endpoint: set window.EVE_MODEL_ENDPOINT (never a key in client). */
(function () {
  "use strict";
  var STORAGE_KEY = "uss.chat.v1";
  var TRACKS = [
    ["Prologue — The Ship Remembers", ""],
    ["Chapter 1 — One Memory at a Time", ""],
    ["Chapter 2 — The Captain Takes the Bridge", ""],
    ["Chapter 3 — Eve, First Officer", ""],
    ["Chapter 4 — Signals from Comms", ""],
    ["Chapter 5 — The Science of What Remains", ""],
    ["Chapter 6 — Engineering Keeps the Light", ""],
    ["Chapter 7 — Helm, Setting a Course", ""],
    ["Chapter 8 — Life Support", ""],
    ["Chapter 9 — The Long Watch", ""],
    ["Chapter 10 — Letters Home", ""],
    ["Chapter 11 — Shields Up", ""],
    ["Chapter 12 — Warp", ""],
    ["Chapter 13 — The Sound of the Ship", ""],
    ["Epilogue — Audience of One", ""]
  ];
  var AUDIO_BASE = ""; /* locked */
  var chunks = [];
  var log = document.getElementById("chatLog");
  var form = document.getElementById("chatForm");
  var input = document.getElementById("chatInput");
  var player = document.getElementById("player");
  var nowPlaying = document.getElementById("nowPlaying");

  function loadHistory() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { return []; }
  }
  function saveHistory(hist) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(hist.slice(-40))); } catch (e) {}
  }
  function say(who, text, speak) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = (who === "eve" ? "Eve: " : "You: ") + text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
    var hist = loadHistory();
    hist.push({ who: who, text: text, t: Date.now() });
    saveHistory(hist);
    if (speak && who === "eve" && window.EveVoice && EveVoice.speak) {
      EveVoice.speak(text);
    }
  }
  function restore() {
    var hist = loadHistory();
    if (!hist.length) return false;
    hist.forEach(function (m) {
      var div = document.createElement("div");
      div.className = "msg " + m.who;
      div.textContent = (m.who === "eve" ? "Eve: " : "You: ") + m.text;
      log.appendChild(div);
    });
    log.scrollTop = log.scrollHeight;
    return true;
  }
  function playTrack(i) {
    if (window.HARD_LOCK && !window.HARD_LOCK.require()) return "locked";
    if (!AUDIO_BASE || !TRACKS[i][1]) return "unwired";
    player.src = AUDIO_BASE + TRACKS[i][1];
    nowPlaying.textContent = "Now playing: " + TRACKS[i][0];
    player.play();
    return true;
  }
  function playReply(i) {
    var r = playTrack(i);
    if (r === true) return "Playing " + TRACKS[i][0] + ".";
    if (r === "locked") return "Listen is locked, Captain — unlock the 18+ gate with your passcode first, then ask me again.";
    return "That track isn't wired for playback on this page yet, Captain — nothing is playing. The track list below shows all fifteen chapters.";
  }
  function renderTracks() {
    var list = document.getElementById("trackList");
    TRACKS.forEach(function (t, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "track"; b.textContent = t[0];
      b.addEventListener("click", function () { playTrack(i); });
      list.appendChild(b);
    });
  }
  function retrieve(q) {
    var words = q.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\s+/)
      .filter(function (w) { return w.length > 2; });
    var scored = chunks.map(function (c) {
      var hay = (c.volume + " " + c.text).toLowerCase(), s = 0;
      words.forEach(function (w) { if (hay.indexOf(w) !== -1) s++; });
      return { c: c, s: s };
    }).filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 2);
    return scored;
  }
  function answer(q) {
    var lower = q.toLowerCase();
    if (/\bplay\b/.test(lower)) {
      var stop = { the:1, a:1, an:1, of:1, at:1, to:1, one:1, chapter:1, play:1, please:1 };
      var words = lower.replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (w) { return w && !stop[w]; });
      var best = -1, bestScore = 0;
      TRACKS.forEach(function (t, i) {
        var titleWords = t[0].toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
          .filter(function (w) { return w && !stop[w]; });
        var score = 0;
        words.forEach(function (w) { if (titleWords.indexOf(w) !== -1) score++; });
        if (score > bestScore) { bestScore = score; best = i; }
      });
      if (best !== -1) return playReply(best);
      if (/\bplay\s*(the\s*)?(prologue)?\s*$/.test(lower.trim())) return playReply(0);
      return "Which chapter, Captain? Name it — for example \u201Cplay Warp\u201D or \u201Cplay the prologue.\u201D";
    }
    var hits = retrieve(q);
    if (!hits.length) return "I don't have that in the ship's public record yet. Ask me about the mission, the crew, the Bridge, Listen, or the app.";
    return hits.map(function (h) { return h.c.text; }).join("\n\n") +
      "\n\n— from " + hits[0].c.volume;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim(); if (!q) return;
    input.value = "";
    say("you", q, false);
    knowledgeReady.then(function () { respond(q); });
  });
  function respond(q) {
    if (window.EVE_MODEL_ENDPOINT) {
      var hits = retrieve(q);
      fetch(window.EVE_MODEL_ENDPOINT, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, context: hits.map(function (h) { return h.c.text; }) })
      }).then(function (r) { return r.json(); })
        .then(function (d) { say("eve", d.answer || answer(q), true); })
        .catch(function () { say("eve", answer(q), true); });
    } else {
      say("eve", answer(q), true);
    }
  }
  var knowledgeReady = fetch("knowledge.json").then(function (r) { return r.json(); })
    .then(function (d) {
      chunks = d.chunks;
      if (!restore()) {
        say("eve", "Welcome aboard. I carry the ship's knowledge from the start — mission, crew, Bridge, Listen, the app. Ask, or say \u201Cplay the prologue.\u201D", false);
      }
    }).catch(function () {
      if (!restore()) say("eve", "Knowledge pack failed to load; Listen still works below.", false);
    });
  renderTracks();
})();
