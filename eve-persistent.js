/* Eve dock — no persistence (Dec 21 2026, Robert's order).
   The popup menu no longer remembers anything: stored menu state is
   deleted on load, the panel always starts closed, and nothing is
   written back. Navigation links stay. Also: on the Talk to Eve page
   Eve's spoken replies require the 18+ passcode gate first, and the
   Listen story buttons unlock-then-open instead of only scrolling. */
(function () {
  "use strict";
  try { localStorage.removeItem("uss.eve.v1"); } catch (e) {}
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  function unlocked() {
    return !!(window.HARD_LOCK && HARD_LOCK.unlocked && HARD_LOCK.unlocked());
  }
  function stopAudio() {
    document.querySelectorAll("audio").forEach(function (a) { a.pause(); });
  }
  /* Talk to Eve: no spoken Eve reply before the gate opens. */
  function guardVoice() {
    if (page !== "chat.html" || !window.EveVoice || EveVoice.__gateGuarded) return;
    var orig = EveVoice.speak.bind(EveVoice);
    EveVoice.speak = function (text, opts) {
      if (!unlocked()) { if (window.HARD_LOCK) HARD_LOCK.require(); return; }
      stopAudio();
      return orig(text, opts);
    };
    EveVoice.__gateGuarded = true;
  }
  /* Listen: Story buttons open the gate first, then the story. */
  function openStory(id) {
    var s = document.getElementById(id);
    if (!unlocked()) { if (window.HARD_LOCK) HARD_LOCK.require(); return; }
    if (s) {
      var btn = s.querySelector("button");
      if (btn && /unlock to read/i.test(btn.textContent)) btn.click();
      s.scrollIntoView({ behavior: "smooth" });
    }
  }
  function wireListen() {
    var bar = document.getElementById("ttsFixBar");
    if (!bar || bar.__wired) return;
    bar.__wired = true;
    bar.querySelectorAll("button").forEach(function (b) {
      if (/^story 1$/i.test(b.textContent.trim())) {
        b.addEventListener("click", function () { openStory("privateStory"); }, true);
      }
      if (/^other story$/i.test(b.textContent.trim())) {
        b.addEventListener("click", function () { openStory("privateLongStory"); }, true);
      }
    });
  }
  document.addEventListener("hardlock-unlocked", function () {
    ["privateStory", "privateLongStory"].forEach(function (id) {
      var s = document.getElementById(id);
      if (!s) return;
      var btn = s.querySelector("button");
      if (btn && /unlock to read/i.test(btn.textContent)) btn.click();
    });
    wireListen();
  });
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function init() {
    guardVoice();
    wireListen();
    if (document.querySelector(".eve-dock")) return;
    var dock = el("div", "eve-dock");
    dock.dataset.open = "false";
    dock.setAttribute("aria-label", "Eve, First Officer");
    var orb = el("button", "eve-dock-orb");
    orb.type = "button";
    orb.setAttribute("aria-label", "Open Eve menu");
    var orbImg = document.createElement("img");
    orbImg.src = "images/eve-portrait.jpg";
    orbImg.alt = "";
    orb.appendChild(orbImg);
    dock.appendChild(orb);
    var panel = el("section", "eve-dock-panel");
    var head = el("div", "eve-dock-head");
    var img = document.createElement("img");
    img.src = "images/eve-portrait.jpg";
    img.alt = "Eve, First Officer, short dark bob, black-and-gold uniform";
    head.appendChild(img);
    var titles = el("div");
    titles.appendChild(el("h2", "eve-dock-name", "Eve"));
    titles.appendChild(el("p", "eve-dock-role", "First Officer"));
    head.appendChild(titles);
    panel.appendChild(head);
    var line = el("p", "eve-dock-line",
      "I'm Eve, Robert — First Officer. One memory, one relationship, one day at a time.");
    line.setAttribute("aria-live", "polite");
    panel.appendChild(line);
    var actions = el("div", "eve-dock-actions");
    var talk = el("button", "eve-dock-primary", "Talk to Eve"); talk.type = "button";
    var bridge = el("a", "", "Bridge"); bridge.href = "bridge.html";
    var chat = el("a", "", "Talk to Eve"); chat.href = "chat.html";
    var hide = el("button", "", "Minimize"); hide.type = "button";
    [talk, bridge, chat, hide].forEach(function (n) { actions.appendChild(n); });
    panel.appendChild(actions);
    dock.appendChild(panel);
    document.body.appendChild(dock);
    orb.addEventListener("click", function () { dock.dataset.open = "true"; });
    hide.addEventListener("click", function () { dock.dataset.open = "false"; orb.focus(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") dock.dataset.open = "false";
    });
    talk.addEventListener("click", function () {
      if (page === "chat.html" && !unlocked()) {
        if (window.HARD_LOCK) HARD_LOCK.require();
        return;
      }
      stopAudio();
      if (window.EveVoice && EveVoice.speak) EveVoice.speak(line.textContent);
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
