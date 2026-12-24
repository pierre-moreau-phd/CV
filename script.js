/* Pierre Moreau — site CV. Le contenu est généré par build.js ; la page fonctionne sans JavaScript.
   1. Surligne dans la barre du haut la section en cours de lecture.
   2. Mini-simulation de l'en-tête : une population de petits réseaux de neurones apprend
      à franchir des obstacles par neuro-évolution (sélection + mutation), calculée en direct.
   3. Jeux : la vidéo d'un jeu se lance au survol (ou à l'écran sur mobile). */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. section en cours ---------- */
  (function () {
    if (!("IntersectionObserver" in window)) return;
    var links = document.querySelectorAll("[data-nav]");
    if (!links.length) return;
    var byId = {};
    Array.prototype.forEach.call(links, function (a) { byId[a.getAttribute("data-nav")] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || !byId[e.target.id]) return;
        Array.prototype.forEach.call(links, function (a) { a.classList.remove("is-active"); });
        byId[e.target.id].classList.add("is-active");
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(byId).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  })();

  /* ---------- 2. neuro-évolution ---------- */
  (function () {
    var fig = document.querySelector("[data-sim]");
    if (!fig) return;
    var canvas = fig.querySelector("canvas");
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;
    var stats = fig.querySelector("[data-sim-stats]");
    var btn = fig.querySelector("[data-sim-speed]");
    var L = fig.dataset;

    // Monde fixe de 300 × 180 ; le dessin est mis à l'échelle du canevas.
    var WW = 300, WH = 180, X = 52, R = 4;
    var GRAV = 0.24, FLAP = -3.4, SPEED = 2, GAP = 46, PW = 16, SPACING = 96;
    var N = 60, ELITE = 4, MAXSTEPS = 2400;
    var NIN = 5, NHID = 6, NG = NIN * NHID + NHID + 1;

    function rng(seed) { // mulberry32
      return function () {
        seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
        var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    var rand = rng((Date.now() & 0xffff) + 7);
    function gauss() { var u = rand() || 1e-9, v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function randomGenome() { var g = new Float32Array(NG); for (var i = 0; i < NG; i++) g[i] = gauss(); return g; }

    function decide(g, inp) {
      var out = g[NG - 1];
      for (var h = 0; h < NHID; h++) {
        var a = 0;
        for (var i = 0; i < NIN; i++) a += g[h * NIN + i] * inp[i];
        out += g[NIN * NHID + h] * Math.tanh(a);
      }
      return out > 0;
    }

    var genomes = [], agents = [], pipes = [], pipeRand, step, gen, record, resetNote = 0, speed = 1;

    function newPopulation() { genomes = []; for (var i = 0; i < N; i++) genomes.push(randomGenome()); gen = 0; record = 0; }

    function startGeneration() {
      gen++;
      pipeRand = rng(gen * 9973 + 17);
      pipes = [{ x: 170, y: 34 + pipeRand() * (WH - 68), passed: false }];
      agents = genomes.map(function (g) { return { g: g, y: WH / 2, vy: 0, alive: true, steps: 0, score: 0 }; });
      step = 0;
    }

    function nextPipe() { var c = pipes[0]; for (var i = 0; i < pipes.length; i++) if (pipes[i].x + PW >= X - R) { c = pipes[i]; break; } return c; }

    function tick() {
      step++;
      for (var i = 0; i < pipes.length; i++) pipes[i].x -= SPEED;
      if (pipes[0].x < -PW) pipes.shift();
      if (pipes[pipes.length - 1].x < WW - SPACING) pipes.push({ x: WW, y: 34 + pipeRand() * (WH - 68), passed: false });
      var p = nextPipe(), alive = 0;
      for (var k = 0; k < agents.length; k++) {
        var a = agents[k];
        if (!a.alive) continue;
        var inp = [a.y / WH - 0.5, p.y / WH - 0.5, a.vy / 5, (p.x - X) / WW, 1];
        if (decide(a.g, inp)) a.vy = FLAP;
        a.vy = Math.max(-5, Math.min(5, a.vy + GRAV));
        a.y += a.vy;
        var hit = a.y < R || a.y > WH - R ||
          (X + R > p.x && X - R < p.x + PW && Math.abs(a.y - p.y) > GAP / 2 - R);
        if (hit) { a.alive = false; continue; }
        a.steps++;
        alive++;
      }
      for (var j = 0; j < pipes.length; j++) {
        if (!pipes[j].passed && pipes[j].x + PW < X - R) {
          pipes[j].passed = true;
          for (var m = 0; m < agents.length; m++) if (agents[m].alive) { agents[m].score++; record = Math.max(record, agents[m].score); }
        }
      }
      if (alive === 0 || step >= MAXSTEPS) endGeneration(step >= MAXSTEPS);
    }

    function endGeneration(solved) {
      agents.sort(function (a, b) { return (b.steps + 120 * b.score) - (a.steps + 120 * a.score); });
      if (solved) { newPopulation(); resetNote = 150; startGeneration(); return; }
      var next = [];
      for (var i = 0; i < ELITE; i++) next.push(agents[i].g);
      while (next.length < N) {
        var parent = agents[Math.floor(Math.pow(rand(), 2) * 15)].g;
        var child = new Float32Array(parent);
        for (var k = 0; k < NG; k++) if (rand() < 0.2) child[k] += gauss() * 0.5;
        next.push(child);
      }
      genomes = next;
      startGeneration();
    }

    function draw() {
      var w = canvas.clientWidth, h = Math.round(w * WH / WW), dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      var s = canvas.width / WW;
      ctx.setTransform(s, 0, 0, s, 0, 0);
      ctx.clearRect(0, 0, WW, WH);
      ctx.fillStyle = "rgba(226, 232, 245, 0.16)";
      for (var i = 0; i < pipes.length; i++) {
        var p = pipes[i];
        ctx.fillRect(p.x, 0, PW, p.y - GAP / 2);
        ctx.fillRect(p.x, p.y + GAP / 2, PW, WH - p.y - GAP / 2);
      }
      ctx.fillStyle = "rgba(123, 147, 255, 0.55)";
      for (var k = 0; k < agents.length; k++) {
        if (!agents[k].alive) continue;
        ctx.beginPath(); ctx.arc(X, agents[k].y, R, 0, Math.PI * 2); ctx.fill();
      }
      var txt = L.lGen + " " + gen + ", " + L.lBest + " " + record;
      if (resetNote > 0) { txt = L.lReset; resetNote--; }
      if (stats.textContent !== txt) stats.textContent = txt;
    }

    var running = false, visible = true, raf = 0;
    function loop() {
      raf = 0;
      if (!running || !visible || document.hidden) return;
      for (var i = 0; i < speed; i++) tick();
      draw();
      raf = requestAnimationFrame(loop);
    }
    function wake() { if (!raf && running && visible && !document.hidden) raf = requestAnimationFrame(loop); }

    newPopulation();
    startGeneration();
    draw();
    btn.hidden = false;
    if (reduce) {
      btn.textContent = L.lPlay;
    } else {
      running = true;
      btn.textContent = L.lFast;
    }
    btn.addEventListener("click", function () {
      if (!running) { running = true; btn.textContent = L.lFast; wake(); return; }
      speed = speed === 1 ? 5 : 1;
      btn.textContent = speed === 1 ? L.lFast : L.lNormal;
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(canvas);
    }
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("resize", function () { if (!running) draw(); });
    wake();
  })();

  /* ---------- 3. vidéos des jeux ---------- */
  (function () {
    var vids = document.querySelectorAll(".game video");
    if (!vids.length || reduce) return;
    var hover = window.matchMedia("(hover: hover)").matches;
    Array.prototype.forEach.call(vids, function (v) {
      var card = v.closest(".game");
      var play = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); card.classList.add("is-playing"); };
      var stop = function () { v.pause(); card.classList.remove("is-playing"); };
      if (hover) {
        card.addEventListener("mouseenter", play);
        card.addEventListener("mouseleave", stop);
        card.addEventListener("focusin", play);
        card.addEventListener("focusout", stop);
      } else if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (e) { e[0].isIntersecting ? play() : stop(); }, { threshold: 0.6 }).observe(v);
      }
    });
  })();

  // Menu « CV (PDF) » de la barre : se ferme au clic ailleurs, après un choix ou avec Échap.
  (function () {
    var menus = document.querySelectorAll("details.cv-menu");
    if (!menus.length) return;
    function fermer(sauf) { menus.forEach(function (d) { if (d !== sauf) d.removeAttribute("open"); }); }
    document.addEventListener("click", function (e) {
      var d = e.target.closest && e.target.closest("details.cv-menu");
      fermer(d);
      if (d && e.target.closest(".cv-menu-list a")) setTimeout(function () { d.removeAttribute("open"); }, 0);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      menus.forEach(function (d) { if (d.open) { d.removeAttribute("open"); d.querySelector("summary").focus(); } });
    });
  })();
})();
