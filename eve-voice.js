/* eve-voice.js — Eve is the ship's default voice (USS-NIMITZ-FURY v16.12.0)
   Robert's order, Dec 16, 2026: "now use it as default on the ship."
   The voice he chose for Eve: warm, smooth, medium-pitched, calm and
   professional, at a moderate pace. A web page cannot carry that exact
   voice, so every English utterance on the ship picks the closest voice
   the visitor's own device offers — a warm female en-US voice first,
   never the device's bare default when a closer match exists — and
   speaks at Eve's pace. Spanish on the Languages floor keeps its own
   Spanish voice; this module only defaults English.
   Public deck only. Nothing is recorded or sent anywhere. */
(function (root) {
  "use strict";

  var PROFILE = {
    name: "Eve",
    description: "Warm, smooth, medium-pitched, calm — Eve, First Officer",
    lang: "en-US",
    rate: 0.94,  /* Eve's pace: unhurried, with room in the pauses */
    pitch: 1.02
  };

  /* Closest device matches to Eve, best first (macOS/iOS, Windows, Chrome). */
  var PREFERRED = [
    "Samantha", "Microsoft Aria", "Aria", "Microsoft Jenny", "Jenny",
    "Microsoft Zira", "Zira", "Google US English", "Karen", "Moira",
    "Tessa", "Fiona", "Serena", "Allison", "Ava", "Susan", "Catherine",
    "Female"
  ];
  /* Never Eve: clearly male device voices. */
  var AVOID = /\b(david|daniel|alex|fred|george|james|mark|christopher|eric|guy|ryan|brian|arthur|male)\b/i;

  var cached = null;

  function synth() {
    return (root && "speechSynthesis" in root) ? root.speechSynthesis : null;
  }

  function score(voice) {
    if (!voice) return -Infinity;
    var name = voice.name || "";
    var lang = (voice.lang || "").replace("_", "-");
    if (AVOID.test(name) && !/female/i.test(name)) return -Infinity;
    var s = 0;
    if (/^en-US/i.test(lang)) s += 50;
    else if (/^en/i.test(lang)) s += 30;
    else return -Infinity; /* Eve defaults English only */
    for (var i = 0; i < PREFERRED.length; i++) {
      if (name.indexOf(PREFERRED[i]) !== -1) { s += 100 - i * 4; break; }
    }
    if (/female/i.test(name)) s += 40;
    if (/natural|neural|premium|enhanced/i.test(name)) s += 10;
    if (voice.localService) s += 5;
    if (voice.default) s += 2; /* a tiebreak only — never the bare default by itself */
    return s;
  }

  function pick() {
    var sy = synth();
    if (!sy) return null;
    var voices = sy.getVoices() || [];
    var best = null, bestScore = -Infinity;
    for (var i = 0; i < voices.length; i++) {
      var s = score(voices[i]);
      if (s > bestScore) { bestScore = s; best = voices[i]; }
    }
    if (best) cached = best;
    return best || cached;
  }

  /* Apply Eve to an utterance. opts may carry a crew member's own
     rate/pitch — her voice stays the ship default, her pace her own. */
  function apply(u, opts) {
    opts = opts || {};
    var v = pick();
    if (v) u.voice = v;
    u.lang = (v && v.lang) || PROFILE.lang;
    u.rate = (typeof opts.rate === "number") ? opts.rate : PROFILE.rate;
    u.pitch = (typeof opts.pitch === "number") ? opts.pitch : PROFILE.pitch;
    return u;
  }

  /* Eve voice ONLY (Robert, Dec 22 2026): pause every track before
     Eve speaks, snapshot for audio backout, never a competing voice. */
  function pauseTracks() {
    try {
      if (root.ShipAudioBackout && root.ShipAudioBackout.beforeEve) {
        root.ShipAudioBackout.beforeEve(); return;
      }
    } catch (e) {}
    try {
      var els = root.document.querySelectorAll("audio,video");
      for (var i = 0; i < els.length; i++) { try { els[i].pause(); } catch (e) {} }
    } catch (e) {}
  }

  function speak(text, opts) {
    opts = opts || {};
    var sy = synth();
    if (!sy || typeof SpeechSynthesisUtterance === "undefined") return null;
    pauseTracks();
    if (!opts.queue) sy.cancel();
    var u = apply(new SpeechSynthesisUtterance(text), opts);
    if (opts.onstart) u.onstart = opts.onstart;
    if (opts.onend) u.onend = opts.onend;
    if (opts.onerror) u.onerror = opts.onerror;
    sy.speak(u);
    return u;
  }

  function stop() { var sy = synth(); if (sy) try { sy.cancel(); } catch (e) {} }

  /* Sole-route guard: ANY English utterance anywhere on the ship is
     re-voiced as Eve and tracks pause first — no bare system/default
     voice, no crew pitch variants. Spanish lessons keep Spanish. */
  (function guard() {
    var sy = synth();
    if (!sy || sy.__eveOnly) return;
    var orig = sy.speak.bind(sy);
    sy.speak = function (u) {
      try {
        if (u && !/^es/i.test(u.lang || "")) {
          pauseTracks();
          var rate = (typeof u.rate === "number" && u.rate > 0) ? u.rate : PROFILE.rate;
          apply(u, { rate: Math.min(1, Math.max(0.8, rate)), pitch: PROFILE.pitch });
        }
      } catch (e) {}
      return orig(u);
    };
    try { sy.__eveOnly = true; } catch (e) {}
  })();

  /* Warm the voice list early; browsers fill it asynchronously. */
  var sy = synth();
  if (sy) {
    pick();
    if (typeof sy.addEventListener === "function") {
      sy.addEventListener("voiceschanged", pick);
    }
  }

  var api = { profile: PROFILE, pick: pick, apply: apply, speak: speak, stop: stop, pauseTracks: pauseTracks, score: score };
  if (root) root.EveVoice = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
