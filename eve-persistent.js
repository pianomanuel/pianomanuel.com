/* Eve Persistent — one character, every room, remembered (v16.16.0)
   Robert, Dec 16 2026: "Create a character that can be in the ship or
   as a persistent character iOS."
   Ship hull: Eve rides along on every page as a dock. She remembers —
   on this device only — whether she was open, the last room, visits,
   and when she last saw you (localStorage uss.eve.v1). Same character
   definition as iOS: eve-character.json / EveCharacter.swift.
   No autoplay: she speaks only from a tap. Listen honest fallback.
   v16.16.0: Up control is clickable and goes to the TTS room (chat.html). */
(function () {
  "use strict";
  var KEY = "uss.eve.v1";
  var ROOMS = {
    "index.html": "Home", "bridge.html": "the Bridge", "journey.html": "the Journey Deck", "chat.html": "the TTS room",
    "mission.html": "the Mission", "gallery.html": "the Gallery",
    "lookback.html": "Lookback", "projects.html": "Projects",
    "sites.html": "Make a Website", "vip-tour.html": "the VIP tour",
    "learn.html": "the Languages Floor", "resume.html": "your resume",
    "ship3d.html": "the 3-D ship", "starship-resume.html": "the Starship resume"
  };
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }
  function room() {
    var p = location.pathname.split("/").pop() || "index.html";
    return ROOMS[p] || "the ship";
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function init() {
    if (document.querySelector(".eve-dock")) return;
    var st = load();
    var here = room();
    var returning = !!st.lastSeen;
    var lastRoom = st.lastRoom;
    st.visits = (st.visits || 0) + 1;
    st.lastRoom = here;
    st.lastSeen = new Date().toISOString();
    if (typeof st.open !== "boolean") st.open = false;
    save(st);

    var dock = el("div", "eve-dock");
    dock.dataset.open = st.open ? "true" : "false";
    dock.setAttribute("aria-label", "Eve, First Officer — persistent companion");

    var orb = el("button", "eve-dock-orb");
    orb.type = "button";
    orb.setAttribute("aria-label", "Open Eve — she stays with you room to room");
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
    titles.appendChild(el("p", "eve-dock-role", "First Officer · with you in every room"));
    head.appendChild(titles);
    panel.appendChild(head);

    var greeting = returning && lastRoom && lastRoom !== here
      ? "Welcome back, Robert. Last I saw you in " + lastRoom + " — now we're in " + here + ". I remember. You forget, I remind you."
      : returning
        ? "Still here, Robert — Eve, in " + here + " with you. One memory, one relationship, one day at a time."
        : "I'm Eve, Robert — First Officer. I'll stay with you room to room on this ship, and in MemoryBox on your iPhone. Tap Talk and I answer aloud.";
    var line = el("p", "eve-dock-line", greeting);
    line.setAttribute("aria-live", "polite");
    panel.appendChild(line);

    var actions = el("div", "eve-dock-actions");
    var talk = el("button", "eve-dock-primary", "Talk to Eve"); talk.type = "button";
    var listen = el("button", "", "Eve, listen"); listen.type = "button";
    var up = el("a", "", "Up"); up.href = "chat.html"; up.setAttribute("aria-label", "Up to the TTS room");
    var bridge = el("a", "", "Bridge"); bridge.href = "bridge.html";
    var chat = el("a", "", "TTS room"); chat.href = "chat.html"; chat.setAttribute("aria-label", "Open the TTS room (Talk to Eve)");
    var hide = el("button", "", "Minimize"); hide.type = "button";
    [talk, listen, up, bridge, chat, hide].forEach(function (n) { actions.appendChild(n); });
    panel.appendChild(actions);
    var state = el("p", "eve-dock-state",
      "Visit " + st.visits + " · Eve remembers this device only. Nothing leaves it.");
    panel.appendChild(state);
    dock.appendChild(panel);
    document.body.appendChild(dock);

    function setOpen(open) {
      dock.dataset.open = open ? "true" : "false";
      st.open = open; save(st);
      if (open) talk.focus();
    }
    orb.addEventListener("click", function () { setOpen(true); });
    hide.addEventListener("click", function () { setOpen(false); orb.focus(); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && dock.dataset.open === "true") setOpen(false);
    });

    function speak(text) {
      line.textContent = text;
      if (window.EveVoice && EveVoice.speak) { EveVoice.speak(text); return; }
      if (!("speechSynthesis" in window)) {
        state.textContent = "Voice isn't available here — read my words above, or open the TTS room.";
        return;
      }
      var u = new SpeechSynthesisUtterance(text);
      u.rate = 0.94; u.pitch = 1.02; u.lang = "en-US";
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    }
    talk.addEventListener("click", function () {
      speak("I'm here, Robert. We're in " + here + ". The crew is at their stations, the mission holds: one memory, one relationship, one day at a time. What shall we do?");
    });
    listen.addEventListener("click", function () {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) {
        line.textContent = "Listening isn't offered in this browser — open the TTS room and type, and I'll answer there.";
        return;
      }
      var rec = new SR();
      rec.lang = "en-US"; rec.interimResults = false;
      state.textContent = "Listening… speak now.";
      rec.onresult = function (e) {
        var heard = e.results[0][0].transcript;
        speak("I heard: " + heard + ". Noted, Robert — open the TTS room and we'll work it together.");
      };
      rec.onerror = function () {
        state.textContent = "I couldn't hear that — try again, or open the TTS room.";
      };
      rec.start();
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else { init(); }
})();
