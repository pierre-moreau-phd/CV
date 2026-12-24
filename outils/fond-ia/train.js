// Entraînement hors ligne (neuro-évolution) sur les vraies cartes de murs, puis évaluation « en direct » (12 points).
const fs = require("fs");
const opt = Object.assign({ pop: 60, gens: 250, GEN: 600, NHID: 8, RAYLEN: 80, turn: 0.14, pen: 0.6, sigma: 0.3, rate: 0.12, elite: 6, seed: 7, out: null, scale: 400, page: false }, JSON.parse(process.argv[2] || "{}"));
const lire = (f) => { const G = JSON.parse(require("zlib").gunzipSync(fs.readFileSync(__dirname + "/" + f))); G.grid = Uint8Array.from(G.bits, (c) => +c); return G; };
// En-tête à trois largeurs, plus des tranches de 900 px de la page entière (les points y vivent aussi).
const maps = ["1024", "1280", "1440"].map((w) => Object.assign(lire("grille-" + w + ".json.gz"), { v0: 0, v1: 720 }));
const page = lire("grille-page-1280.json.gz");
if (opt.page) for (let v0 = 900; v0 + 900 <= page.H; v0 += 900) maps.push(Object.assign({}, page, { v0, v1: v0 + 900 }));
let seed = opt.seed; const rand = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const gauss = () => { const u = rand() || 1e-9, v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
const CELL = 3, NIN = 9, NHID = opt.NHID, NOUT = 2, NG = NIN * NHID + NHID + NHID * NOUT + NOUT, RAYS = [-1, -0.5, 0, 0.5, 1];
const inp = new Float32Array(NIN), out = [0, 0], hid = new Float32Array(NHID);
function think(g) { const b = NIN * NHID, w2 = b + NHID; for (let h = 0; h < NHID; h++) { let a = g[b + h]; for (let i = 0; i < NIN; i++) a += g[h * NIN + i] * inp[i]; hid[h] = Math.tanh(a); } for (let k = 0; k < NOUT; k++) { let s = g[w2 + NHID * NOUT + k]; for (let j = 0; j < NHID; j++) s += g[w2 + k * NHID + j] * hid[j]; out[k] = Math.tanh(s); } }
function episode(M, genomes, frames, live) {
  const { W, H, gw, grid, v0, v1 } = M;
  const blocked = (x, y) => x < 3 || y < 3 || x > W - 3 || y > H - 3 || grid[((y / CELL) | 0) * gw + ((x / CELL) | 0)] === 1;
  const free = () => { for (let i = 0; i < 500; i++) { const x = 12 + rand() * (W - 24), y = v0 + 12 + rand() * (v1 - v0 - 24); if (!blocked(x, y) && !blocked(x + 5, y) && !blocked(x - 5, y) && !blocked(x, y + 5) && !blocked(x, y - 5)) return [x, y]; } return [W / 2, v0 + 20]; };
  const ag = genomes.map((g) => { const s = free(); return { g, x: s[0], y: s[1], h: rand() * 6.283, fit: 0, stuck: 0 }; });
  let mouse = [20 + rand() * (W - 40), v0 + 20 + rand() * (v1 - v0 - 40)], goal = mouse.slice(), dsum = 0, hits = 0, n = 0;
  for (let f = 0; f < frames; f++) {
    if (rand() < 0.006) goal = [20 + rand() * (W - 40), v0 + 20 + rand() * (v1 - v0 - 40)];
    mouse[0] += (goal[0] - mouse[0]) * 0.06; mouse[1] += (goal[1] - mouse[1]) * 0.06;
    for (const a of ag) {
      for (let r = 0; r < 5; r++) { const ang = a.h + RAYS[r], cx = Math.cos(ang), cy = Math.sin(ang); let d = 1; for (let s = 4; s <= opt.RAYLEN; s += 4) if (blocked(a.x + cx * s, a.y + cy * s)) { d = s / opt.RAYLEN; break; } inp[r] = d; }
      const dx = mouse[0] - a.x, dy = mouse[1] - a.y, dist = Math.hypot(dx, dy), rel = Math.atan2(dy, dx) - a.h;
      inp[5] = Math.sin(rel); inp[6] = Math.cos(rel); inp[7] = Math.min(1, dist / 300); inp[8] = 1;
      think(a.g); a.h += out[0] * opt.turn; const v = 0.35 + 0.55 * (out[1] + 1);
      const nx = a.x + Math.cos(a.h) * v, ny = a.y + Math.sin(a.h) * v;
      if (blocked(nx, ny)) { a.stuck++; a.fit -= opt.pen; hits++; } else { a.x = nx; a.y = ny; a.stuck = 0; }
      if (a.stuck > 240) { const s = free(); a.x = s[0]; a.y = s[1]; a.stuck = 0; }
      a.fit += 1 - Math.min(1, dist / opt.scale); dsum += dist; n++;
    }
  }
  return { ag, dist: dsum / n, hits: hits / n * 100 };
}
let pop = Array.from({ length: opt.pop }, () => Float32Array.from({ length: NG }, () => gauss() * 0.8));
const log = [];
for (let gen = 0; gen < opt.gens; gen++) {
  const fit = new Float64Array(opt.pop); let d = 0, h = 0;
  for (const M of maps) { const r = episode(M, pop, opt.GEN); r.ag.forEach((a, i) => (fit[i] += a.fit)); d += r.dist; h += r.hits; }
  d *= 3 / maps.length; h *= 3 / maps.length;
  const idx = [...pop.keys()].sort((a, b) => fit[b] - fit[a]);
  if (gen % 25 === 0 || gen === opt.gens - 1) log.push([gen, Math.round(d / 3), +(h / 3).toFixed(1)]);
  const next = idx.slice(0, opt.elite).map((i) => pop[i]);
  while (next.length < opt.pop) { const c = Float32Array.from(pop[idx[Math.floor(Math.pow(rand(), 2) * 15)]]); for (let k = 0; k < NG; k++) if (rand() < opt.rate) c[k] += gauss() * opt.sigma; next.push(c); }
  pop = next;
}
console.log("entraînement [gén, dist moy px, % collisions] :", JSON.stringify(log));
const best = pop.slice(0, 12);
// Témoin : 12 génomes au hasard, même cartes, nouvelles graines.
seed = 999; const rnd = Array.from({ length: 12 }, () => Float32Array.from({ length: NG }, () => gauss() * 0.8));
const ev = (gs) => maps.map((M) => { const r = episode(M, gs, 1800); return [Math.round(r.dist), +r.hits.toFixed(1)]; });
console.log("évaluation 30 s par carte [dist, % coll] — évolués :", JSON.stringify(ev(best)), "| au hasard :", JSON.stringify(ev(rnd)));
if (opt.out) fs.writeFileSync(opt.out, JSON.stringify(best.map((g) => Array.from(g, (x) => +x.toFixed(3)))));
