/* flyin-2min.js — calm 2-minute approach from outer space at about 20 degrees.
   Skippable. Reduced motion uses a short still frame, then continues. */
(function () {
  "use strict";
  var DURATION_MS = 120000;
  var ANGLE = 20 * Math.PI / 180;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root, canvas, ctx, raf = 0, timer = 0, startAt = 0, done = false, onDone = null;
  var stars = [];

  function el(id) { return document.getElementById(id); }

  function mount() {
    if (el("fly2")) return;
    root = document.createElement("div");
    root.id = "fly2";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", "Two minute fly-in from outer space");
    root.innerHTML =
      '<canvas aria-hidden="true"></canvas>' +
      '<button type="button" class="fly2-skip" id="fly2Skip">Skip fly-in</button>' +
      '<div class="fly2-hud">' +
      '<div class="fly2-phase" id="fly2Phase">Outer space</div>' +
      '<div class="fly2-cap" id="fly2Cap">A slow approach, about twenty degrees. Skip any time.</div>' +
      '<div class="fly2-bar"><div class="fly2-fill" id="fly2Fill"></div></div>' +
      "</div>";
    document.body.appendChild(root);
    canvas = root.querySelector("canvas");
    ctx = canvas.getContext("2d");
    el("fly2Skip").addEventListener("click", function () { finish(true); });
    window.addEventListener("resize", size);
  }

  function size() {
    if (!canvas) return;
    var d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, canvas.clientWidth * d);
    canvas.height = Math.max(1, canvas.clientHeight * d);
    stars = [];
    for (var i = 0; i < 180; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        r: 0.4 + Math.random() * 1.4,
        p: Math.random() * 6.28
      });
    }
  }

  function ship(cx, cy, u) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ANGLE);
    ctx.fillStyle = "#2a3542";
    ctx.strokeStyle = "#e3b93e";
    ctx.lineWidth = Math.max(1.5, u * 0.04);
    ctx.beginPath();
    ctx.ellipse(0, 0, u * 1.8, u * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -u * 0.38, u * 0.55, u * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe9b0";
    for (var i = -5; i <= 5; i++) {
      ctx.beginPath();
      ctx.arc(i * u * 0.26, u * 0.04, Math.max(1.4, u * 0.03), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(p) {
    var W = canvas.width, H = canvas.height;
    var g = ctx.createRadialGradient(W / 2, H * 0.4, 8, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, "#122033");
    g.addColorStop(0.55, "#070b14");
    g.addColorStop(1, "#02040a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    var t = reduced ? 0 : p;
    stars.forEach(function (s) {
      var y = (s.y + t * 0.08) % 1;
      ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin((reduced ? 0 : p * 8) + s.p));
      ctx.fillStyle = "#f4ead0";
      ctx.beginPath();
      ctx.arc(s.x * W, y * H, s.r * (W / 400), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    var ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    var u = Math.min(W, H) * (0.04 + ease * 0.16);
    var cx = W * (0.22 + ease * 0.28);
    var cy = H * (0.28 + ease * 0.22);
    ship(cx, cy, u);
    var phase = el("fly2Phase");
    var cap = el("fly2Cap");
    var fill = el("fly2Fill");
    if (fill) fill.style.width = Math.round(p * 100) + "%";
    if (p < 0.35) {
      if (phase) phase.textContent = "Outer space";
      if (cap) cap.textContent = "Coming in from far away, about twenty degrees.";
    } else if (p < 0.75) {
      if (phase) phase.textContent = "Slow approach";
      if (cap) cap.textContent = "The ship grows larger. Nothing hurries.";
    } else {
      if (phase) phase.textContent = "Near the door";
      if (cap) cap.textContent = "Almost there. You can skip if you wish.";
    }
  }

  function tick() {
    if (done) return;
    var dur = reduced ? 2500 : DURATION_MS;
    var p = Math.min((performance.now() - startAt) / dur, 1);
    draw(p);
    if (p >= 1) finish(false);
  }

  function loop() {
    tick();
    if (!done) raf = requestAnimationFrame(loop);
  }

  function play(cb) {
    mount();
    onDone = cb || null;
    done = false;
    root.hidden = false;
    size();
    startAt = performance.now();
    cancelAnimationFrame(raf);
    if (timer) clearInterval(timer);
    draw(0);
    raf = requestAnimationFrame(loop);
    timer = setInterval(tick, 200);
  }

  function finish(skipped) {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    if (timer) clearInterval(timer);
    if (root) root.hidden = true;
    if (typeof onDone === "function") onDone({ skipped: !!skipped });
  }

  window.FlyIn2Min = { play: play, skip: function () { finish(true); }, durationMs: DURATION_MS };
})();
