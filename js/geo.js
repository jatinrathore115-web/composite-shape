/* Geometry rendering: one Fig = one mathematical figure drawn from unit data
   (cm / m) at a fixed px-per-unit scale, y pointing up. Parts are filled
   components; the outline is the composite boundary; dims are measurement
   arrows with extension lines. Nothing here is hand-placed art. */
(function () {
  'use strict';
  const { S } = G;
  const COL = (G.COL = {
    blue: '#218DE8', purple: '#7952E8', gold: '#FFBE45', cyan: '#46DCFF', cyanH: '#00E5FF',
    text: '#F2F8FF', text2: '#A9C4E4', ok: '#42DDA4', bad: '#FF6978', off: '#354969', dark: '#081633',
  });
  /* The colour a side lights in when its length is talked about (Beat.lit), with its label:
     one meaning everywhere, so a learner can tell the two directions apart at a glance
     (length / breadth): horizontal sides bright cyan, vertical sides mint. A side still to be
     found is dashed gold (.dim-ask); a scene can light a side in another colour where the colour
     says something more (gold: the equal sides of a square). */
  const EDGE = (G.EDGE = { h: '#55E5FF', v: '#65F5AF', height: '#FFAB70' });   // height: a total height
  /* The shape palette: bright, confident fills, each with a lighter rim of its own hue (ink) for
     its outline and its highlight stroke. It is decorative and nothing else: the colours that
     mean something (EDGE and gold for measurements, ok / bad for feedback) are kept apart and
     never taken from here, so a green shape never reads as "right" or a coral one as "wrong".
     A colour is given to a shape per screen, not per kind of shape (a triangle is not always
     yellow); a part keeps its colour while it moves, so it can be followed.
       blue:   a composite seen as one shape, and the part that continues it
       purple, gold: the older names, kept for the parts that use them (violet, sun) */
  const INK = (G.INK = {
    blue: { fill: '#3C9CFF', ink: '#A9D8FF', op: 0.86 },
    violet: { fill: '#A07CFF', ink: '#DCCFFF', op: 0.9 },
    coral: { fill: '#FF887C', ink: '#FFC6BE', op: 0.97 },
    mango: { fill: '#FFAD42', ink: '#FFD79C', op: 0.97 },
    sun: { fill: '#FFE05A', ink: '#FFF3AE', op: 0.97 },
    mint: { fill: '#61E6AE', ink: '#C0F8DF', op: 0.97 },
    aqua: { fill: '#38D9ED', ink: '#B4F4FC', op: 0.97 },
    dark: { fill: '#081633', ink: '#46DCFF' },
    off: { fill: '#354969', ink: '#6F86AD' },
  });
  INK.purple = INK.violet;
  INK.gold = INK.sun;
  const r2 = (n) => Math.round(n * 100) / 100;

  /* ---------- shared defs ---------- */
  G.initDefs = function (svg) {
    const d = S('defs', null, svg);
    // world-space sheen so joined parts read as one continuous surface (no seam)
    const sheen = S('linearGradient', { id: 'sheen', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 150, x2: 0, y2: 600 }, d);
    S('stop', { offset: '0', 'stop-color': '#FFFFFF', 'stop-opacity': '0.22' }, sheen);
    S('stop', { offset: '0.55', 'stop-color': '#FFFFFF', 'stop-opacity': '0.04' }, sheen);
    S('stop', { offset: '1', 'stop-color': '#000814', 'stop-opacity': '0.18' }, sheen);
    const mk = (id, color) => {
      const m = S('marker', { id, viewBox: '0 0 10 10', refX: 9.2, refY: 5, markerWidth: 11, markerHeight: 11, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, d);
      S('path', { d: 'M0,1 L10,5 L0,9 z', fill: color }, m);
    };
    mk('ah', COL.text2); mk('ahGold', COL.gold); mk('ahOk', COL.ok); mk('ahCyan', COL.cyanH); mk('ahHeight', '#FFAB70');
    /* A slim dark casing hugging a mark, so a measurement line, a dotted height or a lit side
       stays clear on any fill (a gold line on a yellow part, a cyan one on aqua). In user space:
       a box-relative region would be empty round a straight horizontal or vertical line. */
    const casing = (fl) => {
      S('feMorphology', { in: 'SourceAlpha', operator: 'dilate', radius: 1.5, result: 'grow' }, fl);
      S('feFlood', { 'flood-color': '#0A0C2E', 'flood-opacity': 0.72, result: 'ink' }, fl);
      S('feComposite', { in: 'ink', in2: 'grow', operator: 'in', result: 'case' }, fl);
    };
    let e = S('filter', { id: 'casing', x: '-20%', y: '-20%', width: '140%', height: '140%', filterUnits: 'userSpaceOnUse' }, d);
    casing(e);
    let em = S('feMerge', null, e); S('feMergeNode', { in: 'case' }, em); S('feMergeNode', { in: 'SourceGraphic' }, em);
    // a lit side: its casing, and a soft glow of its own colour close around it
    e = S('filter', { id: 'edgeGlow', x: '-20%', y: '-20%', width: '140%', height: '140%', filterUnits: 'userSpaceOnUse' }, d);
    casing(e);
    S('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 3.2, result: 'b' }, e);
    S('feFuncA', { type: 'linear', slope: 0.85 }, S('feComponentTransfer', { in: 'b', result: 'g' }, e));
    em = S('feMerge', null, e); S('feMergeNode', { in: 'g' }, em); S('feMergeNode', { in: 'case' }, em); S('feMergeNode', { in: 'SourceGraphic' }, em);
    let f = S('filter', { id: 'glow', x: '-30%', y: '-30%', width: '160%', height: '160%' }, d);
    S('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 4, result: 'b' }, f);
    let m = S('feMerge', null, f); S('feMergeNode', { in: 'b' }, m); S('feMergeNode', { in: 'SourceGraphic' }, m);
    f = S('filter', { id: 'laserGlow', x: '-20%', y: '-20%', width: '140%', height: '140%' }, d);
    S('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 3, result: 'b' }, f);
    S('feColorMatrix', { in: 'b', type: 'matrix', values: '0 0 0 0 0  0 0 0 0 0.9  0 0 0 0 1  0 0 0 1.6 0', result: 'c' }, f);
    m = S('feMerge', null, f); S('feMergeNode', { in: 'c' }, m); S('feMergeNode', { in: 'SourceGraphic' }, m);
    // labels written inside a shape: a soft dark halo behind the letters (grown a little, then
    // blurred), so they read on a bright fill without a hard outline
    f = S('filter', { id: 'txtShadow', x: '-25%', y: '-50%', width: '150%', height: '200%' }, d);
    S('feMorphology', { in: 'SourceAlpha', operator: 'dilate', radius: 1.2, result: 'grow' }, f);
    S('feGaussianBlur', { in: 'grow', stdDeviation: 2.2, result: 'soft' }, f);
    S('feFlood', { 'flood-color': '#050A24', 'flood-opacity': 0.72, result: 'ink' }, f);
    S('feComposite', { in: 'ink', in2: 'soft', operator: 'in', result: 'halo' }, f);
    S('feOffset', { in: 'halo', dy: 0.8, result: 'haloDown' }, f);
    m = S('feMerge', null, f); S('feMergeNode', { in: 'haloDown' }, m); S('feMergeNode', { in: 'SourceGraphic' }, m);
    f = S('filter', { id: 'soft', x: '-40%', y: '-40%', width: '180%', height: '180%' }, d);
    S('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 10 }, f);
    const pf = S('radialGradient', { id: 'platGrad', cx: '50%', cy: '50%', r: '50%' }, d);
    S('stop', { offset: '0', 'stop-color': '#46DCFF', 'stop-opacity': '0.35' }, pf);
    S('stop', { offset: '0.7', 'stop-color': '#173C76', 'stop-opacity': '0.25' }, pf);
    S('stop', { offset: '1', 'stop-color': '#173C76', 'stop-opacity': '0' }, pf);
  };

  /* Extension lines (the thin guides from a shape out to a measurement's arrow) are drawn only
     where they carry meaning: at an end that does not line up with the edge beside the arrow
     (o.ext1 / o.ext2 give where that end really is, o.extFrom both ends). An arrow that runs
     along its own edge needs none, so the shapes stay clean. o.ext: true forces both, false none. */
  const wantExt = (o, end) => o.ext === true || (o.ext !== false && (o.extFrom != null || o[end] != null));

  /* How a length is shown. Most lengths are one side of the shape: then the length is written
     just beside that side (no arrow, no guides), and when it is talked about (Beat.lit) the side
     itself lights with its label. An arrow is kept only where it says something the side cannot:
       - the length reaches past the side beside it (o.ext1 / o.ext2 / o.extFrom: a total height,
         a height to an apex, a diameter);
       - it measures a gap between two boundaries (off 0: a path's width, a ring's width);
       - one edge is split into parts that are measured separately (o.arrow: true).
     A blank length (label '', not gold) shows "?" until its answer box takes its place. Beside
     its side, the "?" comes with a dashed line along that side (dim.ask), so it is plainly the
     side's own question and never a "?" floating on its own. */
  const ARROW = (o, off) => o.arrow === true || off === 0 || o.extFrom != null || o.ext1 != null || o.ext2 != null;
  const FLUSH_H = 26, FLUSH_V = 14;     // px from the side to the label's centre (h) / near edge (v)

  /* ---------- Fig ---------- */
  class Fig {
    constructor(parent, { u = 20, ox = 640, oy = 400 } = {}) {
      this.u = u; this.ox = ox; this.oy = oy;
      this.g = S('g', { class: 'fig' }, parent);
      this.gShadow = S('g', { class: 'shadow' }, this.g);
      this.gParts = S('g', { class: 'parts' }, this.g);
      this.gLines = S('g', { class: 'lines' }, this.g);
      this.gOutline = S('g', { class: 'outline' }, this.g);
      this.gMarks = S('g', { class: 'marks' }, this.g);
      this.gDims = S('g', { class: 'dims' }, this.g);
      this.gTop = S('g', { class: 'top' }, this.g);
      this.parts = {}; this.dims = {}; this.marks = {};
    }
    X(x) { return r2(this.ox + x * this.u); }
    Y(y) { return r2(this.oy - y * this.u); }
    P(x, y) { return [this.X(x), this.Y(y)]; }
    /* --- path builders (unit coords) --- */
    poly(pts) { return 'M' + pts.map(([x, y]) => `${this.X(x)} ${this.Y(y)}`).join(' L') + ' Z'; }
    open(pts) { return 'M' + pts.map(([x, y]) => `${this.X(x)} ${this.Y(y)}`).join(' L'); }
    rect(x, y, w, h) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]); }
    semi(cx, cy, rad) { // upper semicircle on a horizontal diameter
      const R = r2(rad * this.u);
      return `M${this.X(cx - rad)} ${this.Y(cy)} A${R} ${R} 0 0 1 ${this.X(cx + rad)} ${this.Y(cy)} Z`;
    }
    arcTop(cx, cy, rad) { const R = r2(rad * this.u); return `M${this.X(cx - rad)} ${this.Y(cy)} A${R} ${R} 0 0 1 ${this.X(cx + rad)} ${this.Y(cy)}`; }
    circle(cx, cy, rad) {
      const x = this.X(cx), y = this.Y(cy), R = r2(rad * this.u);
      return `M${x - R} ${y} A${R} ${R} 0 1 1 ${x + R} ${y} A${R} ${R} 0 1 1 ${x - R} ${y} Z`;
    }
    /* --- filled components --- */
    part(id, d, color = 'blue', o = {}) {
      const g = S('g', { class: 'part', 'data-id': id }, o.parent || this.gParts);
      const fill = S('path', { d, class: 'part-fill', fill: INK[color].fill, 'fill-opacity': o.opacity == null ? (INK[color].op || 0.55) : o.opacity, 'fill-rule': 'evenodd' }, g);
      const sheen = S('path', { d, fill: 'url(#sheen)', 'fill-rule': 'evenodd', 'pointer-events': 'none' }, g);
      const stroke = S('path', { d, class: 'part-stroke', stroke: INK[color].ink, 'fill-rule': 'evenodd' }, g);
      const p = { id, g, fill, sheen, stroke, d, color };
      this.parts[id] = p;
      return p;
    }
    outline(d, parent) { this.outlineEl = S('path', { d, class: 'fig-outline' }, parent || this.gOutline); return this.outlineEl; }
    line(a, b, cls = 'div-line', parent) {
      return S('line', { x1: this.X(a[0]), y1: this.Y(a[1]), x2: this.X(b[0]), y2: this.Y(b[1]), class: cls }, parent || this.gLines);
    }
    /* a highlight stroke along edges */
    edge(id, pts, color = COL.gold, w = 6, closed = false) {
      const d = closed ? this.poly(pts) : this.open(pts);
      const e = S('path', { d, class: 'hl-edge', stroke: color, 'stroke-width': w, opacity: 0 }, this.gMarks);
      this.marks[id] = e;
      return e;
    }
    /* free label */
    label(id, x, y, text, cls = '', anchor = 'middle') {
      const t = S('text', { x: this.X(x), y: this.Y(y), class: 'fig-label ' + cls, 'text-anchor': anchor }, this.gTop);
      t.textContent = text;
      this.marks[id] = t;
      return t;
    }
    /* A label written inside a part. It is kept fully inside the part (G.fitInside) and, with
       o.into, drawn in the part's own group, so it moves and dims with the part. */
    inLabel(id, part, x, y, text, cls = '', o = {}) {
      const t = S('text', { x: this.X(x), y: this.Y(y), class: 'fig-label in ' + cls, 'text-anchor': o.anchor || 'middle' }, o.into ? part.g : this.gTop);
      t.textContent = text;
      this.marks[id] = t;
      G.fitInside(t, part, o);
      return t;
    }
    /* --- dimension lines --- */
    // horizontal: x1..x2 at unit y; off px (neg = above). opts: label, gold, extFrom (unit y for ext start), labelOff
    dimH(id, x1, x2, y, off, label, o = {}) {
      const blank = label === '' && !o.gold;
      if (!ARROW(o, off)) {
        const X1 = this.X(x1), X2 = this.X(x2), Ys = this.Y(y), sg = off < 0 ? -1 : 1;
        const g = S('g', { class: 'dim flush' + (o.gold ? ' gold' : '') + (blank ? ' blank' : '') }, o.parent || this.gDims);
        const d = `M${X1} ${Ys} L${X2} ${Ys}`;
        const ask = blank ? S('path', { d, class: 'dim-ask' }, g) : null;
        const ln = S('path', { d, class: 'dim-edge', stroke: COL.gold, opacity: 0 }, g);
        const lx = (X1 + X2) / 2 + (o.labelDx || 0), ly = Ys + sg * FLUSH_H;
        const t = S('text', { x: lx, y: ly, class: 'dim-label', 'text-anchor': 'middle' }, g);
        t.textContent = blank ? '?' : label;
        // an answer box for this length sits where the label is, clear of the side
        const dim = { id, g, line: ln, label: t, ask, lx, ly, ax: (X1 + X2) / 2, ay: Ys + sg * 38, kind: 'h', flush: true, blank, sg };
        this.dims[id] = dim;
        return dim;
      }
      const X1 = this.X(x1), X2 = this.X(x2), Y0 = this.Y(o.extFrom == null ? y : o.extFrom), Y = this.Y(y) + off;
      const sg = off < 0 ? -1 : 1;
      const g = S('g', { class: 'dim' + (o.gold ? ' gold' : '') + (blank ? ' blank' : '') }, o.parent || this.gDims);
      {
        const e1 = o.ext1 == null ? Y0 : this.Y(o.ext1), e2 = o.ext2 == null ? Y0 : this.Y(o.ext2);
        if (wantExt(o, 'ext1')) S('line', { x1: X1, y1: e1 + sg * 6, x2: X1, y2: Y + sg * 10, class: 'ext' }, g);
        if (wantExt(o, 'ext2')) S('line', { x1: X2, y1: e2 + sg * 6, x2: X2, y2: Y + sg * 10, class: 'ext' }, g);
      }
      const mk = o.gold ? 'ahGold' : 'ah';
      const ln = S('line', { x1: X1 + 2, y1: Y, x2: X2 - 2, y2: Y, class: 'arrow', 'marker-start': `url(#${mk})`, 'marker-end': `url(#${mk})` }, g);
      const lo = o.labelOff == null ? sg * 22 : o.labelOff;
      const lx = (X1 + X2) / 2 + (o.labelDx || 0), ly = Y + lo;
      const t = S('text', { x: lx, y: ly, class: 'dim-label', 'text-anchor': 'middle' }, g);
      t.textContent = blank ? '?' : (label == null ? '' : label);
      const dim = { id, g, line: ln, label: t, lx, ly, ax: (X1 + X2) / 2, ay: Y, kind: 'h', blank };
      this.dims[id] = dim;
      return dim;
    }
    // vertical: y1..y2 at unit x; off px (neg = left). label sits beyond the arrow.
    dimV(id, y1, y2, x, off, label, o = {}) {
      const blank = label === '' && !o.gold;
      if (!ARROW(o, off)) {
        const Y1 = this.Y(y1), Y2 = this.Y(y2), Xs = this.X(x), sg = off < 0 ? -1 : 1;
        const side = o.labelSide || sg;
        const g = S('g', { class: 'dim flush' + (o.gold ? ' gold' : '') + (blank ? ' blank' : '') }, o.parent || this.gDims);
        const d = `M${Xs} ${Y1} L${Xs} ${Y2}`;
        const ask = blank ? S('path', { d, class: 'dim-ask' }, g) : null;
        const ln = S('path', { d, class: 'dim-edge', stroke: COL.gold, opacity: 0 }, g);
        const lx = Xs + side * FLUSH_V, ly = (Y1 + Y2) / 2 + (o.labelDy || 0);
        const t = S('text', { x: lx, y: ly, class: 'dim-label', 'text-anchor': side < 0 ? 'end' : 'start' }, g);
        t.textContent = blank ? '?' : label;
        const dim = { id, g, line: ln, label: t, ask, lx, ly, ax: Xs, ay: (Y1 + Y2) / 2, kind: 'v', side, flush: true, blank };
        this.dims[id] = dim;
        return dim;
      }
      const Y1 = this.Y(y1), Y2 = this.Y(y2), X0 = this.X(o.extFrom == null ? x : o.extFrom), X = this.X(x) + off;
      const sg = off < 0 ? -1 : 1;
      const g = S('g', { class: 'dim' + (o.gold ? ' gold' : '') + (blank ? ' blank' : '') }, o.parent || this.gDims);
      {
        const e1 = o.ext1 == null ? X0 : this.X(o.ext1), e2 = o.ext2 == null ? X0 : this.X(o.ext2);
        if (wantExt(o, 'ext1')) S('line', { x1: e1 + sg * 6, y1: Y1, x2: X + sg * 10, y2: Y1, class: 'ext' }, g);
        if (wantExt(o, 'ext2')) S('line', { x1: e2 + sg * 6, y1: Y2, x2: X + sg * 10, y2: Y2, class: 'ext' }, g);
      }
      const mk = o.gold ? 'ahGold' : 'ah';
      const ln = S('line', { x1: X, y1: Y1 - 2, x2: X, y2: Y2 + 2, class: 'arrow', 'marker-start': `url(#${mk})`, 'marker-end': `url(#${mk})` }, g);
      const side = o.labelSide || sg; // -1 left, 1 right
      const lo = o.labelOff == null ? 14 : o.labelOff;
      const lx = X + side * lo, ly = (Y1 + Y2) / 2 + (o.labelDy || 0);
      const t = S('text', { x: lx, y: ly, class: 'dim-label', 'text-anchor': side < 0 ? 'end' : 'start' }, g);
      t.textContent = blank ? '?' : (label == null ? '' : label);
      const dim = { id, g, line: ln, label: t, lx, ly, ax: X, ay: (Y1 + Y2) / 2, kind: 'v', side, blank };
      this.dims[id] = dim;
      return dim;
    }
    /* dashed radius from centre at angle (deg, 0 = right, counter-clockwise) */
    radius(id, cx, cy, rad, ang, color = COL.gold, o = {}) {
      const a = (ang * Math.PI) / 180;
      const g = S('g', { class: 'radius' }, o.parent || this.gMarks);
      const x1 = this.X(cx), y1 = this.Y(cy), x2 = this.X(cx + rad * Math.cos(a)), y2 = this.Y(cy + rad * Math.sin(a));
      // a soft continuous track under the dashes keeps them clear on any fill (not a ring round each dash)
      const under = S('line', { x1, y1, x2, y2, class: 'mark-under' }, g);
      const ln = S('line', { x1, y1, x2, y2, class: 'dot-line dash', stroke: color }, g);
      const dot = S('circle', { cx: x1, cy: y1, r: 5.5, fill: o.dot || '#7FC8FF', stroke: '#07132F', 'stroke-width': 1.5 }, g);
      const m = { id, g, line: ln, under, dot, x1, y1, x2, y2 };
      this.marks[id] = m;
      return m;
    }
    /* dotted perpendicular height with right-angle mark at the foot */
    height(id, x, yTop, yFoot, color = COL.gold, raDir = 1) {
      const g = S('g', { class: 'height' }, this.gMarks);
      const X = this.X(x), Y1 = this.Y(yTop), Y2 = this.Y(yFoot);
      const under = S('line', { x1: X, y1: Y1, x2: X, y2: Y2, class: 'mark-under' }, g);
      const ln = S('line', { x1: X, y1: Y1, x2: X, y2: Y2, class: 'dot-line', stroke: color }, g);
      const s = 12;
      const ra = S('path', { d: `M${X + raDir * s} ${Y2} L${X + raDir * s} ${Y2 - s} L${X} ${Y2 - s}`, class: 'ra', stroke: color }, g);
      const m = { id, g, line: ln, under, ra };
      this.marks[id] = m;
      return m;
    }
    /* equal-side tick marks across an edge midpoint */
    ticks(id, a, b, n = 1) {
      const g = S('g', { class: 'ticks' }, this.gMarks);
      const [x1, y1] = this.P(...a), [x2, y2] = this.P(...b);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, len = Math.hypot(x2 - x1, y2 - y1);
      const ux = (x2 - x1) / len, uy = (y2 - y1) / len, nx = -uy, ny = ux;
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * 7;
        const cx = mx + ux * o, cy = my + uy * o;
        S('line', { x1: cx - nx * 9, y1: cy - ny * 9, x2: cx + nx * 9, y2: cy + ny * 9, class: 'tick' }, g);
      }
      this.marks[id] = g;
      return g;
    }
  }
  G.Fig = Fig;

  /* Keep a label fully inside a filled shape: if any edge of its box (plus `pad`) falls outside
     the shape's fill, the text is made a step smaller, down to `min` px. The label and the shape
     must share one coordinate space. Returns true if it fits. */
  G.fitInside = (label, part, { pad = 6, min = 14 } = {}) => {
    const shape = part.fill || part;
    if (!shape.isPointInFill || !label.getBBox) return true;
    const hit = (x, y) => { try { return shape.isPointInFill(new DOMPoint(x, y)); } catch (e) { return true; } };
    const fits = () => {
      const b = label.getBBox();
      const L = b.x - pad, R = b.x + b.width + pad, T = b.y - pad + b.height * 0.12, Bt = b.y + b.height + pad - b.height * 0.12;
      const mx = (L + R) / 2, my = (T + Bt) / 2;
      return [[L, T], [mx, T], [R, T], [L, my], [R, my], [L, Bt], [mx, Bt], [R, Bt]].every(([x, y]) => hit(x, y));
    };
    let size = parseFloat(getComputedStyle(label).fontSize) || 22;
    while (!fits() && size > min) { size -= 1; label.style.fontSize = size + 'px'; }
    return fits();
  };

  /* ---------- animation beats for figures ---------- */
  const B = (G.Beat = {
    /* pen-draw a stroked path / line */
    draw(el, dur = 0.7, ease = 'power2.inOut') {
      const len = el.getTotalLength ? el.getTotalLength() : 400;
      gsap.set(el, { strokeDasharray: `${len} ${len}`, strokeDashoffset: len, opacity: 1 });
      return G.to(el, { strokeDashoffset: 0, duration: dur, ease }).then(() => { gsap.set(el, { clearProps: 'strokeDasharray,strokeDashoffset' }); });
    },
    /* pour the colour into a part */
    pour(p, dur = 0.45, to) {
      if (to == null) to = (INK[p.color] && INK[p.color].op) || 0.55;
      gsap.set(p.g, { opacity: 1 });
      return Promise.all([
        G.fromTo(p.fill, { attr: { 'fill-opacity': 0 } }, { attr: { 'fill-opacity': to }, duration: dur, ease: 'power2.out' }),
        G.fromTo(p.sheen, { opacity: 0 }, { opacity: 1, duration: dur, ease: 'power2.out' }),
      ]);
    },
    /* label / dimension landing pop */
    pop(el, d = 0.35) {
      G.Audio.sfx('pop');
      return G.fromTo(el, { opacity: 0, scale: 0.8, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: d, ease: 'back.out(1.6)' });
    },
    fadeIn(el, d = 0.35) { return G.fromTo(el, { opacity: 0 }, { opacity: 1, duration: d, ease: 'power2.out' }); },
    fadeOut(el, d = 0.3) { return G.to(el, { opacity: 0, duration: d, ease: 'power2.in' }); },
    /* recolour a part (tweenable solid fill) */
    tint(p, color, d = 0.4, op) {
      p.color = color;
      const v = { attr: { fill: INK[color].fill, 'fill-opacity': op != null ? op : (INK[color].op || 0.55) }, duration: d, ease: 'power2.inOut' };
      gsap.to(p.stroke, { attr: { stroke: INK[color].ink }, duration: d });
      return G.to(p.fill, v);
    },
    /* active component: full opacity + own ink outline; others dimmed */
    focus(fig, ids, dimTo = 0.24) {
      const ps = Object.values(fig.parts);
      return Promise.all(ps.map((p) => {
        const on = ids.includes(p.id);
        gsap.to(p.stroke, { opacity: on ? 1 : 0, duration: 0.35 });
        return G.to(p.g, { opacity: on ? 1 : dimTo, duration: 0.35, ease: 'power2.out' });
      }));
    },
    unfocus(fig) {
      return Promise.all(Object.values(fig.parts).map((p) => {
        gsap.to(p.stroke, { opacity: 0, duration: 0.35 });
        return G.to(p.g, { opacity: 1, duration: 0.35 });
      }));
    },
    /* swell a dimension / mark to draw the eye (one at a time) */
    pulse(el, times = 2) {
      return G.fromTo(el, { scale: 1, transformOrigin: '50% 50%' }, { scale: 1.18, duration: 0.22, ease: 'power2.out', yoyo: true, repeat: times * 2 - 1 });
    },
    /* a length "in use": its label takes the side's colour (G.EDGE: cyan across, mint up and
       down, unless the scene gives one) and, for a length written beside its side, the side
       itself is traced from one corner to the other, thick and glowing, and stays lit until
       lit(dim, false) lets it rest. Lighting a side that is already lit in that colour does not
       trace it again. */
    lit(dim, on = true, color) {
      color = color || EDGE[dim.kind] || COL.gold;
      const base = dim.g.classList.contains('gold') ? COL.gold : null;
      gsap.to(dim.label, { fill: on ? color : (base || COL.text), duration: 0.25 });
      if (dim.flush) {
        if (on && dim.litAs === color) return;
        dim.litAs = on ? color : null;
        gsap.killTweensOf(dim.line);
        if (on) {
          gsap.set(dim.line, { stroke: color, opacity: 1 });
          B.draw(dim.line, 0.45, 'power2.out').catch(() => {});
        } else gsap.to(dim.line, { opacity: 0, duration: 0.3 });
      } else gsap.to(dim.line, { stroke: on ? color : (base || COL.text2), duration: 0.25 });
    },
    showEdge(e, dur = 0.5) { gsap.set(e, { opacity: 1 }); return B.draw(e, dur); },
    /* a radius or a height, in order: the centre dot first, then the line drawn out of it,
       then the right-angle mark at its foot (nothing appears before its moment) */
    async drawMark(m, dur = 0.45) {
      const later = [m.ra].filter(Boolean);
      if (m.dot) gsap.set(m.dot, { opacity: 0 });
      gsap.set(later, { opacity: 0 });
      const lines = [m.line, m.under].filter(Boolean);   // the dashes and their track grow together
      gsap.set(lines, { opacity: 0 });
      gsap.set(m.g, { opacity: 1 });
      if (m.dot) await G.to(m.dot, { opacity: 1, duration: 0.2, ease: 'power2.out' });
      // the line grows out of its start, so its dots or dashes stay still as it is drawn
      const x2 = +m.line.getAttribute('x2'), y2 = +m.line.getAttribute('y2');
      gsap.set(lines, { attr: { x2: m.line.getAttribute('x1'), y2: m.line.getAttribute('y1') }, opacity: 1 });
      await G.to(lines, { attr: { x2, y2 }, duration: dur, ease: 'power1.inOut' });
      if (later.length) await G.to(later, { opacity: 1, duration: 0.25, ease: 'power2.out' });
    },
  });
})();
