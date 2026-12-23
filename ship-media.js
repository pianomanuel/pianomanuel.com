/* ShipMedia — one elegant manager for her voice, ears, and eyes.
   The ship is a lady: one call at a time, never competing with herself.
   - speak(): stops listening first, Eve voice only, pauses media.
   - listen(): singleton SpeechRecognition; a new request replaces the old.
   - camera()/micStream(): singleton getUserMedia promise+stream, reused,
     released on stopAll()/pagehide. No redundant permission prompts.
   - stopAll(): voice, listening, camera, mic — all quiet. */
(function () {
  "use strict";
  var rec = null, recGen = 0, camP = null, camS = null, micP = null, micS = null;
  function pauseMedia() { document.querySelectorAll("audio,video").forEach(function (m) { try { m.pause(); } catch (e) {} }); }
  function stopListening() { recGen++; if (rec) { try { rec.abort(); } catch (e) {} rec = null; } }
  function speak(text, opts) {
    stopListening();
    if (window.EveVoice && EveVoice.speak) return EveVoice.speak(text, opts || {});
    pauseMedia();
    if (!("speechSynthesis" in window)) return false;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); u.rate = 0.92; u.pitch = 1.02;
    var v = speechSynthesis.getVoices().find(function (x) { return /female|samantha|zira|aria|jenny/i.test(x.name); });
    if (v) u.voice = v;
    speechSynthesis.speak(u); return true;
  }
  function listen(onText, onError) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return false;
    stopListening(); /* replace, never stack */
    if (window.EveVoice && EveVoice.stop) EveVoice.stop();
    else if ("speechSynthesis" in window) speechSynthesis.cancel();
    pauseMedia();
    var gen = ++recGen, r = new SR(); rec = r;
    r.lang = "en-US"; r.interimResults = false;
    r.onresult = function (ev) { if (gen === recGen && onText) onText(ev.results[0][0].transcript); };
    r.onerror = function (e) { if (gen === recGen && onError) onError(e); };
    r.onend = function () { if (rec === r) rec = null; };
    try { r.start(); } catch (e) { rec = null; return false; }
    return true;
  }
  function stream(kind) {
    var isCam = kind === "camera";
    if (isCam ? camP : micP) return isCam ? camP : micP; /* reuse in-flight/live */
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.reject(new Error("mediaDevices unavailable"));
    var p = navigator.mediaDevices.getUserMedia(isCam ? { video: true, audio: false } : { audio: true, video: false })
      .then(function (s) { if (isCam) camS = s; else micS = s; return s; })
      .catch(function (e) { if (isCam) camP = null; else micP = null; throw e; });
    if (isCam) camP = p; else micP = p;
    return p;
  }
  function release(kind) {
    var s = kind === "camera" ? camS : micS;
    if (s) s.getTracks().forEach(function (t) { try { t.stop(); } catch (e) {} });
    if (kind === "camera") { camS = null; camP = null; } else { micS = null; micP = null; }
  }
  function stopAll() {
    stopListening();
    if (window.EveVoice && EveVoice.stop) EveVoice.stop();
    else if ("speechSynthesis" in window) speechSynthesis.cancel();
    pauseMedia(); release("camera"); release("mic");
  }
  window.addEventListener("pagehide", stopAll);
  window.ShipMedia = {
    speak: speak, listen: listen, stopListening: stopListening, stopAll: stopAll,
    camera: function () { return stream("camera"); },
    micStream: function () { return stream("mic"); },
    releaseCamera: function () { release("camera"); },
    releaseMic: function () { release("mic"); },
    state: function () { return { listening: !!rec, camera: !!camS, mic: !!micS, speaking: ("speechSynthesis" in window) && speechSynthesis.speaking }; }
  };
})();
