/* Eve Narrate — Listen Room, Dec 23 2026; four-fix Dec 25 2026.
   Eve reads Robert's own words back slowly, paragraph by paragraph,
   one voice only through ShipMedia (single driver). The words are sent
   to Eve's live voice service so she can speak them; this page does
   not store them. Private collection titles/media never load here.
   Advance is by the voice call's own onend, never by polling for
   silence: another voice action interrupting narration replaces the
   call, its onend never fires, and the paragraph is not skipped. */
(function () {
  "use strict";
  var queue = [], idx = 0, paused = false, onState = null, gen = 0, breathe = null;

  function chunk(text) {
    var paras = String(text || "").split(/\n\s*\n/).map(function (p) { return p.trim(); }).filter(Boolean);
    var out = [];
    paras.forEach(function (p) {
      while (p.length > 550) {
        var cut = p.lastIndexOf(". ", 550);
        if (cut < 200) cut = p.lastIndexOf(" ", 550);
        if (cut < 200) cut = 550;
        out.push(p.slice(0, cut + 1).trim());
        p = p.slice(cut + 1).trim();
      }
      if (p) out.push(p);
    });
    return out;
  }
  function state(s) { if (onState) onState(s, idx, queue.length); }
  function speakCurrent(myGen) {
    if (myGen !== gen) return;
    if (idx >= queue.length) { queue = []; idx = 0; state("done"); return; }
    state("reading");
    var advanced = false;
    var opts = {
      rate: 0.88,
      onend: function () {
        if (advanced || myGen !== gen) return;
        advanced = true;
        idx++;
        if (idx < queue.length) breathe = setTimeout(function () { speakCurrent(myGen); }, 700);
        else { queue = []; idx = 0; state("done"); }
      },
      onerror: function () {
        if (advanced || myGen !== gen) return;
        advanced = true;
        state("unavailable");
      }
    };
    var ok = window.ShipMedia && ShipMedia.speak
      ? ShipMedia.speak(queue[idx], opts)
      : (window.EveVoice && EveVoice.speak(queue[idx], opts));
    if (!ok) state("unavailable");
  }
  function narrate(text, cb) {
    onState = cb || null;
    queue = chunk(text); idx = 0; paused = false;
    var myGen = ++gen;
    clearTimeout(breathe);
    if (!queue.length) { state("empty"); return false; }
    speakCurrent(myGen);
    return true;
  }
  function pause() {
    if (!queue.length || paused) return false;
    if (window.EveVoice && EveVoice.pause) EveVoice.pause();
    else if ("speechSynthesis" in window && speechSynthesis.speaking) speechSynthesis.pause();
    else return false;
    paused = true; state("paused"); return true;
  }
  function resume() {
    if (!paused) return false;
    if (window.EveVoice && EveVoice.resume) EveVoice.resume();
    else if ("speechSynthesis" in window && speechSynthesis.paused) speechSynthesis.resume();
    else return false;
    paused = false; state("reading"); return true;
  }
  function stop() {
    gen++; clearTimeout(breathe); queue = []; idx = 0; paused = false;
    if (window.ShipMedia && ShipMedia.stopAll) ShipMedia.stopAll();
    else if (window.EveVoice && EveVoice.stop) EveVoice.stop();
  }
  var api = { narrate: narrate, pause: pause, resume: resume, stop: stop, chunk: chunk,
              progress: function () { return { at: idx, of: queue.length, paused: paused }; } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof window !== "undefined") window.EveNarrate = api;
})();
