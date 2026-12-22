/* Eve Search — Dec 22, 2026. One realistic Eve, Bridge search.
   Honest limits: no AI/search backend or API key in client. Ship + clean
   timeline search runs locally from the public index below. Web search is
   a labeled handoff link to a public search engine, opened by the user.
   Private/TTS content is excluded from this public index. Private search
   reveals only the gated Listen door, and only after 18+ passcode unlock. */
(function () {
  "use strict";
  var form = document.getElementById("eveSearchForm");
  var input = document.getElementById("eveSearchInput");
  var results = document.getElementById("eveSearchResults");
  var status = document.getElementById("eveSearchStatus");
  if (!form || !input || !results) return;

  var INDEX = [
    ["Bridge — Carrier Command", "bridge.html", "deck bridge carrier command eve talk chat flight deck launch landing"],
    ["Journey — Timeline", "journey.html", "journey timeline memory remember life history"],
    ["Music Hangar", "music-studio.html", "music piano organ studio hangar"],
    ["Crew Deck", "crew.html", "crew eve mira jordana sera talla willa deanna beverly stations"],
    ["Phoenix-Fury", "phoenix-fury.html", "phoenix fury ship"],
    ["All Previous", "all-previous.html", "previous archive spaces history"],
    ["D1 Ship Computer", "d1.html", "d1 database ship computer data"],
    ["Talk to Eve", "chat.html", "chat talk eve voice"],
    ["Listen — gated", "index.html#listen", "listen audio story gated passcode"],
    ["Opening / Fly-in", "opening.html", "opening fly-in flyin arrival"],
    ["Library", "library.html", "library books build reading"],
    ["Mission", "mission.html", "mission purpose memory relationship day"],
    ["Resume", "resume.html", "resume music engineering sqa career"],
    ["Starship Resume", "starship-resume.html", "resume starship career"],
    ["Learn", "learn.html", "learn study"],
    ["Gallery", "gallery.html", "gallery photos images"],
    ["Projects", "projects.html", "projects work"],
    ["Sites", "sites.html", "sites websites"],
    ["Lookback", "lookback.html", "lookback archive conversations"],
    ["Ship 3D", "ship3d.html", "3d ship model"],
    ["Home", "index.html", "home start pianomanuel"],
    ["Timeline: Northwestern B.M. 1988", "journey.html", "northwestern 1988 degree music piano organ k-12"],
    ["Timeline: University of Miami, Lee Kjelson", "journey.html", "miami lee kjelson singers australia yugoslavia romania tour"],
    ["Timeline: King's College Cambridge 1990", "journey.html", "king kings college cambridge 1990 organ"],
    ["Timeline: Glenbrook North 1987-88", "journey.html", "glenbrook north choral director 1987 1988"],
    ["Timeline: St. Stephen's Sewickley, Director of Music", "journey.html", "st stephens sewickley director music church organ"],
    ["Timeline: Grace Church Edgeworth 2014-15", "journey.html", "grace church edgeworth 2014 2015"],
    ["Timeline: Christ Church at Grove Farm", "journey.html", "christ church grove farm 2016 2018"],
    ["Timeline: Computer Housecall 1996-2010", "resume.html", "computer housecall field technician engineering 1996 2010"],
    ["Timeline: SQA from 2011", "resume.html", "sqa quality assurance 2011 engineering"],
    ["Mission: one memory, one relationship, one day", "mission.html", "mind starship navigate life memory relationship day cognitive"]
  ];

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function search(q) {
    var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    return INDEX.map(function (e) {
      var hay = (e[0] + " " + e[2]).toLowerCase(), score = 0;
      terms.forEach(function (t) { if (hay.indexOf(t) !== -1) score++; });
      return { title: e[0], href: e[1], score: score };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score; }).slice(0, 8);
  }
  function render(q) {
    var hits = search(q);
    var web = "https://duckduckgo.com/?q=" + encodeURIComponent(q);
    var html = "";
    if (hits.length) {
      html += hits.map(function (r) {
        return '<a class="btn ghost" style="display:block;margin:.5rem 0;min-height:56px" href="' +
          esc(r.href) + '">' + esc(r.title) + "</a>";
      }).join("");
    } else {
      html += '<p class="muted">No ship match for "' + esc(q) + '", Robert. Try the web handoff below.</p>';
    }
    html += '<a class="btn" style="display:block;margin:.5rem 0;min-height:56px" target="_blank" rel="noopener noreferrer" href="' +
      esc(web) + '">Search the web: ' + esc(q) + " (opens DuckDuckGo)</a>";
    results.innerHTML = html;
    status.textContent = hits.length + " ship result(s). Web search is a handoff link — no search backend is connected here.";
    return hits;
  }
  window.EveSearch = { search: search, render: render };

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = input.value.trim(); if (!q) return;
    render(q);
  });
  var talk = document.getElementById("eveSearchTalk");
  if (talk) talk.addEventListener("click", function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { status.textContent = "Talk search not supported here. Type instead."; input.focus(); return; }
    var r = new SR(); r.lang = "en-US";
    status.textContent = "Listening for search...";
    r.onresult = function (ev) { input.value = ev.results[0][0].transcript; render(input.value); };
    r.onerror = function () { status.textContent = "Didn't catch that. Type instead."; };
    r.start();
  });
  var priv = document.getElementById("eveSearchPrivate");
  if (priv) priv.addEventListener("click", function () {
    if (!(window.HARD_LOCK && HARD_LOCK.unlocked())) {
      if (window.HARD_LOCK) HARD_LOCK.require();
      status.textContent = "Private search locked. Unlock the 18+ Captain passcode gate first.";
      return;
    }
    results.innerHTML = '<a class="btn" style="display:block;margin:.5rem 0;min-height:56px" href="index.html#listen">Private door: Listen — gated</a>' +
      '<p class="muted">Private/TTS content is never in the public search index.</p>';
    status.textContent = "Private door open. Content stays behind the gate.";
  });
})();
