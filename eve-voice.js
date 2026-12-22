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
  var callGen = 0; /* single-call: only the latest utterance may speak/end */
  function pauseMedia(){ try { document.querySelectorAll("audio,video").forEach(function(m){ if(!m.paused) m.pause(); }); } catch(e) {} }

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
    u.rate = Math.min(1, Math.max(0.8, (typeof opts.rate === "number") ? opts.rate : PROFILE.rate));
    u.pitch = (typeof opts.pitch === "number") ? opts.pitch : PROFILE.pitch;
    return u;
  }

  function speak(text, opts) {
    opts = opts || {};
    var sy = synth();
    if (!sy || typeof SpeechSynthesisUtterance === "undefined") return null;
    var gen = ++callGen;
    if (!opts.queue) sy.cancel(); /* new call replaces any speaking/queued call */
    pauseMedia(); /* Eve voice only: media never competes */
    var u = apply(new SpeechSynthesisUtterance(text), opts);
    if (opts.onstart) u.onstart = function(e){ if(gen===callGen) opts.onstart(e); };
    u.onend = function(e){ if(gen===callGen && opts.onend) opts.onend(e); };
    u.onerror = function(e){ if(gen===callGen && opts.onerror) opts.onerror(e); };
    sy.speak(u);
    return u;
  }

  /* Warm the voice list early; browsers fill it asynchronously. */
  var sy = synth();
  if (sy) {
    pick();
    if (typeof sy.addEventListener === "function") {
      sy.addEventListener("voiceschanged", pick);
    }
  }

  function stop(){ callGen++; var sy=synth(); if(sy) sy.cancel(); pauseMedia(); }
  function speaking(){ var sy=synth(); return !!(sy && (sy.speaking || sy.pending)); }
  var api = { profile: PROFILE, pick: pick, apply: apply, speak: speak, stop: stop, speaking: speaking, pauseMedia: pauseMedia, score: score };
  if (root) root.EveVoice = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
