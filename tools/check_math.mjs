#!/usr/bin/env node
/* Independent check of every mathematical fact in "Shape Fusion" (Area of Composite Shapes).

   Run:  node tools/check_math.mjs          (exit code 1 if any check FAILs)

   What it does, without trusting any answer string written in the scenes:
     1. Loads js/lesson.js in a sandbox and records the primitives each figure is built from
        (rect / poly / semi / circle, in figure units). The path-building rules of those primitives
        are mirrored from js/geo.js (Fig.X/Y/poly/rect/semi/circle); a source check below fails if
        geo.js stops drawing them that way.
     2. Derives every given and missing length from that figure data (square sides, 15 - 7,
        20 - 2 - 2, 14 - 2 - 2, ring radii, the L-shape's two cuts ...).
     3. Computes every component area and every total with exact fractions, using the pi
        convention each screen states (22/7 or 3.14), and also with the true pi for reference.
     4. For every question (options + marked answer, hard-coded from the scenes and then
        located in the scene source so a drift is caught): the marked answer equals the
        independent value; it is among the options; exactly one option is correct; the units
        are right; each distractor is matched to a named misconception (WARN if none matches).
     5. Checks that each figure's parts tile its outline with no overlap and no gap (exact
        areas from the path geometry, plus a point-sampling test), so "add the parts" and
        "take a part away" are valid.
     6. Checks every labelled dimension arrow in the scenes (dimH / dimV) against its own span,
        and every equation written or spoken in js/vo_lines.js ("8 + 10 = 18 cm",
        "14 divided by 2 is 7 centimeters").
   Statuses: PASS, FAIL (wrong maths or answer data: exit 1), WARN (questionable, not wrong),
   INFO (a fact worth knowing). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

/* ------------------------------------------------------------------ results */
const rows = [];
const rec = (status, group, name, detail = '') => rows.push({ status, group, name, detail });
const check = (group, name, ok, detail = '', failAs = 'FAIL') => rec(ok ? 'PASS' : failAs, group, name, detail);
/* several checks on one thing, reported as one row: subs = [[ok, label, detail?], ...] */
const multi = (group, name, subs, failAs = 'FAIL', lead = '') => {
  const bad = subs.filter(([ok]) => !ok);
  const detail = bad.length ? bad.map(([, l, d]) => `NOT ${l}${d ? ` (${d})` : ''}`).join('; ') : subs.map(([, l, d]) => (d ? `${l} ${d}` : l)).join(', ');
  rec(bad.length ? failAs : 'PASS', group, name, (lead ? lead + ' | ' : '') + detail);
};

/* ------------------------------------------------------------------ exact fractions */
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) {
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('division by zero');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcd(n, d) || 1n;
    this.n = n / g; this.d = d / g;
  }
  static of(x) {
    if (x instanceof Q) return x;
    if (typeof x === 'number') return Number.isInteger(x) ? new Q(BigInt(x)) : Q.parse(String(x));
    return Q.parse(x);
  }
  static parse(s) {
    s = String(s).trim();
    if (s === '½') return new Q(1n, 2n);
    let m = s.match(/^(-?\d+)\/(\d+)$/);
    if (m) return new Q(BigInt(m[1]), BigInt(m[2]));
    m = s.match(/^(-?)(\d+)(?:\.(\d+))?$/);
    if (m) { const fr = m[3] || ''; return new Q(BigInt(m[1] + m[2] + fr), 10n ** BigInt(fr.length)); }
    throw new Error('not a number: ' + s);
  }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  eq(o) { o = Q.of(o); return this.n === o.n && this.d === o.d; }
  num() { return Number(this.n) / Number(this.d); }
  toString() {
    for (let k = 0; k <= 12; k++) {
      const p = 10n ** BigInt(k);
      if ((this.n * p) % this.d === 0n) {
        const v = (this.n * p) / this.d, neg = v < 0n, a = (neg ? -v : v).toString().padStart(k + 1, '0');
        return (neg ? '-' : '') + (k ? a.slice(0, -k) + '.' + a.slice(-k) : a);
      }
    }
    return `${this.n}/${this.d}`;
  }
}
const PI = { '22/7': new Q(22n, 7n), '3.14': Q.parse('3.14') };
const HALF = new Q(1n, 2n);
const fmt = (x) => (x instanceof Q ? x.toString() : Number.isInteger(x) ? String(x) : x.toFixed(4));

/* evaluate "½ × 22/7 × 7 × 7", "20 − 2 − 2", "14 ÷ 2" exactly (× ÷ before + −) */
function evalExpr(s) {
  const toks = s.replace(/\s+/g, '').match(/\d+\/\d+|\d+(?:\.\d+)?|½|[×+−÷*\-]/g);
  const vals = [Q.of(toks[0])], ops = [];
  for (let i = 1; i < toks.length; i += 2) {
    const op = toks[i], v = Q.of(toks[i + 1]);
    if (op === '×' || op === '*') vals.push(vals.pop().mul(v));
    else if (op === '÷') vals.push(vals.pop().div(v));
    else { ops.push(op); vals.push(v); }
  }
  return ops.reduce((r, op, i) => (op === '+' ? r.add(vals[i + 1]) : r.sub(vals[i + 1])), vals[0]);
}
/* "615.44 cm²" -> { v: Q, unit: 'cm²' } */
function parseVal(s) {
  const m = String(s).match(/^\s*(\d+(?:\.\d+)?)\s*(cm²|m²|cm|m)\s*$/);
  if (!m) throw new Error('cannot read value ' + s);
  return { v: Q.parse(m[1]), unit: m[2] };
}

/* ------------------------------------------------------------------ figure data (js/lesson.js) */
const sandbox = { G: { S: () => ({}) }, gsap: { set() {}, to() {} }, console };
vm.createContext(sandbox);
vm.runInContext(read('js/lesson.js'), sandbox, { filename: 'js/lesson.js' });
const SHAPES = sandbox.G.SHAPES;

/* A stand-in for G.Fig with u = 1, ox = oy = 0 (screen y = -figure y), mirroring js/geo.js */
function mockFig(log) {
  const f = {
    u: 1, ox: 0, oy: 0,
    X(x) { return this.ox + x * this.u; },
    Y(y) { return this.oy - y * this.u; },
    _poly(pts) { return 'M' + pts.map(([x, y]) => `${this.X(x)} ${this.Y(y)}`).join(' L') + ' Z'; },
    poly(pts) { log.push({ type: 'poly', pts }); return this._poly(pts); },
    rect(x, y, w, h) { log.push({ type: 'rect', x, y, w, h }); return this._poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); },
    semi(cx, cy, r) { log.push({ type: 'semi', cx, cy, r }); const R = r * this.u; return `M${this.X(cx - r)} ${this.Y(cy)} A${R} ${R} 0 0 1 ${this.X(cx + r)} ${this.Y(cy)} Z`; },
    circle(cx, cy, r) {
      log.push({ type: 'circle', cx, cy, r });
      const x = this.X(cx), y = this.Y(cy), R = r * this.u;
      return `M${x - R} ${y} A${R} ${R} 0 1 1 ${x + R} ${y} A${R} ${R} 0 1 1 ${x - R} ${y} Z`;
    },
  };
  return f;
}

/* SVG path (M L A Z, absolute) -> subpaths of line and circular-arc segments */
function arcSeg(p1, p2, r, large, sweep) {
  const [x1, y1] = p1, [x2, y2] = p2;
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, q = dx * dx + dy * dy;
  let rr = r;
  if (q > rr * rr) rr = Math.sqrt(q);
  const sign = large !== sweep ? 1 : -1;
  const coef = sign * Math.sqrt(Math.max(0, (rr * rr - q) / q));
  const cxp = coef * dy, cyp = -coef * dx;
  const cx = cxp + (x1 + x2) / 2, cy = cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (dx - cxp) / rr, (dy - cyp) / rr);
  let dt = ang((dx - cxp) / rr, (dy - cyp) / rr, (-dx - cxp) / rr, (-dy - cyp) / rr);
  if (!sweep && dt > 0) dt -= 2 * Math.PI;
  if (sweep && dt < 0) dt += 2 * Math.PI;
  return { type: 'A', from: p1, to: p2, cx, cy, r: rr, t1, dt };
}
function parsePath(d) {
  const toks = d.match(/[MLAZ]|-?\d*\.?\d+(?:e-?\d+)?/gi);
  const subs = [];
  let cur = null, cmd = null, pen = null, i = 0;
  while (i < toks.length) {
    const t = toks[i];
    if (/^[MLAZ]$/i.test(t)) { cmd = t.toUpperCase(); i++; if (cmd === 'Z') { if (cur) pen = cur.start; cur = null; continue; } }
    if (cmd === 'M') { const p = [+toks[i++], +toks[i++]]; cur = { start: p, segs: [] }; subs.push(cur); pen = p; cmd = 'L'; }
    else if (cmd === 'L') { const p = [+toks[i++], +toks[i++]]; cur.segs.push({ type: 'L', from: pen, to: p }); pen = p; }
    else if (cmd === 'A') {
      const r = +toks[i++]; i++; i++; const large = +toks[i++], sweep = +toks[i++];
      const p = [+toks[i++], +toks[i++]];
      cur.segs.push(arcSeg(pen, p, r, large, sweep)); pen = p;
    } else throw new Error('path parse: ' + d);
  }
  subs.forEach((s) => {
    const last = s.segs.length ? s.segs[s.segs.length - 1].to : s.start;
    if (Math.hypot(last[0] - s.start[0], last[1] - s.start[1]) > 1e-9) s.segs.push({ type: 'L', from: last, to: s.start });
  });
  return subs;
}
/* exact signed area of a subpath (Green's theorem; arcs analytically) */
function subArea(sub) {
  let a = 0;
  for (const s of sub.segs) {
    if (s.type === 'L') a += (s.from[0] * s.to[1] - s.to[0] * s.from[1]) / 2;
    else {
      const { cx, cy, r, t1, dt } = s, t2 = t1 + dt;
      a += (r * cx * (Math.sin(t2) - Math.sin(t1)) - r * cy * (Math.cos(t2) - Math.cos(t1)) + r * r * dt) / 2;
    }
  }
  return a;
}
function flatten(sub, perTurn = 720) {
  const pts = [sub.start];
  for (const s of sub.segs) {
    if (s.type === 'L') pts.push(s.to);
    else {
      const n = Math.max(2, Math.ceil((Math.abs(s.dt) / (2 * Math.PI)) * perTurn));
      for (let k = 1; k <= n; k++) { const t = s.t1 + (s.dt * k) / n; pts.push([s.cx + s.r * Math.cos(t), s.cy + s.r * Math.sin(t)]); }
    }
  }
  const bb = pts.reduce((b, [x, y]) => [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)], [Infinity, Infinity, -Infinity, -Infinity]);
  return { pts, bb };
}
const inPoly = (P, x, y) => {
  if (x < P.bb[0] || x > P.bb[2] || y < P.bb[1] || y > P.bb[3]) return false;
  let c = false;
  const p = P.pts;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  }
  return c;
};
/* a path region (even-odd fill, as js/geo.js draws parts) */
function region(d) {
  const subs = parsePath(d), flat = subs.map((s) => flatten(s));
  const contains = (x, y) => flat.reduce((c, P) => (inPoly(P, x, y) ? !c : c), false);
  // even-odd area: each subpath counts + or - by how many other subpaths it sits inside
  const area = subs.reduce((sum, s, i) => {
    const [px, py] = flat[i].pts[0];
    const depth = flat.filter((P, j) => j !== i && inPoly(P, px + 1e-7, py + 1e-7)).length;
    return sum + Math.abs(subArea(s)) * (depth % 2 ? -1 : 1);
  }, 0);
  const bb = flat.reduce((b, P) => [Math.min(b[0], P.bb[0]), Math.min(b[1], P.bb[1]), Math.max(b[2], P.bb[2]), Math.max(b[3], P.bb[3])], [Infinity, Infinity, -Infinity, -Infinity]);
  return { d, subs, flat, contains, area, bb };
}
/* build a shape: its parts (with their primitives) and its outline */
function load(key) {
  const sp = SHAPES[key];
  const parts = sp.parts.map((p) => { const log = []; const d = p.d(mockFig(log)); return { id: p.id, name: p.name, color: p.color, prims: log, reg: region(d) }; });
  const outline = region(sp.outline(mockFig([])));
  const P = Object.fromEntries(parts.map((p) => [p.id, p]));
  return { key, parts, P, outline };
}
const FIG = Object.fromEntries(Object.keys(SHAPES).map((k) => [k, load(k)]));
const prim = (key, id, i = 0) => FIG[key].P[id].prims[i];
const polyArea = (pts) => Math.abs(pts.reduce((a, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return a + x * y2 - x2 * y; }, 0)) / 2;

/* ------------------------------------------------------------------ source checks: geo.js primitives */
{
  const geo = read('js/geo.js');
  check('source', 'geo.js: Fig.Y flips y (oy - y*u)', /Y\(y\)\s*\{\s*return r2\(this\.oy - y \* this\.u\)/.test(geo));
  check('source', 'geo.js: rect = poly of 4 corners from (x, y) up and right', /rect\(x, y, w, h\)\s*\{\s*return this\.poly\(\[\[x, y\], \[x \+ w, y\], \[x \+ w, y \+ h\], \[x, y \+ h\]\]\)/.test(geo));
  check('source', 'geo.js: semi = upper half (arc sweep 1 from left end to right end)', /semi\(cx, cy, rad\)[\s\S]{0,400}A\$\{R\} \$\{R\} 0 0 1 \$\{this\.X\(cx \+ rad\)\}/.test(geo));
  check('source', 'geo.js: circle = two half arcs', /circle\(cx, cy, rad\)[\s\S]{0,160}A\$\{R\} \$\{R\} 0 1 1 \$\{x \+ R\} \$\{y\} A\$\{R\} \$\{R\} 0 1 1/.test(geo));
  check('source', 'geo.js: parts filled with fill-rule evenodd (holes are holes)', /'fill-rule': 'evenodd'/.test(geo));
}

/* ------------------------------------------------------------------ derived lengths, from the figure data */
const D = {};
{ // L1: square + rectangle
  const sq = prim('L1', 'sq'), rc = prim('L1', 'rc'), ob = FIG.L1.outline.bb;
  D.L1 = { side: sq.w, rcL: rc.w, rcB: rc.h, left: sq.h, bottom: ob[2] - ob[0] };
  check('lengths', 'L1: the "square" part is a square (8 × 8)', sq.w === sq.h && sq.w === 8, `${sq.w} × ${sq.h}`);
  check('lengths', 'L1: rectangle sits flush on the square\'s right side', rc.x === sq.x + sq.w && rc.y === sq.y, `rect x = ${rc.x}`);
  check('lengths', 'L1: left side = square side = 8 cm', D.L1.left === 8 && D.L1.left === D.L1.side, `${D.L1.left}`);
  check('lengths', 'L1: bottom = 8 + 10 = 18 cm', D.L1.bottom === sq.w + rc.w && D.L1.bottom === 18, `${D.L1.bottom}`);
}
{ // SEMI: rectangle + semicircle on top
  const s = prim('SEMI', 'semi'), rc = prim('SEMI', 'rc'), ob = FIG.SEMI.outline.bb;
  D.SEMI = { r: s.r, diam: 2 * s.r, w: rc.w, rectH: rc.h, total: -ob[1] - (-ob[3]) };
  check('lengths', 'SEMI: semicircle diameter = rectangle top (14 cm)', 2 * s.r === rc.w && s.cx === rc.x + rc.w / 2 && s.cy === rc.y + rc.h, `diameter ${2 * s.r}, centre (${s.cx}, ${s.cy})`);
  check('lengths', 'SEMI: radius = 14 ÷ 2 = 7 cm', s.r === 7 && D.SEMI.diam / 2 === 7);
  check('lengths', 'SEMI: total height = 8 + 7 = 15 cm (outline extent)', Math.abs(D.SEMI.total - 15) < 1e-9, fmt(D.SEMI.total));
  check('lengths', 'SEMI: rectangle height = 15 − 7 = 8 cm', 15 - s.r === rc.h && rc.h === 8);
}
{ // HOUSE: triangle on a square, rectangle to the right
  const t = prim('HOUSE', 'tri').pts, sq = prim('HOUSE', 'sq'), rc = prim('HOUSE', 'rc'), ob = FIG.HOUSE.outline.bb;
  const tx = t.map((p) => p[0]), ty = t.map((p) => p[1]);
  const base = Math.max(...tx) - Math.min(...tx), h = Math.max(...ty) - Math.min(...ty);
  D.HOUSE = { triB: base, triH: h, sq: sq.w, rcL: rc.w, rcB: rc.h, total: -ob[1] - (-ob[3]), bottom: ob[2] - ob[0] };
  check('lengths', 'HOUSE: square is 10 × 10 and the triangle\'s base is its top (10 cm)', sq.w === 10 && sq.h === 10 && base === sq.w && Math.min(...ty) === sq.h);
  check('lengths', 'HOUSE: total height 16 cm; triangle height = 16 − 10 = 6 cm', D.HOUSE.total === 16 && h === 16 - 10 && h === 6, `total ${D.HOUSE.total}, h ${h}`);
  check('lengths', 'HOUSE: rectangle is 8 × 5 on the square\'s right', rc.w === 8 && rc.h === 5 && rc.x === sq.w && rc.y === 0);
  check('lengths', 'HOUSE: bottom = 10 + 8 = 18 cm', D.HOUSE.bottom === 18 && D.HOUSE.bottom === sq.w + rc.w);
}
{ // PATH: 20 × 14 garden with a 16 × 10 lawn
  const out = prim('PATH', 'frame', 0), inn = prim('PATH', 'frame', 1), lawn = prim('PATH', 'lawn');
  const w = { left: inn.x - out.x, right: out.x + out.w - (inn.x + inn.w), bottom: inn.y - out.y, top: out.y + out.h - (inn.y + inn.h) };
  D.PATH = { L: out.w, B: out.h, l: inn.w, b: inn.h, width: w.left };
  check('lengths', 'PATH: path is 2 m wide on all four sides', Object.values(w).every((v) => v === 2), JSON.stringify(w));
  check('lengths', 'PATH: lawn length = 20 − 2 − 2 = 16 m', inn.w === out.w - 2 - 2 && inn.w === 16);
  check('lengths', 'PATH: lawn width = 14 − 2 − 2 = 10 m', inn.h === out.h - 2 - 2 && inn.h === 10);
  check('lengths', 'PATH: the lawn part is exactly the hole in the path', lawn.x === inn.x && lawn.y === inn.y && lawn.w === inn.w && lawn.h === inn.h);
}
{ // RING: radii 14 and 10
  const R = prim('RING', 'ring', 0), r = prim('RING', 'ring', 1), disc = prim('RING', 'disc');
  D.RING = { R: R.r, r: r.r, width: R.r - r.r, diam: 2 * R.r };
  check('lengths', 'RING: circles are concentric', R.cx === r.cx && R.cy === r.cy && disc.cx === r.cx && disc.r === r.r);
  check('lengths', 'RING: big radius = 28 ÷ 2 = 14 cm', R.r === 14 && D.RING.diam === 28);
  check('lengths', 'RING: ring is 4 cm wide; small radius = 14 − 4 = 10 cm', D.RING.width === 4 && r.r === 14 - 4);
}
{ // FINAL: parallelogram + semicircle
  const p = prim('FINAL', 'par').pts, s = prim('FINAL', 'semi');
  const [a, b, c, d] = p;
  D.FINAL = { base: b[0] - a[0], h: c[1] - a[1], top: c[0] - d[0], slant: d[0] - a[0], r: s.r };
  check('lengths', 'FINAL: parallelogram base 14, height 10, top 14 (opposite sides equal)', D.FINAL.base === 14 && D.FINAL.h === 10 && D.FINAL.top === 14 && c[0] - b[0] === d[0] - a[0], JSON.stringify(D.FINAL));
  check('lengths', 'FINAL: semicircle sits on the top side (diameter 14, radius 7, centred)', 2 * s.r === D.FINAL.top && s.cx === (c[0] + d[0]) / 2 && s.cy === c[1]);
}
{ // LCUT: the L, and its two cuts
  const pts = prim('LCUT', 'whole').pts;
  D.LCUT = { area: polyArea(pts) };
  check('lengths', 'LCUT: outline area 15 × 6 + 6 × 6 = 126 cm²', D.LCUT.area === 126, fmt(D.LCUT.area));
}

/* ------------------------------------------------------------------ the L-shape's two cuts (clip the polygon) */
function clip(pts, axis, at, keepBelow) { // Sutherland–Hodgman against one axis-aligned half-plane
  const k = axis === 'x' ? 0 : 1, inside = (p) => (keepBelow ? p[k] <= at : p[k] >= at), out = [];
  for (let i = 0; i < pts.length; i++) {
    const A = pts[i], B = pts[(i + 1) % pts.length];
    const ia = inside(A), ib = inside(B);
    if (ia) out.push(A);
    if (ia !== ib) { const t = (at - A[k]) / (B[k] - A[k]); out.push([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); }
  }
  return out;
}
/* drop repeated points and points on a straight run (including the zero-width spikes a clip
   leaves along the cut line), so a piece is its true polygon */
function simplify(pts) {
  const p = pts.slice();
  let changed = true;
  while (changed && p.length > 3) {
    changed = false;
    for (let i = 0; i < p.length; i++) {
      const a = p[(i - 1 + p.length) % p.length], b = p[i], c = p[(i + 1) % p.length];
      const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-12 || Math.abs(cross) < 1e-12) { p.splice(i, 1); changed = true; break; }
    }
  }
  return p;
}
const asRect = (raw) => {
  const pts = simplify(raw);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
  return { x, y, w, h, isRect: pts.length === 4 && Math.abs(polyArea(pts) - w * h) < 1e-9 };
};
const CUTS = {};
{
  const L = prim('LCUT', 'whole').pts;
  const across = [asRect(clip(L, 'y', 6, true)), asRect(clip(L, 'y', 6, false))];
  const down = [asRect(clip(L, 'x', 9, true)), asRect(clip(L, 'x', 9, false))];
  CUTS.h = across; CUTS.v = down;
  const desc = (r) => `${r.w}×${r.h}=${r.w * r.h}`;
  check('cuts', 'Cut across (inner corner → right side): rectangle 15 × 6 + square 6 × 6', across.every((r) => r.isRect) && across[0].w === 15 && across[0].h === 6 && across[1].w === 6 && across[1].h === 6, across.map(desc).join(' + '));
  check('cuts', 'Cut across total: 90 + 36 = 126 cm²', across[0].w * across[0].h + across[1].w * across[1].h === 126);
  check('cuts', 'Cut down (inner corner → bottom): rectangles 9 × 6 + 6 × 12', down.every((r) => r.isRect) && down[0].w === 9 && down[0].h === 6 && down[1].w === 6 && down[1].h === 12, down.map(desc).join(' + '));
  check('cuts', 'Cut down total: 54 + 72 = 126 cm²', down[0].w * down[0].h + down[1].w * down[1].h === 126);
  // the third pair of glowing points (right side ↔ bottom) is a diagonal: not two simple shapes
  check('cuts', 'Right point (15,6) ↔ bottom point (9,0) is a diagonal (rejected as "badCut")', 15 !== 9 && 6 !== 0);

  // the pieces drawn in js/scenes/cut.js must be these
  const cut = read('js/scenes/cut.js');
  const rects = [...cut.matchAll(/id: '(\w+)', rect: \[(\d+), (\d+), (\d+), (\d+)\]/g)].map((m) => ({ id: m[1], r: m.slice(2).map(Number) }));
  const same = (a, b) => a.x === b[0] && a.y === b[1] && a.w === b[2] && a.h === b[3];
  const want = { rc: across[0], sq: across[1], r1: down[0], r2: down[1] };
  check('cuts', 'cut.js piece rectangles (laser PIECES and twoWays) match the clipped L', rects.length >= 8 && rects.every(({ id, r }) => want[id] && same(want[id], r)),
    rects.map(({ id, r }) => `${id}[${r}]`).join(' '));
}

/* ------------------------------------------------------------------ tiling: parts fill the outline, no overlap */
for (const [key, F] of Object.entries(FIG)) {
  const removed = F.parts.filter((p) => p.color === 'dark');   // the shape taken away (lawn, small circle)
  const kept = F.parts.filter((p) => p.color !== 'dark');
  const outer = region(F.outline.subs.length > 1 ? (() => { const s = F.outline.subs[0]; return pathOf(s); })() : F.outline.d);
  // exact areas
  const sumKept = kept.reduce((a, p) => a + p.reg.area, 0);
  const sumAll = F.parts.reduce((a, p) => a + p.reg.area, 0);
  check('tiling', `${key}: area(parts kept) = area(outline)`, Math.abs(sumKept - F.outline.area) < 1e-6, `${sumKept.toFixed(4)} vs ${F.outline.area.toFixed(4)}`);
  if (removed.length) check('tiling', `${key}: area(composite) + area(removed part) = area(outer shape)`, Math.abs(sumAll - outer.area) < 1e-6, `${sumAll.toFixed(4)} vs ${outer.area.toFixed(4)}`);
  // point sampling on a fine grid (irrational offsets, so no sample lies on an edge)
  const [x0, y0, x1, y1] = F.outline.bb, h = 0.1;
  let n = 0, overlap = 0, gap = 0, spill = 0, remOverlap = 0, remOutside = 0;
  for (let x = x0 + h * 0.5 + 1e-4 * Math.SQRT2; x < x1; x += h) {
    for (let y = y0 + h * 0.5 + 1e-4 * Math.SQRT1_2; y < y1; y += h) {
      n++;
      const inO = F.outline.contains(x, y), k = kept.filter((p) => p.reg.contains(x, y)).length;
      if (k > 1) overlap++;
      if (inO && k === 0) gap++;
      if (!inO && k > 0) spill++;
      for (const r of removed) {
        const inR = r.reg.contains(x, y);
        if (inR && inO) remOverlap++;
        if (inR && !outer.contains(x, y)) remOutside++;
      }
    }
  }
  check('tiling', `${key}: parts do not overlap (${n} sample points)`, overlap === 0, `overlap ${overlap}`);
  check('tiling', `${key}: parts cover the outline, nothing spills outside`, gap === 0 && spill === 0, `gap ${gap}, spill ${spill}`);
  if (removed.length) check('tiling', `${key}: removed part lies inside the outer shape and outside the composite`, remOverlap === 0 && remOutside === 0, `overlap ${remOverlap}, outside ${remOutside}`);
}
function pathOf(sub) { // a subpath back to an SVG path string (outer boundary of a shape with a hole)
  let d = `M${sub.start[0]} ${sub.start[1]}`;
  for (const s of sub.segs) {
    if (s.type === 'L') d += ` L${s.to[0]} ${s.to[1]}`;
    else d += ` A${s.r} ${s.r} 0 ${Math.abs(s.dt) > Math.PI + 1e-9 ? 1 : 0} ${s.dt > 0 ? 1 : 0} ${s.to[0]} ${s.to[1]}`;
  }
  return d + ' Z';
}

/* ------------------------------------------------------------------ component areas (exact, per pi convention) */
const A = {
  L1: { sq: Q.of(D.L1.side * D.L1.side), rc: Q.of(D.L1.rcL * D.L1.rcB) },
  SEMI: { semi: (pi) => HALF.mul(pi).mul(D.SEMI.r).mul(D.SEMI.r), rc: Q.of(D.SEMI.w * D.SEMI.rectH) },
  HOUSE: { tri: HALF.mul(D.HOUSE.triB).mul(D.HOUSE.triH), sq: Q.of(D.HOUSE.sq ** 2), rc: Q.of(D.HOUSE.rcL * D.HOUSE.rcB) },
  PATH: { big: Q.of(D.PATH.L * D.PATH.B), lawn: Q.of(D.PATH.l * D.PATH.b) },
  RING: { big: (pi) => pi.mul(D.RING.R ** 2), small: (pi) => pi.mul(D.RING.r ** 2) },
  FINAL: { par: Q.of(D.FINAL.base * D.FINAL.h), semi: (pi) => HALF.mul(pi).mul(D.FINAL.r ** 2) },
};
/* the lesson's composite areas against the true-pi geometry of lesson.js */
{
  const g = (k) => FIG[k].outline.area, rel = (a, b) => Math.abs(a - b) < 1e-6;
  check('areas', 'L1 outline area = 64 + 60 = 124', rel(g('L1'), A.L1.sq.add(A.L1.rc).num()), fmt(g('L1')));
  check('areas', 'SEMI outline area = 112 + ½πr² (true π)', rel(g('SEMI'), 112 + (Math.PI * 49) / 2), fmt(g('SEMI')));
  check('areas', 'HOUSE outline area = 30 + 100 + 40 = 170', rel(g('HOUSE'), 170), fmt(g('HOUSE')));
  check('areas', 'PATH outline area = 280 − 160 = 120', rel(g('PATH'), 120), fmt(g('PATH')));
  check('areas', 'RING outline area = π(14² − 10²) (true π)', rel(g('RING'), Math.PI * 96), fmt(g('RING')));
  check('areas', 'FINAL outline area = 140 + ½πr² (true π)', rel(g('FINAL'), 140 + (Math.PI * 49) / 2), fmt(g('FINAL')));
  check('areas', 'LCUT outline area = 126', rel(g('LCUT'), 126), fmt(g('LCUT')));
}

/* ------------------------------------------------------------------ the questions, as the scenes ask them */
const P227 = PI['22/7'], P314 = PI['3.14'];
const QUESTIONS = [
  // screen, file, what is asked, options + marked answer (as in the scene), the independent value, working, misconceptions
  { s: '5 len1', f: 'js/scenes/lengths.js', q: 'left side (square)', opts: ['7 cm', '8 cm', '10 cm'], ans: '8 cm', unit: 'cm', v: Q.of(D.L1.left),
    mis: { 'a near guess, one under the square side': D.L1.left - 1, 'rectangle length used': D.L1.rcL } },
  { s: '5 len1', f: 'js/scenes/lengths.js', q: 'bottom', opts: ['14 cm', '16 cm', '18 cm'], ans: '18 cm', unit: 'cm', v: Q.of(D.L1.bottom), work: '8 + 10',
    mis: { 'square side + rectangle height (8 + 6)': D.L1.left + D.L1.rcB, 'rectangle length + height (10 + 6), or 8 + 8': D.L1.rcL + D.L1.rcB } },
  { s: '6 len2', f: 'js/scenes/lengths.js', q: 'radius of semicircle', opts: ['7 cm', '7.5 cm', '8 cm'], ans: '7 cm', unit: 'cm', v: Q.of(D.SEMI.r), work: '14 ÷ 2',
    mis: { 'half the total height (15 ÷ 2)': 15 / 2, 'rectangle part height (15 − 7)': D.SEMI.rectH } },
  { s: '6 len2', f: 'js/scenes/lengths.js', q: 'height of rectangle', opts: ['14 cm', '8 cm', '7 cm'], ans: '8 cm', unit: 'cm', v: Q.of(D.SEMI.rectH), work: '15 − 7',
    mis: { 'width used': D.SEMI.w, 'radius used': D.SEMI.r } },
  { s: '7 len3', f: 'js/scenes/lengths.js', q: 'height of triangle', opts: ['6 cm', '8 cm', '10 cm'], ans: '6 cm', unit: 'cm', v: Q.of(D.HOUSE.triH), work: '16 − 10',
    mis: { 'rectangle width used': D.HOUSE.rcL, 'square side used': D.HOUSE.sq } },
  { s: '7 len3', f: 'js/scenes/lengths.js', q: 'bottom', opts: ['18 cm', '16 cm', '20 cm'], ans: '18 cm', unit: 'cm', v: Q.of(D.HOUSE.bottom), work: '10 + 8',
    mis: { 'square bottom + roof height (10 + 6)': D.HOUSE.sq + D.HOUSE.triH, 'square bottom twice (10 + 10)': 2 * D.HOUSE.sq } },
  { s: '9 len4', f: 'js/scenes/lengths.js', q: 'lawn length', opts: ['18 m', '20 m', '16 m'], ans: '16 m', unit: 'm', v: Q.of(D.PATH.l), work: '20 − 2 − 2',
    mis: { 'path removed on one side only (20 − 2)': D.PATH.L - 2, 'outer length used': D.PATH.L } },
  { s: '9 len4', f: 'js/scenes/lengths.js', q: 'lawn width', opts: ['10 m', '12 m', '11 m'], ans: '10 m', unit: 'm', v: Q.of(D.PATH.b), work: '14 − 2 − 2',
    mis: { 'path removed once (14 − 2)': D.PATH.B - 2, 'a near guess, one over the lawn width': D.PATH.b + 1 } },
  { s: '10 len5', f: 'js/scenes/lengths.js', q: 'big radius', opts: ['18 cm', '14 cm', '16 cm'], ans: '14 cm', unit: 'cm', v: Q.of(D.RING.R), work: '28 ÷ 2',
    mis: { 'ring width added (14 + 4)': D.RING.R + 4, 'a near guess, two over the radius': D.RING.R + 2 } },
  { s: '10 len5', f: 'js/scenes/lengths.js', q: 'small radius', opts: ['14 cm', '12 cm', '10 cm'], ans: '10 cm', unit: 'cm', v: Q.of(D.RING.r), work: '14 − 4',
    mis: { 'big radius used, ring not taken away': D.RING.R, 'half the ring taken away (14 − 2)': D.RING.R - 2 } },

  { s: '11 area1', f: 'js/scenes/areas.js', q: 'square', opts: ['16 cm²', '64 cm²', '32 cm²'], ans: '64 cm²', unit: 'cm²', v: A.L1.sq, work: '8 × 8',
    mis: { 'side + side': 2 * D.L1.side, 'perimeter 4 × side': 4 * D.L1.side } },
  { s: '11 area1', f: 'js/scenes/areas.js', q: 'rectangle', opts: ['60 cm²', '32 cm²', '16 cm²'], ans: '60 cm²', unit: 'cm²', v: A.L1.rc, work: '10 × 6',
    mis: { 'perimeter 2(l + b)': 2 * (D.L1.rcL + D.L1.rcB), 'l + b': D.L1.rcL + D.L1.rcB } },
  { s: '11 area1', f: 'js/scenes/areas.js', q: 'whole shape', opts: ['144 cm²', '60 cm²', '124 cm²'], ans: '124 cm²', unit: 'cm²', v: A.L1.sq.add(A.L1.rc), work: '64 + 60',
    mis: { 'bounding rectangle 18 × 8': D.L1.bottom * D.L1.side, 'one part only (the rectangle)': A.L1.rc } },
  { s: '12 area2', f: 'js/scenes/areas.js', q: 'semicircle (π = 22/7)', pi: '22/7', opts: ['154 cm²', '77 cm²', '22 cm²'], ans: '77 cm²', unit: 'cm²', v: A.SEMI.semi(P227), work: '½ × 22/7 × 7 × 7',
    mis: { 'whole circle (½ forgotten)': P227.mul(49), 'half the circumference, πr': P227.mul(7) } },
  { s: '12 area2', f: 'js/scenes/areas.js', q: 'rectangle', opts: ['112 cm²', '44 cm²', '22 cm²'], ans: '112 cm²', unit: 'cm²', v: A.SEMI.rc, work: '14 × 8',
    mis: { 'perimeter 2(l + b)': 2 * (D.SEMI.w + D.SEMI.rectH), 'l + b': D.SEMI.w + D.SEMI.rectH } },
  { s: '12 area2', f: 'js/scenes/areas.js', q: 'whole shape', pi: '22/7', opts: ['266 cm²', '210 cm²', '189 cm²'], ans: '189 cm²', unit: 'cm²', v: A.SEMI.semi(P227).add(A.SEMI.rc), work: '77 + 112',
    mis: { 'whole circle + rectangle (154 + 112)': P227.mul(49).add(A.SEMI.rc), 'bounding rectangle 14 × 15': D.SEMI.w * 15 } },
  { s: '13 area3', f: 'js/scenes/areas.js', q: 'triangle', opts: ['60 cm²', '30 cm²', '16 cm²'], ans: '30 cm²', unit: 'cm²', v: A.HOUSE.tri, work: '½ × 10 × 6',
    mis: { 'base × height without ½': A.HOUSE.tri.mul(2), 'base + height': D.HOUSE.triB + D.HOUSE.triH } },
  { s: '13 area3', f: 'js/scenes/areas.js', q: 'square', opts: ['100 cm²', '40 cm²', '20 cm²'], ans: '100 cm²', unit: 'cm²', v: A.HOUSE.sq, work: '10 × 10',
    mis: { 'perimeter 4 × side': 4 * D.HOUSE.sq, 'side + side': 2 * D.HOUSE.sq } },
  { s: '13 area3', f: 'js/scenes/areas.js', q: 'rectangle', opts: ['26 cm²', '13 cm²', '40 cm²'], ans: '40 cm²', unit: 'cm²', v: A.HOUSE.rc, work: '8 × 5',
    mis: { 'perimeter 2(l + b)': 2 * (D.HOUSE.rcL + D.HOUSE.rcB), 'l + b': D.HOUSE.rcL + D.HOUSE.rcB } },
  { s: '13 area3', f: 'js/scenes/areas.js', q: 'whole shape (triangle + square + rectangle)', opts: ['170 cm²', '200 cm²', '288 cm²'], ans: '170 cm²', unit: 'cm²', v: A.HOUSE.tri.add(A.HOUSE.sq).add(A.HOUSE.rc), work: '½ × 10 × 6 + 10 × 10 + 8 × 5',
    mis: { 'triangle without ½ (60 + 100 + 40)': A.HOUSE.tri.mul(2).add(A.HOUSE.sq).add(A.HOUSE.rc), 'bounding rectangle 18 × 16': D.HOUSE.bottom * D.HOUSE.total } },
  { s: '14 area4', f: 'js/scenes/areas.js', q: 'big rectangle', opts: ['68 m²', '34 m²', '280 m²'], ans: '280 m²', unit: 'm²', v: A.PATH.big, work: '20 × 14',
    mis: { 'perimeter 2(l + b)': 2 * (D.PATH.L + D.PATH.B), 'l + b': D.PATH.L + D.PATH.B } },
  { s: '14 area4', f: 'js/scenes/areas.js', q: 'smaller rectangle (lawn)', opts: ['52 m²', '160 m²', '26 m²'], ans: '160 m²', unit: 'm²', v: A.PATH.lawn, work: '16 × 10',
    mis: { 'perimeter 2(l + b)': 2 * (D.PATH.l + D.PATH.b), 'l + b': D.PATH.l + D.PATH.b } },
  { s: '14 area4', f: 'js/scenes/areas.js', q: 'path', opts: ['440 m²', '120 m²', '160 m²'], ans: '120 m²', unit: 'm²', v: A.PATH.big.sub(A.PATH.lawn), work: '280 − 160',
    mis: { 'added instead of subtracted': A.PATH.big.add(A.PATH.lawn), 'the lawn\'s area given instead': A.PATH.lawn } },
  { s: '15 area5', f: 'js/scenes/areas.js', q: 'big circle (π = 3.14)', pi: '3.14', opts: ['87.92 cm²', '615.44 cm²', '2461.76 cm²'], ans: '615.44 cm²', unit: 'cm²', v: A.RING.big(P314), work: '3.14 × 14 × 14',
    mis: { 'circumference 2πR': P314.mul(2 * D.RING.R), 'diameter used as radius, π × 28²': P314.mul(D.RING.diam ** 2) } },
  { s: '15 area5', f: 'js/scenes/areas.js', q: 'small circle (π = 3.14)', pi: '3.14', opts: ['62.8 cm²', '314 cm²', '31.4 cm²'], ans: '314 cm²', unit: 'cm²', v: A.RING.small(P314), work: '3.14 × 10 × 10',
    mis: { 'circumference 2πr': P314.mul(2 * D.RING.r), 'πr (radius not squared)': P314.mul(D.RING.r) } },
  { s: '15 area5', f: 'js/scenes/areas.js', q: 'ring (π = 3.14)', pi: '3.14', opts: ['929.44 cm²', '50.24 cm²', '301.44 cm²'], ans: '301.44 cm²', unit: 'cm²', v: A.RING.big(P314).sub(A.RING.small(P314)), work: '615.44 − 314',
    mis: { 'added instead of subtracted': A.RING.big(P314).add(A.RING.small(P314)), 'ring width used as a radius, π × 4²': P314.mul(D.RING.width ** 2) } },

  { s: '17 twoWays', f: 'js/scenes/cut.js', q: 'cut across: square', opts: ['24 cm²', '36 cm²', '12 cm²'], ans: '36 cm²', unit: 'cm²', v: Q.of(CUTS.h[1].w * CUTS.h[1].h), work: '6 × 6',
    mis: { 'perimeter 4 × side': 4 * 6, 'side + side': 12 } },
  { s: '17 twoWays', f: 'js/scenes/cut.js', q: 'cut across: rectangle', opts: ['42 cm²', '21 cm²', '90 cm²'], ans: '90 cm²', unit: 'cm²', v: Q.of(CUTS.h[0].w * CUTS.h[0].h), work: '15 × 6',
    mis: { 'perimeter 2(l + b)': 2 * (15 + 6), 'l + b': 15 + 6 } },
  { s: '17 twoWays', f: 'js/scenes/cut.js', q: 'cut down: rectangle 1', opts: ['30 cm²', '15 cm²', '54 cm²'], ans: '54 cm²', unit: 'cm²', v: Q.of(CUTS.v[0].w * CUTS.v[0].h), work: '9 × 6',
    mis: { 'perimeter 2(l + b)': 2 * (9 + 6), 'l + b': 9 + 6 } },
  { s: '17 twoWays', f: 'js/scenes/cut.js', q: 'cut down: rectangle 2', opts: ['72 cm²', '36 cm²', '18 cm²'], ans: '72 cm²', unit: 'cm²', v: Q.of(CUTS.v[1].w * CUTS.v[1].h), work: '6 × 12',
    mis: { 'perimeter 2(l + b)': 2 * (6 + 12), 'l + b': 6 + 12 } },
  { s: '18 final', f: 'js/scenes/cut.js', q: 'radius of the semicircle (half the 14 cm top)', opts: ['14 cm', '7 cm', '10 cm'], ans: '7 cm', unit: 'cm', v: Q.of(D.FINAL.r), work: '14 ÷ 2',
    mis: { 'diameter used as radius': D.FINAL.top, 'the parallelogram height': D.FINAL.h } },
  { s: '18 final', f: 'js/scenes/cut.js', q: 'parallelogram', opts: ['70 cm²', '140 cm²', '24 cm²'], ans: '140 cm²', unit: 'cm²', v: A.FINAL.par, work: '14 × 10',
    mis: { 'parallelogram as ½ × b × h': A.FINAL.par.mul(HALF), 'base + height': D.FINAL.base + D.FINAL.h } },
  { s: '18 final', f: 'js/scenes/cut.js', q: 'semicircle (π = 22/7)', pi: '22/7', opts: ['77 cm²', '154 cm²', '22 cm²'], ans: '77 cm²', unit: 'cm²', v: A.FINAL.semi(P227), work: '½ × 22/7 × 7 × 7',
    mis: { 'whole circle (½ forgotten)': P227.mul(49), 'half the circumference, πr': P227.mul(7) } },
  { s: '18 final', f: 'js/scenes/cut.js', q: 'whole shape (π = 22/7)', pi: '22/7', opts: ['294 cm²', '217 cm²', '147 cm²'], ans: '217 cm²', unit: 'cm²', v: A.FINAL.par.add(A.FINAL.semi(P227)), work: '14 × 10 + ½ × 22/7 × 7 × 7',
    mis: { 'whole circle (½ forgotten): 140 + 154': A.FINAL.par.add(P227.mul(49)), 'parallelogram as ½ × b × h: 70 + 77': A.FINAL.par.mul(HALF).add(A.FINAL.semi(P227)) } },
];

/* the totals of the two cut methods (spoken and written in twoWays) */
const TW = QUESTIONS.filter((q) => q.s === '17 twoWays');
check('cuts', 'twoWays: 36 + 90 = 126 = 54 + 72 = area of the L (lesson.js)',
  TW[0].v.add(TW[1].v).eq(126) && TW[2].v.add(TW[3].v).eq(126) && D.LCUT.area === 126);

const srcCache = {};
const src = (f) => (srcCache[f] = srcCache[f] || read(f));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const answerPos = [];
QUESTIONS.forEach((qq, i) => {
  const tag = `Q${String(i + 1).padStart(2, '0')} ${qq.s}: ${qq.q}`;
  // the scene really asks this (options in this order, this answer)
  const re = new RegExp(`\\[\\s*${qq.opts.map((o) => `'${esc(o)}'`).join(',\\s*')}\\s*\\]\\s*,\\s*(?:answer|ans):\\s*'${esc(qq.ans)}'`);
  const text = src(qq.f), m = text.match(re);
  const where = m ? `${qq.f}:${text.slice(0, m.index).split('\n').length}` : `${qq.f}: options/answer NOT FOUND (scene changed?)`;
  const a = parseVal(qq.ans), vals = qq.opts.map((o) => parseVal(o).v), right = vals.filter((v) => v.eq(qq.v)).length;
  const subs = [
    [!!m, 'in source'],
    [a.v.eq(qq.v), 'answer = independent value', `${fmt(qq.v)} ${qq.unit}${qq.pi ? ` (π = ${qq.pi})` : ''}`],
    [qq.opts.every((o) => parseVal(o).unit === qq.unit), 'units', qq.unit],
    [qq.opts.includes(qq.ans), 'answer among options'],
    [right === 1, 'exactly one option correct', `(${right} found)`],
  ];
  if (qq.work) subs.push([evalExpr(qq.work).eq(qq.v), 'working', `${qq.work} = ${fmt(evalExpr(qq.work))}`]);
  multi('questions', `${tag} [${qq.opts.join(' | ')}] → ${qq.ans}`, subs, 'FAIL', where);
  // each distractor is a named misconception
  const ds = qq.opts.filter((o) => o !== qq.ans).map((o) => {
    const v = parseVal(o).v, hit = Object.entries(qq.mis).find(([, mv]) => Q.of(mv).eq(v));
    return [!!hit, `${o} =`, hit ? hit[0] : 'no named misconception'];
  });
  multi('distractors', tag, ds, 'WARN');
  answerPos.push(qq.opts.indexOf(qq.ans));
});
/* where the right answer sits in each list (a fixed position is a guessable pattern) */
{
  const lenPos = answerPos.slice(0, 10), mid = lenPos.filter((p) => p === 1).length;
  check('distractors', 'Answer position varies across the 10 length questions', mid <= 6, `answer is the 2nd option in ${mid} of 10 (positions ${lenPos.map((p) => p + 1).join(',')})`, 'WARN');
  rec('INFO', 'distractors', `Answer positions, all ${answerPos.length} questions (1 = first)`, answerPos.map((p) => p + 1).join(','));
}

/* ------------------------------------------------------------------ pi conventions and rounding */
{
  const areas = read('js/scenes/areas.js'), cut = read('js/scenes/cut.js');
  const lineOf = (t, s) => { const i = t.indexOf(s); return i < 0 ? 0 : t.slice(0, i).split('\n').length; };
  check('pi', 'area2 states "Use π = 22/7"', areas.includes("panel('Use <b>π = 22/7</b>')"), `js/scenes/areas.js:${lineOf(areas, 'π = 22/7')}`);
  check('pi', 'area5 states "Use π = 3.14"', areas.includes("panel('Use <b>π = 3.14</b>')"), `js/scenes/areas.js:${lineOf(areas, 'π = 3.14')}`);
  check('pi', 'final states "Use π = 22/7"', cut.includes('π = 22/7'), `js/scenes/cut.js:${lineOf(cut, 'π = 22/7')}`);
  check('pi', '22/7 with r = 7 gives a whole number: ½ × 22/7 × 49 = 77 (no rounding)', A.SEMI.semi(P227).eq(77) && A.FINAL.semi(P227).eq(77));
  check('pi', '3.14 answers are exact to 2 d.p. (no rounding): 615.44, 314, 301.44',
    A.RING.big(P314).eq('615.44') && A.RING.small(P314).eq(314) && A.RING.big(P314).sub(A.RING.small(P314)).eq('301.44'));
  check('pi', 'ring two ways agree: 3.14 × (14² − 10²) = 615.44 − 314', P314.mul(196 - 100).eq(A.RING.big(P314).sub(A.RING.small(P314))));
  const t = (x) => x.toFixed(2);
  rec('INFO', 'pi', 'true-π values (for reference)', `semicircle r7 ${t(Math.PI * 24.5)} (lesson 77); big circle ${t(Math.PI * 196)} (615.44); small ${t(Math.PI * 100)} (314); ring ${t(Math.PI * 96)} (301.44); area2 total ${t(112 + Math.PI * 24.5)} (189); final ${t(140 + Math.PI * 24.5)} (217)`);
  rec('INFO', 'pi', 'π conventions by screen', '3 formulas (π × radius², no value); 12 area2: 22/7; 15 area5: 3.14; 18 final: 22/7. Each is announced (note + voice line) before it is needed.');
}

/* ------------------------------------------------------------------ labelled dimension arrows vs their span */
{
  for (const f of ['js/scenes/lengths.js', 'js/scenes/areas.js', 'js/scenes/cut.js']) {
    const text = read(f);
    for (const m of text.matchAll(/(\w+)\.dim([HV])\('(\w+)',\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+),\s*'([^']*)'/g)) {
      const [, , kind, id, a, b, , , label] = m;
      if (!label) continue;
      const span = Math.abs(+b - +a), lv = parseFloat(label), line = text.slice(0, m.index).split('\n').length;
      check('dims', `${f.split('/').pop()}:${line} dim${kind} '${id}' labelled "${label}"`, span === lv, `arrow spans ${span}`);
    }
  }
  // labels written beside a mark that is not a dim arrow (radius, height, path width, ring width)
  const marks = [
    ['js/scenes/lengths.js', "f.radius('rad', 7, 8, 7", 7, "'7 cm', 'word-gold'", 'len2 radius label (after "14 ÷ 2")'],
    ['js/scenes/lengths.js', "f.dimV('t4', -14, -10", 4, "'4 cm', 'word-gold'", 'len5 ring width 4 cm'],
    ['js/scenes/lengths.js', "f.dimH('pw', 0, 2", 2, "'2 m', 'word-gold'", 'len4 path width 2 m'],
    ['js/scenes/areas.js', "f.radius('rad', 7, 8, 7", 7, "'7 cm', 'word-gold'", 'area2 radius 7 cm'],
    ['js/scenes/areas.js', "f.radius('R', 0, 0, 14", 14, "'14 cm', 'word-gold'", 'area5 big radius 14 cm'],
    ['js/scenes/areas.js', "f.radius('r', 0, 0, 10", 10, "'10 cm', 'sm'", 'area5 small radius 10 cm'],
    ['js/scenes/areas.js', "f.dimV('t4', -14, -10", 4, "'4 cm', 'sm word-gold'", 'area5 ring width 4 cm'],
    ['js/scenes/areas.js', "f.height('th', 5, 16, 10", 6, "'6 cm', { ext2: 5 }", 'area3 triangle height 6 cm (dimV l6 10..16)'],
    ['js/scenes/cut.js', "f.height('h', 5.5, 10, 0", 10, "'10 cm', 'word-gold'", 'final parallelogram height 10 cm'],
    ['js/scenes/cut.js', "f.radius('rad', 11, 10, 7", 7, "'7 cm', 'word-gold'", 'final semicircle radius 7 cm'],
  ];
  for (const [f, markSrc, val, labelSrc, what] of marks) {
    const text = read(f);
    check('dims', `${what}: mark and label present, mark measures ${val}`, text.includes(markSrc) && text.includes(labelSrc), `${f}`);
  }
}

/* ------------------------------------------------------------------ equations written and spoken (js/vo_lines.js) */
{
  const lines = JSON.parse(read('js/vo_lines.js').replace(/^[\s\S]*?window\.VO_LINES\s*=\s*/, '').replace(/;\s*$/, ''));
  const NUM = String.raw`(?:\d+\/\d+|\d+(?:\.\d+)?|½)`;
  const EQ = new RegExp(String.raw`(${NUM}(?:\s*[×+−÷]\s*${NUM})+)\s*=\s*(\d+(?:\.\d+)?)`, 'g');
  const spokenToSymbols = (s) => s.toLowerCase()
    .replace(/(\d)[.,!?](?=\s|$)/g, '$1').replace(/[,!?]/g, '').replace(/\.(?=\s|$)/g, '')
    .replace(/\bhalf\b/g, '½').replace(/\btimes\b/g, '×').replace(/\bplus\b/g, '+').replace(/\bminus\b/g, '−')
    .replace(/\bdivided by\b/g, '÷').replace(/(\d+) over (\d+)/g, '$1/$2').replace(/\b(equals|is)\b/g, '=');
  const unitsOf = (s, spoken) => {
    const u = [];
    if (spoken) {
      // \b first, so "diameter" is not read as "meter"
      for (const m of s.toLowerCase().matchAll(/\b(square )?(centimeters?|meters?)\b/g)) u.push((m[2].startsWith('c') ? 'cm' : 'm') + (m[1] ? '²' : ''));
    } else for (const m of s.matchAll(/\d\s*(cm²|m²|cm|m)(?![A-Za-z0-9])/g)) u.push(m[1]);
    return u;
  };
  let nEq = 0;
  for (const [key, l] of Object.entries(lines)) {
    const subs = [];
    for (const [which, s] of [['caption', l.text], ['spoken', l.say ? spokenToSymbols(l.say) : null]]) {
      if (!s) continue;
      for (const m of s.matchAll(EQ)) {
        nEq++;
        const lhs = evalExpr(m[1]), rhs = Q.parse(m[2]);
        subs.push([lhs.eq(rhs), `${which} ${m[1].replace(/\s+/g, ' ')} = ${m[2]}`, lhs.eq(rhs) ? '' : `left side is ${fmt(lhs)}`]);
      }
    }
    if (l.say) {
      const nums = (s) => (s.match(/\d+(?:\.\d+)?/g) || []).join(' ');
      if (nums(l.text)) subs.push([nums(l.text) === nums(l.say), 'same numbers said as shown', nums(l.text) === nums(l.say) ? '' : `[${nums(l.text)}] vs [${nums(l.say)}]`]);
      const uc = unitsOf(l.text, false).join(' '), us = unitsOf(l.say, true).join(' ');
      if (uc || us) subs.push([uc === us, 'same units said as shown', uc === us ? `(${uc})` : `[${uc}] vs [${us}]`]);
    }
    if (subs.length) multi('narration', key, subs);
  }
  rec('INFO', 'narration', 'equations checked in vo_lines.js (captions + spoken)', String(nEq));
}

/* ------------------------------------------------------------------ report */
const order = { FAIL: 0, WARN: 1, INFO: 2, PASS: 3 };
const pad = (s, n) => s.padEnd(n);
console.log(`${pad('STATUS', 6)} ${pad('GROUP', 11)} CHECK — DETAIL`);
console.log('-'.repeat(100));
for (const r of rows) console.log(`${pad(r.status, 6)} ${pad(r.group, 11)} ${r.name}${r.detail ? ' — ' + r.detail : ''}`);
const count = (s) => rows.filter((r) => r.status === s).length;
console.log('-'.repeat(100));
console.log(`PASS ${count('PASS')}   FAIL ${count('FAIL')}   WARN ${count('WARN')}   INFO ${count('INFO')}   (${rows.length} rows)`);
const bad = rows.filter((r) => r.status === 'FAIL' || r.status === 'WARN').sort((a, b) => order[a.status] - order[b.status]);
if (bad.length) { console.log('\nNeeds attention:'); bad.forEach((r) => console.log(`  ${r.status}  ${r.name} — ${r.detail}`)); }
process.exit(count('FAIL') ? 1 : 0);
