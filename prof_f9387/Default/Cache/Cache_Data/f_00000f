/* Scenes: intro, warm-up (names, formulas), the area formulas showcase, joining two shapes. */
(function () {
  'use strict';
  const { UI, Beat: B, H, S, COL } = G;
  const SC = (G.SCENES = G.SCENES || []);

  /* ---------------- Intro (pages 2–3) ---------------- */
  SC.push({
    id: 'intro', title: 'Warm-up',
    /* The lesson opens without the panel: Swifty jumps up onto the grass, waves and says hello
       from the bubble, says the next line, hops away, and the panel comes in (js/swifty.js).
       From the next scene on Swifty says everything from the heading. After Play the panel is
       gone at once, under the flash; coming Back to this screen, it fades away. */
    async run(c) {
      await UI.interlude([['heyThere', 'waving'], 'warmUp'], { instant: !c.jumped });
    },
  });

  /* ---------------- Warm-up (pages 4–10) ----------------
     One thing at a time, each as the voice speaks of it: the shapes are drawn one by one; the
     drop zones and the cards come in on the words that name them; in the summary one shape is
     lit at a time and each of its marks is drawn on its word ("Base", "height", "radius"...). */
  /* One grid for the whole activity: five equal columns 240 px apart, centred on the stage. Each
     column is one stack, all centred on its column: the shape, its name box, its formula box,
     and the cards. Rows (stage px, tops): the shapes sit centred in a 140 px cell whose foot is
     BASE; under it a 52 px band keeps the summary's labels ("base", "length") clear of the boxes;
     then each row of boxes or cards follows the one above it with the same 24 px gap. Every box
     and card is BOX_W wide and BOX_H high, so the gap between neighbours is 240 - 216 = 24 px. */
  const COLS = [160, 400, 640, 880, 1120];
  const CELL = 140, BASE = 380, GAP = 24, BOX_W = 216, BOX_H = 58;
  const ROW_NAME = BASE + 52;                     // the name boxes
  const ROW_FORMULA = ROW_NAME + BOX_H + GAP;     // the formula boxes; the name cards wait here first
  const ROW_TRAY = ROW_FORMULA + BOX_H + GAP;     // the formula cards wait here
  const MID = BASE - CELL / 2;                    // every shape's centre line
  const SHAPES = [
    { id: 'par', hue: 'mango', h: 130, name: 'Parallelogram', formula: 'base × height', vo: 'sumPar', d: (f) => f.poly([[-82, 0], [48, 0], [82, 130], [-48, 130]]) },
    { id: 'cir', hue: 'aqua', h: 136, name: 'Circle', formula: 'π × radius²', vo: 'sumCircle', d: (f) => f.circle(0, 68, 68) },
    { id: 'tri', hue: 'sun', h: 140, name: 'Triangle', formula: '½ × base × height', vo: 'sumTri', d: (f) => f.poly([[-80, 0], [80, 0], [0, 140]]) },
    { id: 'sq', hue: 'mint', h: 140, name: 'Square', formula: 'side × side', vo: 'sumSquare', d: (f) => f.rect(-70, 0, 140, 140) },
    { id: 'rec', hue: 'coral', h: 115, name: 'Rectangle', formula: 'length × breadth', vo: 'sumRect', d: (f) => f.rect(-95, 0, 190, 115) },
  ];
  /* Each shape wears its own bright colour (hue), kept from the matching through the formulas
     showcase, so it is the same shape all along; its outline is the light rim of that colour. The
     name cards, the drop zones and their hover stay one neutral style: the colour gives nothing
     of the answer away, the geometry does. Only once a name is matched does it take a small bar
     of its shape's colour. */
  const paint = (f, p, s) => { f.outlineEl.style.stroke = G.INK[s.hue].ink; p.own = s.hue; };
  const NAME_ORDER = ['sq', 'tri', 'rec', 'cir', 'par'];
  const FORMULA_ORDER = ['sq', 'cir', 'par', 'rec', 'tri'];
  const byId = (id) => SHAPES.find((s) => s.id === id);

  /* The summary marks, per shape: [the word that draws them, make(fig, part)] (fig units = px,
     y up). Labels under a shape sit clear of it; labels written in a shape stay fully inside it. */
  const CY = COL.cyanH, GD = COL.gold;
  const SUMMARY = {
    par: [
      ['Base', (f) => [f.edge('b', [[-82, 0], [48, 0]], CY, 5), f.label('bl', -17, -28, 'base', 'sm word-cyan')]],
      ['height', (f, p) => [f.height('h', -48, 130, 0, GD, 1), f.inLabel('hl', p, -36, 70, 'height', 'sm word-gold', { anchor: 'start' })]],
    ],
    cir: [
      ['radius', (f, p) => [f.radius('r', 0, 68, 68, 0, GD), f.inLabel('rl', p, 26, 86, 'radius', 'sm word-gold')]],
    ],
    tri: [
      ['base', (f) => [f.edge('b', [[-80, 0], [80, 0]], CY, 5), f.label('bl', 0, -28, 'base', 'sm word-cyan')]],
      ['height', (f, p) => [f.height('h', 0, 140, 0, GD, 1), f.inLabel('hl', p, -7, 20, 'height', 'sm word-gold', { anchor: 'end' })]],
    ],
    sq: [
      ['Side', (f) => [f.edge('b', [[-70, 0], [70, 0]], CY, 5), f.label('bl', 0, -28, 'side', 'sm word-cyan')]],
      ['side', (f, p) => [f.edge('r', [[70, 0], [70, 140]], GD, 5), f.inLabel('rl', p, 58, 70, 'side', 'sm word-gold', { anchor: 'end' })]],
    ],
    rec: [
      ['Length', (f) => [f.edge('b', [[-95, 0], [95, 0]], CY, 5), f.label('bl', 0, -28, 'length', 'sm word-cyan')]],
      ['breadth', (f, p) => [f.edge('r', [[95, 0], [95, 115]], GD, 5), f.inLabel('rl', p, 83, 57, 'breadth', 'sm word-gold', { anchor: 'end' })]],
    ],
  };
  /* draw marks one after another: an edge is traced, a dotted line drawn, a label pops in */
  async function drawMarks(marks) {
    marks.forEach((m) => gsap.set(m.g || m, { opacity: 0 }));
    for (const m of marks) {
      const el = m.g || m;
      if (el.classList && el.classList.contains('hl-edge')) await B.showEdge(el, 0.4);
      else if (m.line) await B.drawMark(m, 0.45);
      else await B.pop(el);
    }
  }
  /* a promise that is let run on its own: a scene that ends while it runs is no error */
  const loose = (p) => { if (p && p.catch) p.catch(() => {}); return p; };

  SC.push({
    id: 'warmup', title: 'Shapes and areas',
    async run(c) {
      const figs = SHAPES.map((s, i) => {
        // centred in its cell, so all five share one centre line (a shorter shape is not left low)
        const f = new G.Fig(c.board, { u: 1, ox: COLS[i], oy: BASE - (CELL - s.h) / 2 });
        const p = f.part(s.id, s.d(f), s.hue);
        f.outline(s.d(f));
        paint(f, p, s);
        gsap.set([p.g, f.outlineEl], { opacity: 0 });
        return { s, f, p, i };
      });
      const fig = (id) => figs.find((x) => x.s.id === id);

      /* "Look at these shapes": from "these" the shapes are drawn one by one */
      const drawAll = async () => {
        for (const w of figs) {
          G.Audio.sfx('draw', { dur: 0.65 });
          G.goFrom(w.f.g, { scale: 0.92, svgOrigin: `${COLS[w.i]} ${MID}` }, { scale: 1, duration: 0.6, ease: 'power3.out' });
          await B.draw(w.f.outlineEl, 0.5);
          loose(B.pour(w.p, 0.4));
          await c.wait(120);
        }
      };
      let drawn = Promise.resolve();
      await UI.say('lookShapes', 'top', { at: [['these', () => { drawn = loose(drawAll()); }]] });
      await drawn;
      await c.wait(G.T.BEAT);

      /* "Each shape has a name": on "name" a drop zone opens under each shape */
      const zone = (i, y, w, h, accept) => {
        const x = COLS[i] - w / 2;
        const el = H('div', { class: 'zone', style: `left:${x}px;top:${y}px;width:${w}px;height:${h}px`, 'aria-label': 'Drop zone under ' + SHAPES[i].name }, UI.layer);
        return { el, x, y, w, h, accept };
      };
      const nameZones = SHAPES.map((s, i) => zone(i, ROW_NAME, BOX_W, BOX_H, s.id));
      gsap.set(nameZones.map((z) => z.el), { opacity: 0 });
      await UI.say('eachName', 'top', { at: [['name', () => G.go(nameZones.map((z) => z.el), { opacity: 1, duration: 0.4, stagger: 0.12, ease: 'power2.out' })]] });
      await c.wait(G.T.SHORT);

      /* Activity 1: "Drag each name to its shape": the name cards come up on "name" */
      const glowShape = (id) => {
        const w = fig(id);
        G.go(w.p.stroke, { opacity: 1, duration: 0.25, yoyo: true, repeat: 1 });
        G.goFrom(w.f.g, { scale: 1 }, { scale: 1.05, duration: 0.2, yoyo: true, repeat: 1, svgOrigin: `${COLS[w.i]} ${MID}` });
      };
      let m1 = null;
      const makeNames = () => {
        if (m1) return;
        m1 = UI.dragMatch({
          cards: NAME_ORDER.map((id) => ({ id, label: byId(id).name })),
          zones: nameZones, cardW: BOX_W, cardY: ROW_FORMULA + BOX_H / 2, cardXs: COLS, cls: 'name',
          onMatch: (z, k) => { glowShape(z.accept); k.el.style.setProperty('--acc', G.INK[byId(z.accept).hue].fill); k.el.classList.add('acc'); },
        });
      };
      await UI.say('dragNames', 'top', { at: [['name', makeNames]] });
      makeNames();
      await m1.done;
      G.Progress.record('warmup|names', 'parts', m1.misses > 0);
      G.Audio.sfx('success');
      await UI.say('great', 'none');

      /* the names settle as captions. Activity 2: "Drag each area formula to its shape": the
         formula cards come up on "formula", their zones open on "shape" */
      m1.cards.forEach((k) => k.el.classList.add('caption'));
      const fZones = SHAPES.map((s, i) => zone(i, ROW_FORMULA, BOX_W, BOX_H, s.id));
      gsap.set(fZones.map((z) => z.el), { opacity: 0 });
      let m2 = null;
      const makeFormulas = () => {
        if (m2) return;
        m2 = UI.dragMatch({
          cards: FORMULA_ORDER.map((id) => ({ id, label: byId(id).formula, html: `<span class="lbl">Area =</span><span>${G.math(byId(id).formula)}</span>` })),
          zones: fZones, cardW: BOX_W, cardY: ROW_TRAY + BOX_H / 2, cardXs: COLS, cls: 'formula',
          onMatch: (z) => glowShape(z.accept),
        });
      };
      const openZones = () => G.go(fZones.map((z) => z.el), { opacity: 1, duration: 0.4, stagger: 0.1, ease: 'power2.out' });
      await UI.say('dragFormulas', 'top', { at: [['formula', makeFormulas], ['shape', openZones]] });
      makeFormulas();
      await m2.done;
      G.Progress.record('warmup|formulas', 'parts', m2.misses > 0);
      G.Audio.sfx('success');
      await UI.say('excellent', 'none');
      await c.wait(G.T.BEAT);
      // the stage clears and the summary follows as its own screen (formulas, below)
    },
  });

  /* ---------------- Area formulas: the warm-up's summary, as a showcase ----------------
     The stage starts empty. One shape at a time comes to the centre: it grows in, its cyan
     outline is traced, then its fill pours in. Its name comes in as Swifty says it, each mark is
     drawn on its word ("base", "height"...), and when the line is done its formula card slides
     up under it and glows. Then the shape, with its name, marks and card, glides to its column
     and steps back (smaller, dimmer) so the next one has the focus:
       Parallelogram far left, Circle far right, Triangle inner left, Square inner right,
       Rectangle the centre.
     With all five placed, the row is held a moment, comes forward together and pops left to
     right, each card lighting with its shape, and Swifty sums up.

     A shape and everything that belongs to it is one group: an SVG <g> (shape, marks, halo) and
     an HTML box (name, card), moved together by one tween (Group.to). Places come from the stage
     size and the warm-up's grid, not loose coordinates. */
  const FS = (() => {
    const pitch = G.W * 0.1875;                        // five equal columns (240 px)
    return {
      slotX: (n) => G.W / 2 + (n - 2) * pitch,         // n: 0 far left .. 4 far right
      slotY: MID,                                       // the warm-up's centre line
      focus: { x: G.W / 2, y: MID - 48, k: 1.25 },     // where a shape is explained
      rest: { k: 0.9, o: 0.7, glow: 0.12 },            // a shape already explained
      settle: { k: 1, o: 1, glow: 0.22 },               // the finished row
      NAME_DY: ROW_NAME + BOX_H / 2 - MID,              // name and card centres below the shape's
      CARD_DY: ROW_FORMULA + BOX_H / 2 - MID,
    };
  })();
  // the order they are explained in, and the column each settles in
  const SHOWCASE = [['par', 0], ['cir', 4], ['tri', 1], ['sq', 3], ['rec', 2]];

  class Group {
    constructor(board, s, col) {
      this.s = s; this.col = col;
      this.svg = S('g', { class: 'fs-grp' }, board);
      const f = (this.f = new G.Fig(this.svg, { u: 1, ox: 0, oy: s.h / 2 }));   // centred on (0, 0)
      this.halo = S('path', { d: s.d(f), class: 'fs-halo' }, f.gShadow);
      this.p = f.part(s.id, s.d(f), s.hue);
      f.outline(s.d(f));
      paint(f, this.p, s);
      this.halo.style.stroke = G.INK[s.hue].fill;   // its glow in its own colour
      this.box = H('div', { class: 'fs-grp', 'aria-hidden': 'true' }, UI.layer);
      this.name = H('div', { class: 'fs-name', style: `top:${FS.NAME_DY}px` }, this.box);
      this.name.textContent = s.name;
      const slot = H('div', { class: 'fs-slot', style: `top:${FS.CARD_DY}px` }, this.box);
      this.card = H('div', { class: 'fs-card' }, slot);
      this.card.innerHTML = `<span class="lbl">Area =</span><span>${G.math(s.formula)}</span>`;
      gsap.set([this.p.g, f.outlineEl, this.name, this.card], { opacity: 0 });
      this.st = { x: FS.focus.x, y: FS.focus.y, k: FS.focus.k, o: 0, glow: 0 };
      this.apply = this.apply.bind(this);
      this.apply();
    }
    apply() {
      const { x, y, k, o, glow } = this.st;
      this.svg.setAttribute('transform', `translate(${x} ${y}) scale(${k})`);
      this.box.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      this.svg.style.opacity = this.box.style.opacity = o;
      this.halo.style.opacity = glow;
    }
    /* move / scale / fade / glow the whole group in one tween (at the lesson tempo) */
    to(v, dur, ease = 'power3.inOut') { return G.to(this.st, { ...v, duration: dur, ease, onUpdate: this.apply }); }
    set(v) { Object.assign(this.st, v); this.apply(); }
    lit(on) { this.card.classList.toggle('lit', on); }
  }

  SC.push({
    id: 'formulas', title: 'Area formulas',
    async run(c) {
      const RM = G.reduced;
      /* all five shapes on one screen at once: each builds in its own column, left to right
         120 ms apart, while Swifty says "Each shape and its area". Each column reads top to
         bottom: shape, marks, name, formula card. */
      const groups = SHOWCASE.map(([id, col]) => Object.assign(new Group(c.board, byId(id), col), { id }));
      const row = groups.slice().sort((a, b) => a.col - b.col);
      row.forEach((w) => w.set({ x: FS.slotX(w.col), y: FS.slotY, k: RM ? 1 : 0.9, o: RM ? 1 : 0, glow: 0 }));
      const gap = (t) => (t > 0 ? G.to({}, { duration: t }) : Promise.resolve());
      const said = loose(UI.say('shapeAreas', 'top'));
      G.Audio.sfx('draw', { dur: 0.8 });
      const build = (w, n) => (async () => {
        await gap(RM ? 0 : n * 0.12);
        const grow = RM ? null : w.to({ o: 1, k: 1, glow: 0.4 }, 0.5, 'back.out(1.4)');
        await B.draw(w.f.outlineEl, 0.45);
        await Promise.all([B.pour(w.p, 0.35), grow]);
        await drawMarks(SUMMARY[w.id].flatMap(([, make]) => make(w.f, w.p)));
        await G.fromTo(w.name, { opacity: 0, y: RM ? 0 : 8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power3.out' });
        await G.fromTo(w.card, { opacity: 0, y: RM ? 0 : 12 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power3.out' });
      })();
      await Promise.all(row.map(build));
      G.Audio.sfx('pop');
      await said;

      /* the finished row comes forward together */
      await Promise.all(groups.map((w) => w.to(FS.settle, 0.6, 'power3.inOut')));
      /* a pop from left to right, 100 ms apart (0.92 → 1.06 → 1), a cyan glow running along
         the row with it, and each card lighting with its shape */
      G.Audio.sfx('equal');
      const tl = G.tl();
      row.forEach((w, n) => {
        const t = n * 0.1, up = { onUpdate: w.apply };
        if (!RM) {
          tl.to(w.st, { k: 0.92, duration: 0.1, ease: 'power2.in', ...up }, t)
            .to(w.st, { k: 1.06, duration: 0.18, ease: 'power2.out', ...up }, t + 0.1)
            .to(w.st, { k: 1, duration: 0.34, ease: 'power2.inOut', ...up }, t + 0.28);
        }
        tl.to(w.st, { glow: 0.85, duration: 0.2, ease: 'power1.out', ...up }, t + 0.06)
          .to(w.st, { glow: FS.settle.glow, duration: 0.6, ease: 'power1.inOut', ...up }, t + 0.3)
          .call(() => w.lit(true), null, t + 0.1);
      });
      await G.Flow.guard(tl.then(() => {}));
      await c.wait(G.T.BEAT);

      /* "We have recalled the names and areas of different shapes" (clip still says "name"/"area"): the names, then the cards */
      const nod = (els) => G.go(els, { scale: RM ? 1 : 1.06, duration: 0.22, yoyo: true, repeat: 1, stagger: 0.08, ease: 'power2.out' });
      await UI.say('recalled', 'top', { at: [['name', () => nod(row.map((w) => w.name))], ['area', () => nod(row.map((w) => w.card))]] });

      /* on to the next screen: the one Continue button (the top bar's Next is not hinted as
         well, so there is one clear way on) */
      await UI.next();
    },
  });

  /* ---------------- Composite by joining (pages 11–14) ---------------- */
  SC.push({
    id: 'compose', title: 'Composite shapes',
    async run(c) {
      await UI.interlude(['learnComposite']);

      const u = 26, OY = 460, SQX = 330, RX0 = 800, TX = SQX + 8 * u;
      const fs = new G.Fig(c.board, { u, ox: SQX, oy: OY });
      const ps = fs.part('sq', fs.rect(0, 0, 8, 8), 'blue'); fs.outline(fs.rect(0, 0, 8, 8));
      const fr = new G.Fig(c.board, { u, ox: RX0, oy: OY });
      const pr = fr.part('rc', fr.rect(0, 0, 10, 6), 'purple'); fr.outline(fr.rect(0, 0, 10, 6));
      [fs, fr].forEach((f) => gsap.set(f.outlineEl, { opacity: 0 }));
      gsap.set([ps.g, pr.g], { opacity: 0 });
      const eS = fs.edge('join', [[8, 0], [8, 8]], COL.gold, 6);
      const eR = fr.edge('join', [[0, 0], [0, 6]], COL.gold, 6);

      /* "Let's take a square and a rectangle": each is drawn as it is named */
      const drawIn = (f, p) => {
        G.Audio.sfx('draw', { dur: 0.75 });
        return loose(B.draw(f.outlineEl, 0.55).then(() => B.pour(p, 0.4)));
      };
      const shown = [];
      await UI.say('takeSqRect', 'top', { at: [['square', () => shown.push(drawIn(fs, ps))], ['rectangle', () => shown.push(drawIn(fr, pr))]] });
      await Promise.all(shown);
      await c.wait(G.T.BEAT);

      /* "Join them together": the two sides that will meet blink gold. The rectangle can be
         dragged from now on; it snaps magnetically when it comes close. */
      const grp = fr.g;
      grp.classList.add('drag-target');
      const tdx = TX - RX0, MAG = 90;
      let near = false, joined = false;
      /* the guide stays on until the shapes are joined, wherever the rectangle is dragged:
         - the two sides that meet breathe gold (dim → bright, 0.8 s);
         - a dashed gold "slot" shows where the rectangle will sit, against the square's side.
         When the rectangle is close enough to snap, the sides hold full bright, they thicken,
         and the slot fills a little, so the learner knows letting go will join them. */
      const slot = S('rect', { x: TX, y: OY - 6 * u, width: 10 * u, height: 6 * u, rx: 3, class: 'join-slot' }, c.board);
      c.board.insertBefore(slot, fr.g);
      gsap.set(slot, { opacity: 0 });
      let breath = null;
      const guide = (on) => {
        if (breath) { breath.kill(); breath = null; }
        if (!on || joined) return;
        if (G.reduced) { gsap.set([eS, eR], { opacity: 0.85 }); return; }
        breath = gsap.fromTo([eS, eR], { opacity: 0.4 }, { opacity: 1, duration: 0.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      };
      const guideOn = () => {
        if (joined) return;
        gsap.to(slot, { opacity: 1, duration: 0.4 });
        guide(!near);
      };
      const setNear = (v) => {
        if (v === near) return;
        near = v;
        slot.classList.toggle('near', v);
        [eS, eR].forEach((e) => e.classList.toggle('join-near', v));
        if (v) { guide(false); gsap.to([eS, eR], { opacity: 1, duration: 0.15, overwrite: true }); G.Audio.sfx('pick'); }
        else guide(true);
      };
      const rectAt = () => ({ x: gsap.getProperty(grp, 'x') + RX0 + 130, y: gsap.getProperty(grp, 'y') + OY - 78 });
      const showDrag = () => { const p = rectAt(); G.Hand.drag(p.x, p.y, p.x - 200, p.y); };
      const dragged = G.Flow.guard(new Promise((resolve) => {
        let dragging = false, s0, b0;
        const finish = () => {
          joined = true;
          guide(false);
          gsap.to(slot, { opacity: 0, duration: 0.25, onComplete: () => slot.remove() });
          grp.removeEventListener('pointerdown', down);
          grp.classList.remove('drag-target');
          G.Idle.disarm();
          resolve();
        };
        const down = (e) => {
          e.preventDefault();
          G.Audio.init();
          dragging = true;
          s0 = G.toWorld(e.clientX, e.clientY);
          b0 = { x: gsap.getProperty(grp, 'x'), y: gsap.getProperty(grp, 'y') };
          gsap.to(pr.stroke, { opacity: 1, duration: 0.2 });
          G.Audio.sfx('pick');
          window.addEventListener('pointermove', move);
          window.addEventListener('pointerup', up);
          window.addEventListener('pointercancel', up);
        };
        const move = (e) => {
          if (!dragging) return;
          const p = G.toWorld(e.clientX, e.clientY);
          let nx = b0.x + p.x - s0.x, ny = b0.y + p.y - s0.y;
          nx = Math.max(-RX0 + 20, Math.min(1280 - RX0 - 280, nx));
          ny = Math.max(-OY + 200, Math.min(700 - OY, ny));
          const d = Math.hypot(nx - tdx, ny);
          setNear(d < MAG);
          if (d < MAG) { const k = 0.45 * (1 - d / MAG); nx += (tdx - nx) * k; ny += (0 - ny) * k; }
          gsap.set(grp, { x: nx, y: ny });
        };
        const up = () => {
          dragging = false;
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
          gsap.to(pr.stroke, { opacity: 0, duration: 0.2 });
          if (near) finish();
          else if (Math.abs(gsap.getProperty(grp, 'x')) > 30) { if (UI.feedback) UI.feedback('closer'); else UI.say('closer', 'sub'); }
        };
        grp.addEventListener('pointerdown', down);
        G.Flow.onEnd(() => { grp.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); });
        G.Idle.arm(showDrag);
        if (G.auto) setTimeout(() => { near = true; finish(); }, 1800);
      }));
      // on "together" the sides flash twice, then keep breathing until the shapes are joined
      const blink = () => G.goFrom([eS, eR], { opacity: 0 }, { opacity: 1, duration: 0.3, yoyo: true, repeat: 3, ease: 'power1.inOut' }).then(guideOn, guideOn);
      G.Flow.onEnd(() => { joined = true; guide(false); });
      await Promise.race([dragged, UI.say('joinThem', 'top', { at: [['together', blink]] })]);
      /* "Drag the purple rectangle to the square": the rectangle lights on "purple rectangle",
         and on "square" the hand shows the move */
      if (!joined) {
        const lightRect = () => G.go(pr.stroke, { opacity: 1, duration: 0.3, yoyo: true, repeat: 1 });
        loose(UI.say('joinHint', 'top', { at: [['purple rectangle', lightRect], ['square', () => { if (!joined) showDrag(); }]] }));
      }
      await dragged;

      /* Fusion: magnetic snap, edges flash, the divide fades, the outline unifies */
      G.Hand.hide();
      gsap.to([eS, eR], { opacity: 1, duration: 0.15, overwrite: true });
      await G.to(grp, { x: tdx, y: 0, duration: 0.32, ease: 'back.out(1.6)' });
      G.Audio.sfx('fuse');
      const L = G.buildFig(c.board, 'L1', { u, ox: SQX, oy: OY, unified: false });
      L.parts.rc.fill.setAttribute('fill', G.INK.purple.fill);
      L.parts.rc.color = 'purple';
      const seam = L.line([8, 0], [8, 6], 'fig-outline');
      const seamGold = L.edge('seam', [[8, 0], [8, 6]], COL.gold, 6);
      gsap.set(seamGold, { opacity: 1 });
      fs.g.remove(); fr.g.remove();
      G.go(L.g, { scale: 1.015, svgOrigin: `${SQX + 9 * u} ${OY - 4 * u}`, duration: 0.18, yoyo: true, repeat: 1 });
      await c.wait(250);
      await Promise.all([
        G.to([seam, seamGold], { opacity: 0, duration: 0.6 }),
        B.tint(L.parts.rc, 'blue', 0.6),
      ]);
      await c.wait(G.T.SHORT);
      /* the joined shape glides to the centre */
      G.Audio.sfx('whoosh');
      await G.to(L.g, { x: 406 - SQX, duration: 0.8, ease: 'power2.inOut' });
      await c.wait(G.T.SHORT);

      /* "This is a composite shape": its outline glows on "composite" */
      await UI.say('thisComposite', 'top', { at: [['composite', () => loose(G.outlineGlow(L))]] });
      await c.wait(G.T.BEAT);
      /* "...made by joining two or more simple shapes": on "simple shapes" the two shapes show
         again in their own colours, with the line where they were joined */
      await UI.say('defJoin', 'strip', {
        html: 'A <em>composite shape</em> is a shape made by joining two or more simple shapes.',
        at: [['simple shapes', () => loose(G.splitColours(L))]],
      });
      await UI.next();
    },
  });
})();
