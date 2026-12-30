/* eve-voice.js — Eve voice only, live AI voice. Dec 23 2026; iPhone playback fix Dec 30 2026.
   Robert's order: "do not use the system voice."
   Eve speaks through the eve-live-ai Worker (Workers AI TTS, asteria —
   warm female) as audio. The device/system voice is never used: if the
   live voice is unavailable, Eve's words stay on screen and onend fires
   so callers never hang. One call at a time; a new call replaces the old
   unless opts.queue. Long text is chunked and played in order.
   Spanish (opts.lang es*) routes to the Worker's Spanish voice. */
(function (root) {
  "use strict";
  var ENDPOINT = (root && root.EVE_AI_ENDPOINT) || "https://eve-live-ai.pianomanuel.workers.dev";
  var PROFILE = { name: "Eve", description: "Warm, smooth, medium-pitched, calm — Eve, First Officer (live AI voice)", lang: "en-US", rate: 0.94, pitch: 1.02 };
  var callGen = 0, audio = null, queue = [], playing = false, paused = false, currentOpts = null;
  /* iPhone Safari only allows play() started inside the tap itself.
     Eve's voice arrives after an async fetch, so one persistent audio
     element is primed synchronously in the tap and reused for every
     fetched chunk; a fresh Audio() after fetch is silently blocked. */
  var SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
  function element() {
    if (!audio) {
      audio = new Audio();
      audio.setAttribute("playsinline", "");
      audio.preload = "auto";
    }
    return audio;
  }
  function prime() {
    try {
      var a = element();
      if (!playing && a.paused) {
        a.src = SILENT;
        var p = a.play();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
    return true;
  }

  function pauseMedia() { try { document.querySelectorAll("audio,video").forEach(function (m) { if (m !== audio && !m.paused) m.pause(); }); } catch (e) {} }
  function chunks(text) {
    var parts = String(text || "").replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
    var out = [], cur = "";
    parts.forEach(function (p) {
      if ((cur + " " + p).trim().length > 500 && cur) { out.push(cur.trim()); cur = p; }
      else cur = (cur + " " + p).trim();
    });
    if (cur) out.push(cur);
    return out.length ? out : [String(text || "")];
  }
  function finish(gen, err) {
    playing = false; paused = false;
    var opts = currentOpts; currentOpts = null;
    if (gen !== callGen || !opts) return;
    if (err && opts.onerror) opts.onerror(err);
    else if (opts.onend) opts.onend();
  }
  function playNext(gen) {
    if (gen !== callGen) return;
    var item = queue.shift();
    if (!item) { finish(gen); return; }
    fetch(ENDPOINT + "/speak", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: item.text, lang: item.lang })
    }).then(function (r) {
      if (!r.ok) throw new Error("voice_" + r.status);
      return r.blob();
    }).then(function (blob) {
      if (gen !== callGen) return;
      var url = URL.createObjectURL(blob);
      audio = element();
      audio.src = url;
      audio.playbackRate = Math.min(1.05, Math.max(0.8, item.rate || PROFILE.rate)) / 0.94;
      audio.onended = function () { URL.revokeObjectURL(url); if (gen === callGen) playNext(gen); };
      audio.onerror = function () { URL.revokeObjectURL(url); finish(gen, new Error("audio_error")); };
      if (paused) return; /* paused while fetching: resume() starts it */
      var p = audio.play();
      if (p && p.catch) p.catch(function (e) { finish(gen, e); });
    }).catch(function (e) { finish(gen, e); });
  }
  function speak(text, opts) {
    opts = opts || {};
    if (!text) return null;
    prime(); /* inside the tap: unlocks iPhone audio before fetch */
    if (!opts.queue) stop();
    var gen = opts.queue && playing ? callGen : ++callGen;
    pauseMedia();
    currentOpts = opts;
    var lang = opts.lang || PROFILE.lang;
    chunks(text).forEach(function (c) { queue.push({ text: c, lang: lang, rate: opts.rate }); });
    if (!playing) {
      playing = true; paused = false;
      if (opts.onstart) opts.onstart();
      playNext(gen);
    }
    return { live: true, backend: "workers-ai-tts" };
  }
  function stop() {
    callGen++; queue = []; playing = false; paused = false; currentOpts = null;
    if (audio) { try { audio.pause(); } catch (e) {} }
    pauseMedia();
  }
  function pause() { if (playing) { paused = true; if (audio) audio.pause(); } }
  function resume() { if (paused) { paused = false; if (audio) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } } }
  function speaking() { return playing && !paused; }
  var api = { profile: PROFILE, speak: speak, stop: stop, pause: pause, resume: resume, speaking: speaking, pauseMedia: pauseMedia, endpoint: ENDPOINT, systemVoice: false, prime: prime };
  if (root) root.EveVoice = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
