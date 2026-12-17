/* listen-story.js — private story on the Listen deck only (v16.19.0).
   Dec 16 2026, Robert's order. The story ships encoded, never
   plaintext: no title or text appears in public source. Decoded and
   rendered only after the gate.js 18+ + Captain passcode unlock,
   inside the Listen page. Same honest limit as the encoded track
   files in gate.js: obfuscation, not encryption — a determined
   view-source reader could decode it; true privacy needs an edge
   lock / backend. Nothing here autoplays; read-aloud is tap-only. */
(function () {
  "use strict";
  var ENC =
    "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";
  var KEY = "USS-NIMITZ-FURY-gate";
  function decode() {
    var bin = atob(ENC);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length);
    }
    return JSON.parse(new TextDecoder("utf-8").decode(bytes));
  }
  function unlocked() {
    return !!(window.HARD_LOCK && window.HARD_LOCK.unlocked && window.HARD_LOCK.unlocked());
  }
  var section, bodyEl, revealed = false;
  function stopSpeaking() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }
  function closeStory() {
    stopSpeaking();
    revealed = false;
    if (bodyEl) bodyEl.innerHTML = "";
    renderLocked();
  }
  function readAloud(story) {
    if (!unlocked()) { if (window.HARD_LOCK) window.HARD_LOCK.require(); return; }
    stopSpeaking();
    story.paras.forEach(function (p, idx) {
      var opts = { queue: idx > 0, rate: 0.82 };
      if (window.EveVoice && window.EveVoice.speak) {
        window.EveVoice.speak(p, opts);
      } else if ("speechSynthesis" in window) {
        var u = new SpeechSynthesisUtterance(p);
        u.rate = 0.82;
        window.speechSynthesis.speak(u);
      }
    });
  }
  function renderLocked() {
    bodyEl.innerHTML =
      '<p style="color:var(--muted,#b8a888)">NSFW \u00b7 18+ \u00b7 private. ' +
      'This story opens only after the Listen unlock above.</p>';
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-3d-gold";
    btn.textContent = "Unlock to read";
    btn.addEventListener("click", function () {
      if (unlocked()) reveal();
      else if (window.HARD_LOCK) window.HARD_LOCK.require();
    });
    bodyEl.appendChild(btn);
  }
  function reveal() {
    if (revealed || !unlocked()) return;
    revealed = true;
    var story = decode();
    bodyEl.innerHTML = "";
    var label = document.createElement("p");
    label.textContent = "NSFW \u00b7 18+ \u00b7 PRIVATE \u2014 gated Listen only";
    label.style.cssText = "color:var(--gold,#c9a227);letter-spacing:.08em;font-size:.85rem";
    bodyEl.appendChild(label);
    var h = document.createElement("h3");
    h.textContent = story.title;
    bodyEl.appendChild(h);
    story.paras.forEach(function (p) {
      var el = document.createElement("p");
      el.textContent = p;
      el.style.cssText = "line-height:1.75;margin:0 0 1.1em";
      bodyEl.appendChild(el);
    });
    var row = document.createElement("div");
    row.className = "btn-row";
    var read = document.createElement("button");
    read.type = "button"; read.className = "btn btn-3d-gold";
    read.textContent = "Read aloud";
    read.addEventListener("click", function () { readAloud(story); });
    var stop = document.createElement("button");
    stop.type = "button"; stop.className = "btn ghost btn-3d-ghost";
    stop.textContent = "Stop";
    stop.addEventListener("click", stopSpeaking);
    var close = document.createElement("button");
    close.type = "button"; close.className = "btn ghost btn-3d-ghost";
    close.textContent = "Close story";
    close.addEventListener("click", closeStory);
    row.appendChild(read); row.appendChild(stop); row.appendChild(close);
    bodyEl.appendChild(row);
  }
  function mount() {
    var page = document.getElementById("page-listen");
    if (!page || document.getElementById("privateStory")) return;
    section = document.createElement("section");
    section.id = "privateStory";
    section.className = "panel-3d";
    section.style.cssText = "padding:1.2rem 1.4rem;margin:1.6rem 0";
    section.setAttribute("aria-label", "Private story, adults only");
    var h = document.createElement("h3");
    h.textContent = "Private Story";
    section.appendChild(h);
    bodyEl = document.createElement("div");
    section.appendChild(bodyEl);
    var group = document.getElementById("groupArea");
    if (group && group.parentNode === page) page.insertBefore(section, group.nextSibling);
    else page.appendChild(section);
    if (unlocked()) reveal(); else renderLocked();
  }
  document.addEventListener("hardlock-unlocked", function () {
    if (section) reveal();
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else mount();
})();
