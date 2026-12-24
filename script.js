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

  // Points du fond (sur ordinateur) : douze points pâles, chacun piloté par un petit réseau de neurones,
  // cherchent à rejoindre la souris partout sur la page. Les murs sont la page elle-même : les lettres du nom
  // à leur forme exacte, les lignes de texte, les boutons, les images et les filets. Les réseaux de départ ont
  // été évolués hors ligne (outils/fond-ia) ; la population continue d'évoluer pendant la visite.
  // Rien n'est scripté dans leur conduite : quand un point se cogne, c'est son réseau qui s'est trompé.
  (function () {
    var canvas = document.querySelector(".fond-ia");
    if (!canvas || !canvas.getContext) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { canvas.remove(); return; }
    var ctx = canvas.getContext("2d");
    var main = canvas.parentElement;
    var CELL = 3, N = 12, ELITE = 4, GEN_FRAMES = 600, MINW = 720, FILET_MAX = 400;
    var NIN = 9, NHID = 8, NOUT = 2, NG = NIN * NHID + NHID + NHID * NOUT + NOUT;
    var RAYS = [-1, -0.5, 0, 0.5, 1], RAYLEN = 80, TURN = 0.14;
    var GRAINES = [[1.18,.57,.55,-.5,.26,-1.29,.14,.56,-.09,2.32,-.37,-.09,-2.34,-.16,-2.37,-1.98,-.2,2.53,2.38,.63,-.81,4.94,2.72,.63,.54,-.42,-.87,-1.04,-1.67,-1.38,-4.51,-.16,-1.21,-.02,2.16,1.98,-2.1,-1.05,-4.37,4.15,-2.52,1.07,.63,1.01,-2.42,1.79,2.99,.99,1.89,1.33,-.23,3.34,-.01,1.19,-4.08,-.11,-3.53,.73,-1.16,1.33,1.41,-1.21,-3.17,-1.09,-.75,.41,-1.76,.25,-.01,-.98,1.12,-2.06,2.35,.84,1.94,-1.6,.45,-1.79,-2.29,-1.07,-.18,-3.14,.76,.16,-1.66,-.99,-.58,2.5,7,-.1,3.65,-.1,-2.19,-3.5,.05,-1.48,.1,-1.31],[1.04,.54,.32,-.31,-.78,-1.65,.45,1.5,-1.07,2.82,-.06,-.86,-3.56,-.08,-.8,-1.7,-.61,2.17,2.33,.97,-.15,4.39,1.61,.55,.38,-.91,-1.05,-.53,-2.7,-2.27,-5.06,-.26,-1.34,0,1.74,1.05,-2.09,-1.29,-3.85,5.43,-2.26,.47,.63,.25,-1.19,1.16,3.38,.31,1.52,1.78,-.27,3.73,.93,1.69,-3.67,-.39,-3.55,1.49,-.82,.91,1.72,-.61,-2.52,-1.17,-.22,.17,-1.66,.3,-.26,-.85,1.11,-2.45,2.44,.3,1.34,.11,.83,-1.51,-1.95,-1.55,-.08,-2.99,-.79,.03,-1.3,-.22,-.49,2.67,6.74,-.33,3.25,-.36,-1.19,-1.43,-.08,-3.83,.34,-1.31],[1.04,.54,.32,-.31,-.78,-1.52,.45,1.5,-1.07,2.82,-.06,-.86,-3.56,-.08,-.8,-1.7,-.61,2.17,2.33,.97,-.15,4.39,1.85,.55,.38,-.91,-1.05,-.53,-2.44,-2.27,-5.06,-.26,-1.34,0,1.74,1.05,-1.82,-1.29,-3.6,5.43,-2.26,.47,.63,.25,-1.21,1.16,3.38,.31,1.72,1.78,-.27,3.73,.93,1.27,-3.77,-.39,-3.55,1.71,-.82,.91,1.72,-.47,-2.52,-1.17,-.22,.17,-1.66,.3,-.26,-.85,1.11,-2.45,2.44,.02,1.34,.11,.71,-1.51,-2.19,-1.55,-.08,-2.99,-.79,.03,-1.15,-.22,-.49,2.67,6.74,-.33,3.25,-.36,-1.19,-1.43,-.08,-3.83,.37,-1.31],[1.04,.55,.32,-.31,-.78,-1.65,.45,1.5,-1.07,2.82,0,-1.39,-3.56,-.08,-.8,-1.7,-.61,2.16,2.33,.84,-.15,4.39,1.49,.28,.38,-.91,-1.05,-.53,-2.44,-2.27,-5.38,-.26,-1.34,-.36,1.74,.84,-1.97,-1.29,-3.6,4.98,-2.42,.47,.63,.25,-1.21,1.16,3.5,.02,1.52,1.84,-.27,3.73,.93,1.28,-3.92,-.5,-3.55,1.49,-.82,.91,1.72,-1.04,-2.52,-1.17,-.22,.05,-1.66,.3,-.26,-.85,1.11,-2.39,2.44,.16,1.34,.11,.08,-1.51,-2.19,-1.81,-.12,-2.99,-1.1,.28,-1.15,-.23,-.61,2.67,6.74,-.27,3.28,-.36,-1.19,-1.43,-.08,-3.83,.34,-1.31]];
    // Monde = la balise main entière, en coordonnées de page ; le canevas, fixe, n'en montre que la partie visible.
    var W = 0, H = 0, gw = 0, gh = 0, grid = null, dpr = 1, VW = 0, VH = 0;
    var agents = [], frame = 0, gen = 0, raf = 0, actif = false, souris = null, t = Math.random() * 100;
    var rand = Math.random, inp = new Float32Array(NIN), out = [0, 0], hid = new Float32Array(NHID);

    function gauss() { var u = rand() || 1e-9, v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function randomGenome() { var g = new Float32Array(NG); for (var i = 0; i < NG; i++) g[i] = gauss() * 0.8; return g; }

    function think(g) {
      var b = NIN * NHID, w2 = b + NHID;
      for (var h = 0; h < NHID; h++) {
        var a = g[b + h];
        for (var i = 0; i < NIN; i++) a += g[h * NIN + i] * inp[i];
        hid[h] = Math.tanh(a);
      }
      for (var k = 0; k < NOUT; k++) {
        var s = g[w2 + NHID * NOUT + k];
        for (var j = 0; j < NHID; j++) s += g[w2 + k * NHID + j] * hid[j];
        out[k] = Math.tanh(s);
      }
    }

    function blocked(x, y) {
      if (x < 3 || y < 3 || x > W - 3 || y > H - 3) return true;
      return grid[((y / CELL) | 0) * gw + ((x / CELL) | 0)] === 1;
    }

    // Carte des murs de toute la page, à la résolution de la grille (une case = CELL pixels).
    function build() {
      var r = main.getBoundingClientRect(), ox = r.left, oy = r.top;
      W = Math.round(r.width); H = Math.round(r.height);
      gw = Math.ceil(W / CELL); gh = Math.ceil(H / CELL);
      grid = new Uint8Array(gw * gh);
      function fill(x0, y0, x1, y1) {
        x0 -= ox; x1 -= ox; y0 -= oy; y1 -= oy;
        if (y0 > H || y1 < 0 || x1 < 0 || x0 > W) return;
        var c0 = Math.max(0, Math.floor(x0 / CELL)), c1 = Math.min(gw - 1, Math.floor(x1 / CELL));
        var r0 = Math.max(0, Math.floor(y0 / CELL)), r1 = Math.min(gh - 1, Math.floor(y1 / CELL));
        for (var y = r0; y <= r1; y++) for (var x = c0; x <= c1; x++) grid[y * gw + x] = 1;
      }
      var range = document.createRange(), h1 = main.querySelector("h1");
      // Le nom : chaque lettre redessinée hors écran, pour que les points butent sur sa vraie forme.
      if (h1) {
        var hb = h1.getBoundingClientRect(), hx = Math.floor((hb.left - ox) / CELL), hy = Math.floor((hb.top - oy) / CELL);
        var hw = Math.ceil(hb.width / CELL) + 2, hh = Math.ceil(hb.height / CELL) + 2;
        var off = document.createElement("canvas"); off.width = hw; off.height = hh;
        var oc = off.getContext("2d"), cs = getComputedStyle(h1);
        oc.setTransform(1 / CELL, 0, 0, 1 / CELL, -hx, -hy);
        oc.font = cs.fontStyle + " " + cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
        oc.textBaseline = "alphabetic";
        var m = oc.measureText("M"), fs = parseFloat(cs.fontSize);
        var asc = m.fontBoundingBoxAscent || fs * 0.8, desc = m.fontBoundingBoxDescent || fs * 0.2;
        var tw1 = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT), n1;
        while ((n1 = tw1.nextNode())) {
          for (var c = 0; c < n1.length; c++) {
            var ch = n1.nodeValue[c]; if (!ch.trim()) continue;
            range.setStart(n1, c); range.setEnd(n1, c + 1);
            var q1 = range.getBoundingClientRect(); if (!q1.width) continue;
            oc.fillText(ch, q1.left - ox, q1.top - oy + (q1.height - asc - desc) / 2 + asc);
          }
        }
        var px = oc.getImageData(0, 0, hw, hh).data;
        for (var yy = 0; yy < hh; yy++) for (var xx = 0; xx < hw; xx++) {
          var gx = hx + xx, gy = hy + yy;
          if (px[(yy * hw + xx) * 4 + 3] > 60 && gx >= 0 && gx < gw && gy >= 0 && gy < gh) grid[gy * gw + gx] = 1;
        }
      }
      // Les autres textes : une boîte par ligne.
      var tw = document.createTreeWalker(main, NodeFilter.SHOW_TEXT), n;
      while ((n = tw.nextNode())) {
        if (!n.nodeValue.trim() || (h1 && h1.contains(n))) continue;
        range.selectNodeContents(n);
        var rs = range.getClientRects();
        for (var k = 0; k < rs.length; k++) fill(rs[k].left, rs[k].top, rs[k].right, rs[k].bottom);
      }
      // Boutons, images, vidéos, la simulation et les filets (bordures).
      var els = main.querySelectorAll("*");
      for (var e = 0; e < els.length; e++) {
        var el = els[e]; if (el === canvas) continue;
        var b = el.getBoundingClientRect();
        if (!b.width || !b.height) continue;
        if (el.matches(".btn, .lang-switch, canvas, img, video")) { fill(b.left, b.top, b.right, b.bottom); continue; }
        // Les grands filets qui séparent les sections ne comptent pas : ils enfermeraient les points dans une section.
        var st = getComputedStyle(el), court = b.width < FILET_MAX, bas = b.height < FILET_MAX;
        if (court && st.borderTopStyle !== "none" && parseFloat(st.borderTopWidth) > 0) fill(b.left, b.top, b.right, b.top + 1);
        if (court && st.borderBottomStyle !== "none" && parseFloat(st.borderBottomWidth) > 0) fill(b.left, b.bottom - 1, b.right, b.bottom);
        if (bas && st.borderLeftStyle !== "none" && parseFloat(st.borderLeftWidth) > 0) fill(b.left, b.top, b.left + 1, b.bottom);
        if (bas && st.borderRightStyle !== "none" && parseFloat(st.borderRightWidth) > 0) fill(b.right - 1, b.top, b.right, b.bottom);
      }
    }

    function taille() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); VW = window.innerWidth; VH = window.innerHeight;
      canvas.width = VW * dpr; canvas.height = VH * dpr;
    }

    // Une case libre entre y0 et y1 (coordonnées de page).
    function freeSpot(y0, y1) {
      y0 = Math.max(12, y0); y1 = Math.min(H - 12, y1);
      for (var i = 0; i < 600; i++) {
        var x = 12 + rand() * (W - 24), y = y0 + rand() * Math.max(1, y1 - y0);
        if (!blocked(x, y) && !blocked(x + 5, y) && !blocked(x - 5, y) && !blocked(x, y + 5) && !blocked(x, y - 5)) return [x, y];
      }
      return [W / 2, Math.max(12, y0)];
    }
    function place(a, y0, y1) { var s = freeSpot(y0, y1); a.x = s[0]; a.y = s[1]; a.h = rand() * 2 * Math.PI; a.stuck = 0; a.off = 0; }
    function vue() { var top = -main.getBoundingClientRect().top; return [top, top + VH]; }

    function mutant(g, rate, sigma) {
      var c = new Float32Array(g);
      for (var k = 0; k < NG; k++) if (rand() < rate) c[k] += gauss() * sigma;
      return c;
    }
    function spawn() {
      var v = vue(); agents = [];
      for (var i = 0; i < N; i++) {
        var base = GRAINES.length === 4 && GRAINES[0].length === NG ? Float32Array.from(GRAINES[i % 4]) : randomGenome();
        var a = { g: i < 4 ? base : mutant(base, 0.1, 0.2), fit: 0, bump: 0 };
        place(a, v[0] + 10, v[1] - 10); agents.push(a);
      }
    }

    function evolve() {
      frame = 0; gen++;
      var ranked = agents.slice().sort(function (a, b) { return b.fit - a.fit; }), next = [];
      for (var i = 0; i < ELITE; i++) next.push(ranked[i].g);
      while (next.length < N) next.push(mutant(ranked[Math.floor(Math.pow(rand(), 2) * 6)].g, 0.1, 0.2));
      // Les nouveaux génomes reprennent les corps existants : pas de saut à l'écran.
      for (var j = 0; j < N; j++) { agents[j].g = next[j]; agents[j].fit = 0; }
    }

    function step() {
      t += 1 / 60;
      var r = main.getBoundingClientRect(), v0 = -r.top, v1 = v0 + VH, tx, ty;
      if (souris) { tx = souris[0] - r.left; ty = souris[1] - r.top; }
      else { tx = W * (0.5 + 0.42 * Math.sin(t * 0.11)); ty = v0 + VH * (0.5 + 0.38 * Math.sin(t * 0.17 + 1)); }
      for (var i = 0; i < N; i++) {
        var a = agents[i];
        // Un point resté hors de l'écran (la page a défilé) revient par le bord le plus proche.
        if (a.y < v0 - 60 || a.y > v1 + 60) { if (++a.off > 90) { if (a.y < v0) place(a, v0 + 10, v0 + 140); else place(a, v1 - 140, v1 - 10); } }
        else a.off = 0;
        for (var k = 0; k < RAYS.length; k++) {
          var ang = a.h + RAYS[k], cx = Math.cos(ang), cy = Math.sin(ang), d = 1;
          for (var s = 4; s <= RAYLEN; s += 4) if (blocked(a.x + cx * s, a.y + cy * s)) { d = s / RAYLEN; break; }
          inp[k] = d;
        }
        var dx = tx - a.x, dy = ty - a.y, dist = Math.sqrt(dx * dx + dy * dy), rel = Math.atan2(dy, dx) - a.h;
        inp[5] = Math.sin(rel); inp[6] = Math.cos(rel); inp[7] = Math.min(1, dist / 300); inp[8] = 1;
        think(a.g);
        a.h += out[0] * TURN;
        var sp = 0.35 + 0.55 * (out[1] + 1);
        var nx = a.x + Math.cos(a.h) * sp, ny = a.y + Math.sin(a.h) * sp;
        if (blocked(nx, ny)) { a.bump = 16; a.stuck++; a.fit -= 0.3; }
        else { a.x = nx; a.y = ny; a.stuck = 0; }
        // Anti-blocage : un point coincé trop longtemps est replacé ailleurs dans l'écran (son génome reste pénalisé).
        if (a.stuck > 240) place(a, v0 + 10, v1 - 10);
        if (a.bump) a.bump--;
        a.fit += 1 - Math.min(1, dist / 250);
      }
      if (++frame >= GEN_FRAMES) evolve();
    }

    function draw() {
      var r = main.getBoundingClientRect();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, VW, VH);
      ctx.lineWidth = 1.2; ctx.lineCap = "round";
      for (var i = 0; i < N; i++) {
        var a = agents[i], x = a.x + r.left, y = a.y + r.top;
        if (y < -10 || y > VH + 10) continue;
        var al = a.bump ? 0.6 : 0.34;
        ctx.strokeStyle = "rgba(169, 184, 255, " + (al * 0.45) + ")";
        ctx.beginPath(); ctx.moveTo(x - Math.cos(a.h) * 6, y - Math.sin(a.h) * 6); ctx.lineTo(x, y); ctx.stroke();
        ctx.fillStyle = "rgba(169, 184, 255, " + al + ")";
        ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.2832); ctx.fill();
      }
    }

    // Seulement sur un écran assez large : sur téléphone, le texte occupe toute la largeur.
    function loop() { raf = 0; if (!actif || document.hidden || !grid) return; step(); draw(); raf = requestAnimationFrame(loop); }
    function wake() { if (!raf && actif && !document.hidden && grid) raf = requestAnimationFrame(loop); }
    function demarrer() {
      actif = window.innerWidth >= MINW;
      taille();
      if (!actif) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
      build();
      if (!agents.length) spawn();
      else { var v = vue(); agents.forEach(function (a) { if (blocked(a.x, a.y)) place(a, v[0] + 10, v[1] - 10); }); }
      wake();
    }

    window.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") souris = [e.clientX, e.clientY]; }, { passive: true });
    window.addEventListener("pointerdown", function (e) { souris = [e.clientX, e.clientY]; }, { passive: true });
    document.documentElement.addEventListener("mouseleave", function () { souris = null; });
    document.addEventListener("visibilitychange", wake);

    var resizeTimer = 0;
    window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(demarrer, 200); });
    // Les images chargées tard peuvent décaler la page : on remesure les murs une fois tout chargé.
    window.addEventListener("load", function () { if (actif) setTimeout(build, 300); });

    // Après les polices et l'animation d'entrée de l'en-tête, pour mesurer les lettres à leur place finale.
    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      var anims = document.getAnimations ? document.getAnimations().map(function (a) { return a.finished.catch(function () {}); }) : [];
      return Promise.race([Promise.all(anims), new Promise(function (r) { setTimeout(r, 2500); })]);
    }).then(function () { setTimeout(demarrer, 100); });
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
