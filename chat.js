/* Eve chat + Listen — staged Dec 15, 2026. Knowledge-first: answers from
   knowledge.json (ship wiki Vols 0-8, public-safe). Optional free-model
   endpoint: set window.EVE_MODEL_ENDPOINT to a server proxy URL (never a
   key in client code). Without it, retrieval answers run fully on-device. */
(function () {
  "use strict";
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

  function say(who, text) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = (who === "eve" ? "Eve: " : "You: ") + text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
  function playTrack(i) { if(window.HARD_LOCK&&!window.HARD_LOCK.require())return; if(!AUDIO_BASE||!TRACKS[i][1])return;
    player.src = AUDIO_BASE + TRACKS[i][1];
    nowPlaying.textContent = "Now playing: " + TRACKS[i][0];
    player.play();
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
    for (var i = 0; i < TRACKS.length; i++) {
      var key = TRACKS[i][0].toLowerCase().split("—")[1].trim();
      if (lower.indexOf("play") !== -1 && lower.indexOf(key.split(" ")[0]) !== -1) {
        playTrack(i); return "Playing " + TRACKS[i][0] + ".";
      }
    }
    if (lower.indexOf("play") !== -1) { playTrack(0); return "Playing the prologue."; }
    var hits = retrieve(q);
    if (!hits.length) return "I don't have that in the ship's public record yet. Ask me about the mission, the crew, the Bridge, Listen, or the app.";
    return hits.map(function (h) { return h.c.text; }).join("\n\n") +
      "\n\n— from " + hits[0].c.volume;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim(); if (!q) return;
    input.value = ""; say("you", q);
    if (window.EVE_MODEL_ENDPOINT) {
      var hits = retrieve(q);
      fetch(window.EVE_MODEL_ENDPOINT, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, context: hits.map(function (h) { return h.c.text; }) })
      }).then(function (r) { return r.json(); })
        .then(function (d) { say("eve", d.answer || answer(q)); })
        .catch(function () { say("eve", answer(q)); });
    } else { say("eve", answer(q)); }
  });
  fetch("knowledge.json").then(function (r) { return r.json(); })
    .then(function (d) {
      chunks = d.chunks;
      say("eve", "Welcome aboard. I carry the ship's knowledge from the start — mission, crew, Bridge, Listen, the app. Ask, or say \u201Cplay the prologue.\u201D");
    }).catch(function () { say("eve", "Knowledge pack failed to load; Listen still works below."); });
  renderTracks();
})();
