/* Raketter bag indholdet. Klik rammer stadig beregneren.
   Vises til og med 4. januar 2027. Fra 5. januar er både raketter og hilsen væk. */
(function () {
  "use strict";
  var show = window.YS_NYTAAAR;
  if (show === undefined) {
    var force = new URLSearchParams(location.search).get("nytaar");
    var day = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Copenhagen",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
    show = force === "ja" ? true : force === "nej" ? false : day < "2027-01-05";
  }
  if (!show) {
    document.querySelectorAll(".nye-skyline").forEach(function (el) { el.remove(); });
    return;
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var canvas = document.createElement("canvas");
  canvas.id = "nye-fireworks";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var dpr = 1;
  var w = 0;
  var h = 0;
  var rockets = [];
  var sparks = [];
  var running = true;
  var mark = document.querySelector(".nye-skyline");
  var sky = mark ? mark.closest(".hero, .stream-hero, .clean-intro, header") : document.querySelector(".hero, .stream-hero, .clean-intro");
  var palette = ["#ffe38a", "#ffd24a", "#ff5d8f", "#7eecff", "#d2b0ff", "#fff6d4", "#ff8a3d", "#b6ff7a"];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pick() {
    return palette[(Math.random() * palette.length) | 0];
  }

  function launch() {
    if (rockets.length > 3) return;
    var rect = sky ? sky.getBoundingClientRect() : null;
    var top = rect ? Math.max(6, rect.top + 8) : 70;
    var bottom = rect ? rect.bottom - 12 : Math.min(h * 0.4, 360);
    if (bottom < top + 48) bottom = top + 90;
    var left = rect ? Math.max(12, rect.left + 16) : w * 0.08;
    var right = rect ? Math.min(w - 12, rect.right - 16) : w * 0.92;
    rockets.push({
      x: left + Math.random() * Math.max(40, right - left),
      y: Math.min(h - 2, (rect ? rect.bottom : bottom) + 6),
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(6.4 + Math.random() * 2.1),
      target: top + Math.random() * Math.max(28, (bottom - top) * 0.42),
      color: pick(),
      trail: []
    });
  }

  function burst(x, y, color) {
    var count = 48 + ((Math.random() * 32) | 0);
    var alt = pick();
    var i, a, sp;
    for (i = 0; i < count; i++) {
      a = (Math.PI * 2 * i) / count + Math.random() * 0.12;
      sp = (1.3 + Math.random() * 3.5) * (Math.random() < 0.16 ? 0.45 : 1);
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life: 1,
        decay: 0.008 + Math.random() * 0.011,
        color: Math.random() < 0.2 ? "#fffaf0" : Math.random() < 0.5 ? color : alt,
        size: Math.random() < 0.14 ? 2.7 : 1.7,
        g: 0.02 + Math.random() * 0.018
      });
    }
  }

  function frame() {
    requestAnimationFrame(frame);
    if (!running || document.hidden) return;
    ctx.clearRect(0, 0, w, h);
    if (Math.random() < 0.025) launch();

    var i, r, s, k, p;
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.04;
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      p = r.trail[0];
      ctx.moveTo(p.x, p.y);
      for (k = 1; k < r.trail.length; k++) ctx.lineTo(r.trail[k].x, r.trail[k].y);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
      ctx.fillStyle = "#fff8e4";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      if (r.y <= r.target || r.vy >= -0.8) {
        burst(r.x, r.y, r.color);
        if (Math.random() < 0.35) burst(r.x + (Math.random() - 0.5) * 26, r.y + 12, pick());
        rockets.splice(i, 1);
      }
    }

    for (i = sparks.length - 1; i >= 0; i--) {
      s = sparks[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += s.g;
      s.vx *= 0.988;
      s.life -= s.decay;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = s.color;
      ctx.globalAlpha = 0.22 * s.life;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size * 3.1 * s.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = s.life;
      ctx.beginPath();
      ctx.arc(s.x, s.y, Math.max(0.4, s.size * s.life), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  window.addEventListener("resize", resize);
  resize();
  if (sky && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      running = entries[0].isIntersecting;
      if (!running) {
        rockets.length = 0;
        sparks.length = 0;
        ctx.clearRect(0, 0, w, h);
      }
    }, { threshold: 0.05 }).observe(sky);
  } else if (!sky) {
    running = true;
  }
  launch();
  setTimeout(launch, 650);
  setTimeout(launch, 1200);
  requestAnimationFrame(frame);
})();
