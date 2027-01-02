/* meadow.js — calm impressionist meadow and a few preset scenes.
   Slow motion only. Honors prefers-reduced-motion. */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var canvas, ctx, raf = 0, t0 = 0, scene = "meadow";

  var PALETTES = {
    meadow: { sky: ["#c9d7ef", "#f3e2b8"], ground: ["#8faf62", "#d7c27a"], bloom: "#e7a0b0" },
    lakeside: { sky: ["#b7cce0", "#efe4c4"], ground: ["#6f9a78", "#c9d6a4"], bloom: "#9ec4d4" },
    garden: { sky: ["#d5c8e4", "#f6e4c0"], ground: ["#7ea05a", "#e0c98a"], bloom: "#d9788a" },
    orchard: { sky: ["#c5d4c0", "#f0ddb0"], ground: ["#6f8f4e", "#cbb56e"], bloom: "#e0b15a" }
  };

  function blob(x, y, r, color, a) {
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function paint(now) {
    if (!canvas) return;
    var W = canvas.width, H = canvas.height;
    var pal = PALETTES[scene] || PALETTES.meadow;
    var t = reduced ? 0 : (now - t0) / 1000;
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, pal.sky[0]);
    sky.addColorStop(1, pal.sky[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    blob(W * 0.78, H * 0.18, W * 0.08, "#fff4c8", 0.85);
    blob(W * 0.2 + Math.sin(t * 0.08) * 8, H * 0.16, W * 0.12, "#ffffff", 0.28);
    blob(W * 0.48 + Math.sin(t * 0.06 + 1) * 10, H * 0.2, W * 0.1, "#ffffff", 0.22);
    var ground = ctx.createLinearGradient(0, H * 0.48, 0, H);
    ground.addColorStop(0, pal.ground[0]);
    ground.addColorStop(1, pal.ground[1]);
    ctx.fillStyle = ground;
    ctx.fillRect(0, H * 0.5, W, H * 0.5);
    var i;
    for (i = 0; i < 18; i++) {
      var gx = (i / 18) * W + Math.sin(t * 0.25 + i) * (reduced ? 0 : 4);
      blob(gx, H * 0.62 + (i % 3) * 10, 18 + (i % 5) * 4, i % 2 ? pal.ground[0] : pal.ground[1], 0.35);
    }
    for (i = 0; i < 22; i++) {
      var fx = ((i * 97) % W) + Math.sin(t * 0.3 + i) * (reduced ? 0 : 3);
      var fy = H * 0.68 + ((i * 37) % Math.floor(H * 0.22));
      blob(fx, fy, 5 + (i % 3), pal.bloom, 0.7);
    }
    if (scene === "lakeside") {
      blob(W * 0.5, H * 0.78, W * 0.28, "#8eb4c8", 0.45);
    }
    if (scene === "orchard" || scene === "garden") {
      for (i = 0; i < 5; i++) {
        var tx = W * (0.12 + i * 0.18);
        ctx.fillStyle = "#6a4a32";
        ctx.fillRect(tx, H * 0.5, 8, H * 0.18);
        blob(tx + 4, H * 0.48, 28, pal.ground[0], 0.8);
      }
    }
    if (!reduced) raf = requestAnimationFrame(paint);
  }

  function size() {
    if (!canvas) return;
    var d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, canvas.clientWidth * d);
    canvas.height = Math.max(1, canvas.clientHeight * d);
    if (reduced) paint(performance.now());
  }

  function setScene(id) {
    scene = PALETTES[id] ? id : "meadow";
    if (reduced) paint(performance.now());
    var label = document.getElementById("sceneNow");
    if (label) label.textContent = "Scene: " + scene;
  }

  function matchScene(text, scenes) {
    var q = String(text || "").toLowerCase();
    var list = scenes || [];
    for (var i = 0; i < list.length; i++) {
      var words = list[i].words || [];
      for (var j = 0; j < words.length; j++) {
        if (q.indexOf(words[j]) !== -1) return list[i].id;
      }
    }
    return "meadow";
  }

  function listenOnce(onText) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      onText(null, "Voice is not available in this browser. Type a scene instead.");
      return;
    }
    var rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = function (e) {
      var said = e.results[0][0].transcript;
      onText(said, null);
    };
    rec.onerror = function () {
      onText(null, "Voice did not catch that. Type a scene instead.");
    };
    rec.start();
  }

  function mount(host, scenes) {
    if (!host) return;
    host.innerHTML =
      '<div class="meadow-stage"><canvas id="meadowCanvas" aria-label="Calm painted scene"></canvas></div>' +
      '<p id="sceneNow">Scene: meadow</p>' +
      '<form class="scene-form" id="sceneForm">' +
      '<input id="sceneInput" type="text" placeholder="Describe a scene, such as a quiet lake" aria-label="Describe a scene">' +
      '<button type="submit">Show scene</button>' +
      '<button type="button" id="sceneTalk">Speak a scene</button>' +
      "</form>" +
      '<p id="sceneStatus" aria-live="polite"></p>';
    canvas = document.getElementById("meadowCanvas");
    ctx = canvas.getContext("2d");
    t0 = performance.now();
    size();
    window.addEventListener("resize", size);
    if (!reduced) raf = requestAnimationFrame(paint);
    document.getElementById("sceneForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var text = document.getElementById("sceneInput").value;
      setScene(matchScene(text, scenes));
      document.getElementById("sceneStatus").textContent = "The room changed to match your words.";
    });
    document.getElementById("sceneTalk").addEventListener("click", function () {
      document.getElementById("sceneStatus").textContent = "Listening for a short scene.";
      listenOnce(function (said, err) {
        if (err) {
          document.getElementById("sceneStatus").textContent = err;
          return;
        }
        document.getElementById("sceneInput").value = said;
        setScene(matchScene(said, scenes));
        document.getElementById("sceneStatus").textContent = "Heard: " + said;
      });
    });
  }

  window.MeadowRoom = { mount: mount, setScene: setScene };
})();
