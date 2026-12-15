/* Scenes: finding missing lengths (pages 15–35) + composite by removal.
   Each screen goes one step at a time: the figure, the lengths we know (one by one), then "Find
   the missing lengths" with the blank arrows coming in on "missing". One box is asked at a time:
   it pops in and glows as the voice asks for it ("Tap the glowing box, then choose a length." for
   the first, "Now find this length." for the second) and its arrow lights up. After each answer the
   voice says why, and each mark of the reason is drawn on the word that names it, while the
   marks that play no part dim. */
(function () {
  'use strict';
  const { UI, Beat: B, COL } = G;
  const SC = G.SCENES;
  const BW = 112; // answer box width

  /* a promise that is let run on its own: a scene that ends while it runs is no error */
  const loose = (p) => { if (p && p.catch) p.catch(() => {}); return p; };
  const hide = (...els) => els.forEach((e) => gsap.set(e.g || e, { opacity: 0 }));
  const unlit = (...ds) => ds.forEach((d) => B.lit(d, false));
  /* marks come in one at a time. A known length written beside its side is introduced with its
     side: the side is traced from corner to corner in its colour as the label comes in, held a
     moment so the two are seen together, then rests. */
  async function popDims(c, dims) {
    for (const d of dims) {
      gsap.set(d.g || d, { opacity: 1 });
      if (d.flush && !d.blank) {
        B.lit(d);
        await B.pop(d.label, 0.32);
        await c.wait(G.T.BEAT);
        unlit(d);
      } else await B.pop(d.g || d, 0.32);
      await c.wait(G.T.SHORT);
    }
  }
  /* An answered length takes its place on the figure, a moment after the right answer (the
     tick has been seen): the box's frame (border, fill, tick) melts away round the value, the
     value glides to where the length is written and becomes the figure's own label, in the same
     type as every other length. dim: the length (its "?" label takes the answer); a mark with no
     label of its own (a radius) gets one at home.at (stage coordinates) in figure home.f.
     Resolves with the label. */
  async function toLabel(q, dim, text, home) {
    const box = q.el, val = box.querySelector('.v');
    let t;
    if (dim && dim.label) {
      t = dim.label;
      dim.g.classList.remove('blank');
      if (dim.ask) gsap.set(dim.ask, { opacity: 0 });
      gsap.set(dim.g, { opacity: 1 });
    } else {
      const { f, at } = home;
      t = f.label('ans-' + text, (at.x - f.ox) / f.u, (f.oy - at.y) / f.u, '');
    }
    t.textContent = text;
    gsap.set(t, { fill: COL.text, opacity: 0 });
    const a = G.rectOf(val), b = G.rectOf(t);
    box.classList.add('melt');
    await G.wait(380);
    await G.to(val, { x: b.x + b.w / 2 - (a.x + a.w / 2), y: b.y + b.h / 2 - (a.y + a.h / 2), duration: 0.5, ease: 'power2.inOut' });
    gsap.set(t, { opacity: 1 });
    gsap.set(box, { opacity: 0 });
    box.style.pointerEvents = 'none';
    return t;
  }
  /* only the marks in `keep` stay bright and the rest dim; only(all) brings them all back.
     A length still waiting to be asked (its "?" still showing) steps right out instead of
     dimming, so no faint "?" is left on the figure; it comes back with its box (ask). */
  const waiting = (d) => d.blank && d.flush && +gsap.getProperty(d.label, 'opacity') > 0;
  const only = (all, keep) => all.forEach((d) => G.go(d.g || d, { opacity: !keep || keep.includes(d) ? 1 : waiting(d) ? 0 : 0.28, duration: 0.4 }));
  /* trace an edge or a dotted line */
  /* a new figure is drawn as Swifty says "Look at this composite shape" (from "this"), so the
     screen does not open in silence; its lengths come in after it */
  async function lookDrawing(f, dur) {
    let drawn = Promise.resolve();
    await UI.say('lookShape', 'top', { at: [['this', () => { drawn = loose(G.revealFig(f, dur)); }]] });
    await drawn;
  }
  const trace = (el, dur = 0.5) => { gsap.set(el, { opacity: 1 }); return loose(B.draw(el, dur)); };
  /* draw the eye to an answer box or a label */
  const nod = (el, s = 1.1) => G.goFrom(el, { scale: 1 }, { scale: s, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: '50% 50%' });
  /* a band blinks once and stays */
  const flash = (el) => G.goFrom(el, { opacity: 1 }, { opacity: 0.35, duration: 0.2, yoyo: true, repeat: 1 });
  /* Ask for one length: on `word` of the line `key` (no line: at once) its arrow lights and the
     box pops in and starts to glow. Resolves with the answer, the arrow back to normal. */
  function ask(q, dim, key, word, before = [], home) {
    const go = () => {
      if (dim) {
        // a "?" that stepped out does not come back for a moment before the box: it is cleared first
        if (dim.blank && +gsap.getProperty(dim.g, 'opacity') < 0.5) gsap.set([dim.label, dim.ask].filter(Boolean), { opacity: 0 });
        G.go(dim.g, { opacity: 1, duration: 0.3 });
        if (dim.label) B.lit(dim, true, COL.gold);   // the side being asked: gold, the colour of an unknown
        if (dim.blank) G.go([dim.label, dim.ask].filter(Boolean), { opacity: 0, duration: 0.25 });   // the box takes the "?"'s place (and its dashes)
      }
      loose(q.show());
      q.activate();
    };
    if (key) loose(UI.say(key, 'top', { at: [...before, [word, go]] }));
    else go();
    return q.result.then(async (v) => {
      if (dim && dim.label) B.lit(dim, false);
      await G.wait(1100);                       // the right answer, with its tick, is seen first
      q.label = await toLabel(q, dim, v, home);
      return v;
    });
  }
  /* The parts of a side, once their sum is written as the side's own length, fold into it:
     each part's label glides onto the whole side's label and is gone, its marks fading, and the
     whole length gives a small nod. The side then carries one length, as it would in a book
     (no "10 cm" and "8 cm" left under the "18 cm" they made). */
  async function foldInto(parts, whole, extra = []) {
    G.Audio.sfx('fly');
    const dur = G.reduced ? 0.01 : 0.55;
    await Promise.all(parts.map((d, i) => G.to(d.label, { attr: { x: whole.lx, y: whole.ly }, opacity: 0, duration: dur, delay: i * 0.06, ease: 'power2.in' })));
    G.go([...parts.map((d) => d.g), ...extra], { opacity: 0, duration: 0.3 });
    gsap.set(parts.map((d) => d.g), { pointerEvents: 'none' });
    G.Audio.sfx('drop');
    nod(whole.label, 1.16);
  }
  /* "a + b = c", built where the answer is, on the words of the reason (key):
       the answer (now the length's label) gives way to a slot made for the sum;
       on each number's word its side lights and the number flies from its label into the slot,
       "+" comes on "plus"; on "equals" the two fuse and the result appears in their place,
       with onResult (the whole side traced); then it settles where the length's label is
       written and becomes that label. Resolves when the sum has settled.
     a, b: { word, t (as written), from (the length it comes from), lit (called on its word),
             bend (-1: the arc swings left, 1: right) } */
  async function sumInto(c, key, q, dim, a, b, result, onResult) {
    await c.wait(G.T.BEAT);
    const s = UI.sum({ box: dim.label, result, terms: [{ t: a.t, c: G.EDGE[a.from.kind] }, { t: '+', op: true }, { t: b.t, c: G.EDGE[b.from.kind] }] });
    if (a.c) s.el.querySelectorAll('.tk')[0].style.color = a.c;
    if (b.c) s.el.querySelectorAll('.tk')[2].style.color = b.c;
    let merged = null;
    const merge = () => merged || (merged = s.merge(onResult)
      .then(() => s.land(G.worldToStage(dim.lx, dim.ly)))
      .then(() => {
        dim.g.classList.remove('blank');
        if (dim.ask) gsap.set(dim.ask, { opacity: 0 });
        dim.label.textContent = result;
        gsap.set(dim.label, { fill: COL.text, opacity: 1 });
        gsap.set(dim.g, { opacity: 1 });
        s.remove();
      }));
    /* the sum is built on the shape itself, so the line is only heard: the pill's instruction
       is cleared rather than repeating "8 + 10 = 18 cm" beside the working */
    UI.instr('', '');
    await UI.say(key, 'voice', { at: [
      [a.word, () => { a.lit(); loose(s.take(0, a.from.label, a.bend)); }],
      ['plus', () => loose(s.op(1))],
      [b.word, () => { b.lit(); loose(s.take(2, b.from.label, b.bend)); }],
      ['equals', () => loose(merge())],
    ] });
    await merge();
  }

  /* A total height, taught before its value is given. dim is the outside height (an arrow with
     guides to its top and bottom levels: dimV with o.ext*), cx the figure x of the line through
     the middle of the shape, from the middle of the bottom up to the highest point.
       1. "This line shows the total height, from the bottom to the highest point.": the arrow is
          drawn upward through the middle (its head travels up with it), named "Height"; its foot
          and its top are marked on "bottom" and "highest point";
       2. a reading pause, then the same arrow and its name move right as one, out of the shape:
          same length, same top and bottom levels; the guides from the top and the bottom grow
          out with it, so it plainly still measures the whole height;
       3. once it has settled, "The total height is 15 cm.": "Height" gives way to the value;
       4. it rests in the ordinary length style, still shown.
     All in the total-height colour (G.EDGE.height) until it rests. */
  async function teachHeight(c, f, dim, cx, value) {
    const HC = G.EDGE.height;
    const ln = dim.line, lab = dim.label;
    const X = +ln.getAttribute('x1'), yBot = +ln.getAttribute('y1'), yTop = +ln.getAttribute('y2');
    const guides = [...dim.g.querySelectorAll('.ext')].map((e) => ({ e, x1: +e.getAttribute('x1'), x2: +e.getAttribute('x2') }));
    const heads = (id) => ['marker-start', 'marker-end'].forEach((a) => ln.setAttribute(a, `url(#${id})`));
    const dx = f.X(cx) - X;
    const ping = (y) => {
      const p = G.S('circle', { cx: f.X(cx), cy: y, r: 8, fill: 'none', stroke: HC, 'stroke-width': 2.5 }, f.gTop);
      G.goFrom(p, { scale: 0.3, opacity: 1, transformOrigin: '50% 50%' }, { scale: 1.9, opacity: 0, duration: 0.7, ease: 'power2.out', onComplete: () => p.remove() });
    };
    // set out: in the middle of the shape, not yet drawn, no guides
    gsap.set(dim.g, { opacity: 1 });
    guides.forEach(({ e, x1 }) => gsap.set(e, { attr: { x2: x1 }, opacity: 0 }));
    gsap.set([ln, lab], { x: dx });
    gsap.set(ln, { attr: { y2: yBot }, stroke: HC, strokeWidth: 3, opacity: 0 });
    heads('ahHeight');
    lab.textContent = 'Height';
    gsap.set(lab, { fill: HC, opacity: 0 });
    let drawn = null;
    const draw = () => drawn || (drawn = (async () => {
      gsap.set(ln, { opacity: 1 });
      G.Audio.sfx('draw', { dur: 1.1 });
      G.go(lab, { opacity: 1, duration: 0.3, delay: 0.45 });
      await G.to(ln, { attr: { y2: yTop }, duration: G.reduced ? 0.01 : 0.9, ease: 'power1.inOut' });
    })());
    await UI.say('l2height', 'top', { at: [
      ['line', () => loose(draw())],
      ['bottom', () => ping(yBot + 2)],
      ['highest point', () => ping(yTop - 2)],
    ] });
    await draw();
    await c.wait(G.T.LOOK * 0.5);
    // out to the right, as one; the guides grow from the top and bottom levels as it goes
    const k = { v: dx };
    const step = () => {
      gsap.set([ln, lab], { x: k.v });
      const reach = X + k.v + 10;
      guides.forEach(({ e, x1, x2 }) => { const to = Math.min(x2, reach); gsap.set(e, { attr: { x2: Math.max(x1, to) }, opacity: to > x1 + 1 ? 1 : 0 }); });
    };
    G.Audio.sfx('whoosh');
    await G.to(k, { v: 0, duration: G.reduced ? 0.01 : 1.1, ease: 'power2.inOut', onUpdate: step });
    step();
    await c.wait(G.T.SHORT);
    // the value, once it has settled
    await UI.say('l2total', 'top', { at: [[String(parseFloat(value)), () => loose(G.to(lab, { opacity: 0, duration: 0.14 })
      .then(() => { lab.textContent = value; return G.to(lab, { opacity: 1, duration: 0.26 }); }))]] });
    await c.wait(G.T.BEAT);
    // at rest: the ordinary length style
    heads('ah');
    gsap.to(ln, { stroke: COL.text2, strokeWidth: 1.8, duration: 0.4, onComplete: () => gsap.set(ln, { clearProps: 'stroke,strokeWidth' }) });
    gsap.to(lab, { fill: COL.text, duration: 0.4 });
  }

  /* the box for a blank arrow along the bottom sits on the arrow, so its menu has room below */
  const onArrow = (d) => ({ x: d.ax, y: d.ay });

  /* ---------- Challenge 1 — square + rectangle (pages 15–18) ---------- */
  SC.push({
    id: 'len1', title: 'Missing lengths', continuous: true,
    async run(c) {
      const f = G.buildFig(c.board, 'L1', { u: 26, ox: 406, oy: 460 });
      const d8 = f.dimH('t8', 0, 8, 8, -34, '8 cm');
      const d10 = f.dimH('t10', 8, 18, 6, -34, '10 cm');
      const d6 = f.dimV('r6', 0, 6, 18, 38, '6 cm');
      const dL = f.dimV('l', 0, 8, 0, -40, '');
      const dB = f.dimH('b', 0, 18, 0, 40, '');
      const all = [d8, d10, d6, dL, dB];
      hide(...all);
      const sqOut = f.edge('sqo', [[0, 0], [0, 8], [8, 8], [8, 0], [0, 0]], COL.gold, 5);
      // a square: the same mark on each of its four sides says they are all equal
      const sqTicks = [f.ticks('tk1', [0, 8], [8, 8]), f.ticks('tk2', [0, 0], [0, 8]), f.ticks('tk3', [8, 0], [8, 8]), f.ticks('tk4', [0, 0], [8, 0])];
      const bottom = f.edge('bot', [[0, 0], [18, 0]], COL.ok, 6);
      hide(...sqTicks);

      /* the lengths we know, one at a time; "Find the missing lengths" brings the blanks */
      await c.wait(G.T.SHORT);
      await popDims(c, [d8, d10, d6]);
      let blanks = Promise.resolve();
      await UI.say('findLengths', 'top', { at: [['missing', () => { blanks = loose(popDims(c, [dL, dB])); }]] });
      await blanks;

      /* 1. the left side. "Tap the glowing box, then choose a length." */
      const pL = G.boxAt(dL, BW);
      const q1 = UI.lengthBox({ x: pL.x, y: pL.y, w: BW, options: ['7 cm', '8 cm', '10 cm'], answer: '8 cm', hints: ['hl1a'], hidden: true,
        onWrong: () => { B.lit(d8); trace(sqOut, 0.5); } });
      only(all, [d8, d10, d6, dL]);
      await ask(q1, dL, 'chooseLen', 'Choose');
      unlit(d8);
      /* why: "A square has equal sides. So this side is also 8 cm." The square is outlined in
         gold, all four sides get the same mark, and on "8" this side's answer becomes a label
         like the top's: both 8 cm, both lit in the square's gold */
      await UI.say('l1a', 'top', { at: [
        ['square', () => { only(all, [d8, dL]); loose(B.focus(f, ['sq'], 0.3)); trace(sqOut, 0.7); }],
        ['equal sides', () => sqTicks.forEach((t, i) => setTimeout(() => B.pop(t), i * 90))],
        ['this side', () => { B.lit(dL, true, COL.gold); nod(dL.label, 1.18); }],
        ['8', () => { B.lit(d8, true, COL.gold); nod(d8.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      G.go([sqOut, ...sqTicks], { opacity: 0, duration: 0.4 });
      loose(B.unfocus(f));
      unlit(d8, dL);
      only(all, [d8, d10, d6, dL]);
      await c.wait(G.T.SHORT);

      /* 2. the bottom. "Choose the correct missing length." */
      const q2 = UI.lengthBox({ ...onArrow(dB), w: BW, options: ['14 cm', '16 cm', '18 cm'], answer: '18 cm', hints: ['hl1b'], hidden: true,
        onWrong: () => { B.lit(d8); B.lit(d10); } });
      await ask(q2, dB, 'chooseLen', 'Choose');
      /* why: "8 + 10 = 18 cm", built where the answer is: 8 and 10 fly in from their sides, fuse,
         and 18 cm comes out as the whole bottom is traced */
      unlit(d8, d10);
      await sumInto(c, 'l1b', q2, dB,
        { word: '8', t: '8', from: d8, bend: -1, lit: () => { only(all, [d8, d10, dB]); B.lit(d8); } },
        { word: '10', t: '10', from: d10, bend: 1, lit: () => B.lit(d10) },
        '18 cm', () => trace(bottom, 0.6));
      await c.wait(G.T.BEAT);
      unlit(d8, d10);
      only(all);
      G.go(bottom, { opacity: 0, duration: 0.5 });
      await UI.next();
    },
  });

  /* ---------- Challenge 2 — rectangle + semicircle (pages 19–22) ---------- */
  SC.push({
    id: 'len2', title: 'Missing lengths',
    async run(c) {
      const u = 25, ox = 640 - 7 * u, oy = 566;
      const f = G.buildFig(c.board, 'SEMI', { u, ox, oy, hidden: true });
      const semi = f.parts.semi;
      const d15 = f.dimV('t15', 0, 15, 14, 40, '15 cm', { ext2: 7 });
      const d14 = f.dimH('b14', 0, 14, 0, 38, '14 cm');
      const dR = f.radius('rad', 7, 8, 7, 0, COL.gold);
      const dH = f.dimV('l', 0, 8, 0, -40, '');
      const all = [d15, d14, dR, dH];
      hide(...all);
      const diam = f.edge('diam', [[0, 8], [14, 8]], COL.gold, 6);
      const side = f.edge('side', [[0, 0], [0, 8]], COL.ok, 6);

      await c.wait(G.T.SHORT);
      await G.revealFig(f, 1.0);
      await c.wait(G.T.SHORT);
      /* the width: "The bottom is 14 cm wide." The bottom is traced as its label comes */
      gsap.set(d14.g, { opacity: 1 });
      gsap.set(d14.label, { opacity: 0 });
      await UI.say('l2width', 'top', { at: [['bottom', () => { B.lit(d14); loose(B.pop(d14.label, 0.32)); }]] });
      await c.wait(G.T.BEAT);
      unlit(d14);
      await c.wait(G.T.SHORT);
      /* the total height: through the middle first, then out to the right, then its value */
      await teachHeight(c, f, d15, 7, '15 cm');
      await c.wait(G.T.SHORT);
      let blanks = Promise.resolve();
      const drawBlanks = async () => {
        await B.drawMark(dR, 0.8);
        await c.wait(G.T.SHORT);
        await popDims(c, [dH]);
      };
      await UI.say('findLengths', 'top', { at: [['missing', () => { blanks = loose(drawBlanks()); }]] });
      await blanks;

      /* 1. the radius */
      const at1 = { x: f.X(10.5), y: f.Y(8) - 38 };   // above the radius, clear of it and its ends
      // its menu opens upward, so the radius under the box stays in view while choosing
      const q1 = UI.lengthBox({ ...at1, w: BW, up: true, options: ['7 cm', '7.5 cm', '8 cm'], answer: '7 cm', hints: ['hl2a'], hidden: true,
        onWrong: () => { B.lit(d14); trace(diam, 0.4); } });
      only(all, [d15, d14, dR]);
      // "This dashed line is the radius. Choose its length." The radius is picked out on its name
      const radOn = (on) => { gsap.set(dR.line, { filter: on ? 'url(#edgeGlow)' : 'none' }); gsap.to(dR.line, { strokeWidth: on ? 4 : 2.5, duration: 0.3 }); };
      await ask(q1, dR, 'l2ask', 'Choose', [['radius', () => { radOn(true); loose(B.pulse(dR.dot, 1)); }]], { f, at: { x: at1.x, y: f.Y(8) - 22 } });
      radOn(false);
      /* why: "The radius is half the diameter. 14 ÷ 2 = 7 cm" */
      unlit(d14);
      const halfL = f.inLabel('hl', semi, 3.5, 9.3, '7 cm', 'word-gold');
      const mid = f.ticks('mid', [7, 7.6], [7, 8.4]);
      hide(halfL, mid, diam);
      await UI.say('l2a', 'top', { at: [
        ['radius', () => nod(q1.label, 1.18)],
        ['diameter', () => { only(all, [d14, dR]); B.lit(d14); trace(diam, 0.6); }],
        // the halving mark on "divided"; the half's length only when "7" is said
        ['divided', () => { G.Audio.sfx('split'); B.pop(mid); }],
        ['7', () => { B.pop(halfL); nod(q1.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      G.go([diam, halfL, mid], { opacity: 0, duration: 0.4 });
      unlit(d14);
      only(all);
      await c.wait(G.T.SHORT);

      /* 2. the height of the rectangle. "Now find this length." */
      const pH = G.boxAt(dH, BW);
      const q2 = UI.lengthBox({ x: pH.x, y: pH.y, w: BW, options: ['14 cm', '8 cm', '7 cm'], answer: '8 cm', hints: ['hl2b'], hidden: true,
        onWrong: () => B.lit(d15, true, G.EDGE.height) });
      await ask(q2, dH, 'chooseLen', 'Choose');
      /* why: "The semicircle is 7 cm tall. 15 − 7 = 8 cm" */
      unlit(d15);
      const up = f.radius('up', 7, 8, 7, 90, COL.gold, { dot: '#FFBE45' });
      const upL = f.inLabel('upl', semi, 6.5, 11.4, '7 cm', 'word-gold', { anchor: 'end' });   // left of the line: the box is on the right
      hide(up, upL);
      await UI.say('l2b', 'top', { at: [
        ['semicircle', () => { only(all, [d15, dH]); loose(B.focus(f, ['semi'], 0.35)); }],
        ['7', () => { loose(B.drawMark(up, 0.5).then(() => B.pop(upL))); }],
        ['15', () => { loose(B.unfocus(f)); B.lit(d15, true, G.EDGE.height); }],
        ['minus 7', () => nod(upL, 1.2)],
        ['8', () => { trace(side, 0.5); nod(dH.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      // the working has done its job: it goes, and the figure is left with its lengths
      G.go([up.g, upL, side], { opacity: 0, duration: 0.4 });
      unlit(d15);
      only(all);
      await UI.next();
    },
  });

  /* ---------- Challenge 3 — triangle + square + rectangle (pages 23–26) ---------- */
  SC.push({
    id: 'len3', title: 'Missing lengths',
    async run(c) {
      const u = 23, ox = 640 - 9 * u, oy = 524;
      const f = G.buildFig(c.board, 'HOUSE', { u, ox, oy, hidden: true });
      const d16 = f.dimV('r16', 0, 16, 18, 40, '16 cm', { ext2: 5 });
      const d10 = f.dimV('l10', 0, 10, 0, -40, '10 cm');
      const d8 = f.dimH('t8', 10, 18, 5, -30, '8 cm');
      const th = f.height('th', 5, 16, 10, COL.gold, 1);
      const dT = f.dimV('l6', 10, 16, 0, -40, '', { ext2: 5 });
      const dB = f.dimH('b', 0, 18, 0, 40, '');
      const all = [d16, d10, d8, th, dT, dB];
      hide(...all);
      const sqOut = f.edge('sq', [[0, 0], [0, 10], [10, 10], [10, 0], [0, 0]], COL.gold, 5);
      const ticks = [f.ticks('a', [0, 0], [0, 10]), f.ticks('b', [0, 0], [10, 0]), f.ticks('c', [0, 10], [10, 10]), f.ticks('d', [10, 0], [10, 10])]   // each mark at its side's middle, like the others;
      /* the bottom in its two parts, each measured on the bottom itself: 10 cm under the square,
         8 cm under the rectangle, with a short cap across the bottom where each part starts and
         ends (the middle one is where the square stops and the rectangle begins) */
      const sq10 = f.dimH('sq10', 0, 10, 0, -26, '10 cm', { ext: false });
      const seg8 = f.dimH('seg8', 10, 18, 0, -26, '8 cm', { ext: false });
      const caps = [0, 10, 18].map((x) => G.S('line', { x1: f.X(x), y1: f.Y(0) - 10, x2: f.X(x), y2: f.Y(0) + 10, class: 'seg-cap' }, f.gMarks));
      const parts = [sq10, seg8];
      const popCaps = (...ks) => ks.forEach((k) => G.goFrom(caps[k], { opacity: 0, scaleY: 0.2, transformOrigin: '50% 50%' }, { opacity: 1, scaleY: 1, duration: 0.3, ease: 'back.out(2.2)' }));
      const bottom = f.edge('bot', [[0, 0], [18, 0]], COL.ok, 6);
      hide(...ticks, ...parts, ...caps);

      await c.wait(G.T.SHORT);
      await lookDrawing(f, 1.1);
      await c.wait(G.T.SHORT);
      await popDims(c, [d16, d10, d8]);
      let blanks = Promise.resolve();
      const drawBlanks = async () => {
        await B.drawMark(th, 0.4);
        await popDims(c, [dT, dB]);
      };
      await UI.say('findLengths', 'top', { at: [['missing', () => { blanks = loose(drawBlanks()); }]] });
      await blanks;

      /* 1. the height of the triangle */
      const pT = G.boxAt(dT, BW);
      const q1 = UI.lengthBox({ x: pT.x, y: pT.y, w: BW, options: ['6 cm', '8 cm', '10 cm'], answer: '6 cm', hints: ['hl3a'], hidden: true,
        onWrong: () => { B.lit(d16); B.lit(d10); } });
      only(all, [d16, d10, d8, th, dT]);
      await ask(q1, dT, 'chooseLen', 'Choose');
      /* why: "16 − 10 = 6 cm" */
      unlit(d16, d10);
      await UI.say('l3a', 'top', { at: [
        ['16', () => { only(all, [d16, d10, th, dT]); B.lit(d16); }],
        ['10', () => B.lit(d10)],
        ['6', () => { loose(B.focus(f, ['tri'], 0.35)); nod(dT.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      unlit(d16, d10);
      loose(B.unfocus(f));
      only(all, [d16, d10, d8, th, dT]);
      await c.wait(G.T.SHORT);

      /* the lower-left part is a square, so its bottom is 10 cm too */
      await UI.say('l3sq', 'top', { at: [
        ['square', () => { only(all, [d10]); loose(B.focus(f, ['sq'], 0.3)); trace(sqOut, 0.8); ticks.forEach((t) => B.pop(t)); }],
        // the arrow on "bottom side"; its length only when "10" is said
        // the two equal sides light in the square's gold, as in challenge 1
        ['bottom side', () => { gsap.set(sq10.label, { opacity: 0 }); B.lit(sq10, true, COL.gold); B.pop(sq10.g); popCaps(0, 1); }],
        ['10', () => { B.pop(sq10.label); B.lit(d10, true, COL.gold); nod(d10.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      G.go([sqOut, ...ticks], { opacity: 0, duration: 0.4 });
      loose(B.unfocus(f));
      unlit(d10, sq10);
      only(all, [d16, d10, d8, th, dT]);
      await c.wait(G.T.SHORT);

      /* the rest of the bottom: "The rectangle's top and bottom are the same length: 8 cm."
         The top's 8 cm (lit) is carried straight down the rectangle onto its bottom, edge and
         label together, and stays there as the bottom's second part */
      const C8 = G.EDGE.h;
      let carried = null;
      const carry = () => carried || (carried = (async () => {
        const ghost = f.edge('carry8', [[10, 5], [18, 5]], C8, 6);
        gsap.set(ghost, { opacity: 1, filter: 'url(#edgeGlow)' });
        const tag = d8.label.cloneNode(true);
        f.gTop.appendChild(tag);
        gsap.set(tag, { fill: C8 });
        G.Audio.sfx('whoosh');
        const dur = G.reduced ? 0.01 : 1.0;
        await Promise.all([
          G.to(ghost, { y: f.Y(0) - f.Y(5), duration: dur, ease: 'power2.inOut' }),
          G.to(tag, { attr: { y: seg8.ly }, duration: dur, ease: 'power2.inOut' }),
        ]);
        // it lands as the bottom's second part, in the same colour
        gsap.set(seg8.g, { opacity: 1 });
        gsap.set(seg8.label, { fill: C8, opacity: 1 });
        gsap.set(seg8.line, { stroke: C8, opacity: 1 });
        seg8.litAs = C8;
        ghost.remove(); tag.remove();
        G.Audio.sfx('drop');
      })());
      await UI.say('l3rect', 'top', { at: [
        // (the bottom's second part is not shown yet: it comes down from the top)
        ['top', () => { only(all.concat(sq10), [d8, sq10]); loose(B.focus(f, ['rc'], 0.3)); B.lit(d8); nod(d8.label, 1.18); }],
        ['bottom', () => loose(carry())],
        ['8', () => { popCaps(2); nod(seg8.label, 1.18); }],
      ] });
      await carry();
      await c.wait(G.T.BEAT);
      loose(B.unfocus(f));
      unlit(d8, seg8);
      only(all.concat(parts), [d16, d10, d8, th, dT, ...parts]);
      await c.wait(G.T.SHORT);

      /* 2. the bottom, now seen as its two parts. "Now find this length." */
      const q2 = UI.lengthBox({ ...onArrow(dB), w: BW, options: ['18 cm', '16 cm', '20 cm'], answer: '18 cm', hints: ['hl3b'], hidden: true,
        onWrong: () => { B.lit(sq10, true, COL.gold); B.lit(seg8); } });
      await ask(q2, dB, 'chooseLen', 'Choose');
      /* why: "10 + 8 = 18 cm", built where the answer is: each number flies from its own part of
         the bottom (10 in the square's gold, 8 in the rectangle's cyan), and as they fuse the
         whole bottom is traced as one 18 cm side */
      unlit(sq10, seg8);
      await sumInto(c, 'l3b', q2, dB,
        { word: '10', t: '10', from: sq10, c: COL.gold, bend: -1, lit: () => { only(all.concat(parts), [...parts, dB]); B.lit(sq10, true, COL.gold); } },
        { word: '8', t: '8', from: seg8, bend: 1, lit: () => B.lit(seg8) },
        '18 cm', () => { unlit(sq10, seg8); trace(bottom, 0.6); });
      await c.wait(G.T.BEAT);
      // the two parts have become the one 18 cm side: they fold into it
      G.go(bottom, { opacity: 0, duration: 0.5 });
      await foldInto(parts, dB, caps);
      only(all);
      await UI.next();
    },
  });

  /* ---------- Composite by removal (page 27) ---------- */
  const PU = 24, POX = 400, POY = 560;
  SC.push({
    id: 'remove', title: 'Removing a shape',
    async run(c) {
      const f = new G.Fig(c.board, { u: PU, ox: POX, oy: POY });
      const frame = f.part('frame', f.rect(0, 0, 20, 14) + ' ' + f.rect(2, 2, 16, 10), 'blue');
      const inner = f.part('inner', f.rect(2, 2, 16, 10), 'blue');
      const outer = f.outline(f.rect(0, 0, 20, 14));
      const dash = G.S('path', { d: f.rect(2, 2, 16, 10), class: 'div-line' }, f.gLines);
      const hole = G.S('path', { d: f.rect(2, 2, 16, 10), class: 'fig-outline' }, f.gOutline);
      gsap.set([frame.g, inner.g, outer, dash, hole], { opacity: 0 });
      /* a big rectangle */
      await c.wait(G.T.SHORT);
      G.Audio.sfx('draw', { dur: 1.15 });
      await B.draw(outer, 1.0);
      await Promise.all([B.pour(frame), B.pour(inner)]);
      await c.wait(G.T.BEAT);

      /* The learner makes this composite shape, as they made the joined one (compose): "Take
         the inner rectangle out." Its edge is dashed in on "inner rectangle", then it can be
         pulled out (or tapped). The hole's rim fades in as it goes, the dashed edge fades out. */
      let taken = false;
      const out = G.dragOut(inner.g, { stroke: inner.stroke, label: 'Take the inner rectangle out', dist: 120, dx: 0.6, dy: -1,
        onShort: () => UI.feedback && UI.feedback('pullFurther'),
        onLift: () => { taken = true; G.go(hole, { opacity: 1, duration: 0.3 }); G.go(dash, { opacity: 0, duration: 0.3 }); } });
      await Promise.race([out, UI.say('pullOut', 'top', { at: [['inner rectangle', () => {
        loose(trace(dash, 0.45));
        G.go(inner.stroke, { opacity: 1, duration: 0.3, yoyo: true, repeat: 1 });
      }]] })]);
      if (!taken) out.show();
      await out;
      G.Hand.hide();
      await c.wait(G.T.SHORT);
      /* "This is also a composite shape": its outline glows on "composite" */
      await UI.say('alsoComposite', 'top', { at: [['composite', () => {
        loose(G.outlineGlow({ outlineEl: hole, gTop: f.gTop }));
        loose(G.outlineGlow({ outlineEl: outer, gTop: f.gTop }));
      }]] });
      await c.wait(G.T.SHORT);
      /* "A composite shape can also be made by removing one shape from another": the hole's
         rim lights on "removing", and what is left lights on "another" */
      await UI.say('defRemove', 'strip', {
        html: 'A <em>composite shape</em> can also be made by removing one shape from another.',
        at: [
          ['removing', () => G.goFrom(hole, { opacity: 0.3 }, { opacity: 1, duration: 0.35, yoyo: true, repeat: 1 })],
          ['another', () => G.go(frame.stroke, { opacity: 1, duration: 0.35, yoyo: true, repeat: 1 })],
        ],
      });
      await UI.next();
    },
  });

  /* ---------- Challenge 4 — rectangular path (pages 28–31) ---------- */
  SC.push({
    id: 'len4', title: 'Missing lengths', continuous: true,
    async run(c) {
      const f = G.buildFig(c.board, 'PATH', { u: PU, ox: POX, oy: POY });
      gsap.set(f.parts.lawn.g, { opacity: 0 });
      G.go(f.parts.lawn.g, { opacity: 1, duration: 0.6 });
      const d20 = f.dimH('t20', 0, 20, 14, -34, '20 m');
      const d14 = f.dimV('r14', 0, 14, 20, 40, '14 m');
      const pw = f.dimH('pw', 0, 2, 7, 0, '', { gold: true, ext: false });
      const pwl = f.label('pwl', -0.6, 7, '2 m', 'word-gold', 'end');
      const cap = f.label('cap', 10, -1.4, '2 m wide path all around', 'sm cap');
      cap.style.fill = COL.text2; cap.style.fontWeight = 500; cap.style.fontSize = '18px';
      const dIL = f.dimH('il', 2, 18, 2, -24, '', { ext: false });
      const dIW = f.dimV('iw', 2, 12, 18, -24, '', { ext: false });
      const all = [d20, d14, pw, pwl, cap, dIL, dIW];
      hide(...all);
      const bandsLR = [G.band(f, 0, 0, 2, 14), G.band(f, 18, 0, 2, 14)];
      const bandsTB = [G.band(f, 0, 12, 20, 2), G.band(f, 0, 0, 20, 2)];

      await c.wait(G.T.BEAT);
      await popDims(c, [d20, d14]);
      gsap.set([pw.g, pwl], { opacity: 1 });
      await Promise.all([B.pop(pw.g), B.pop(pwl)]);
      await c.wait(G.T.SHORT);
      await B.fadeIn(cap, 0.5);
      let blanks = Promise.resolve();
      await UI.say('findLengths', 'top', { at: [['missing', () => { blanks = loose(popDims(c, [dIL, dIW])); }]] });
      await blanks;

      /* 1. the length of the lawn */
      const q1 = UI.lengthBox({ x: dIL.ax, y: dIL.ay - 30, w: BW, options: ['18 m', '20 m', '16 m'], answer: '16 m', hints: ['hl4a'], hidden: true,
        onWrong: () => { B.lit(d20); G.go(bandsLR, { opacity: 1, duration: 0.3, yoyo: true, repeat: 3 }); } });
      only(all, [d20, d14, pw, pwl, cap, dIL]);
      await ask(q1, dIL, 'chooseLen', 'Choose');
      /* why: "The path is 2 m wide on both sides. 20 − 2 − 2 = 16 m" */
      unlit(d20);
      await UI.say('l4a', 'top', { at: [
        ['path', () => only(all, [d20, pw, pwl, dIL])],
        ['2', () => nod(pwl, 1.2)],
        ['both sides', () => G.go(bandsLR, { opacity: 1, duration: 0.4, stagger: 0.3 })],
        ['20', () => B.lit(d20)],
        ['minus 2', () => flash(bandsLR[0])],
        ['minus 2', () => flash(bandsLR[1])],
        ['16', () => nod(dIL.label, 1.18)],
      ] });
      await c.wait(G.T.BEAT);
      G.go(bandsLR, { opacity: 0, duration: 0.4 });
      unlit(d20);
      only(all, [d20, d14, pw, pwl, cap, dIL]);
      await c.wait(G.T.SHORT);

      /* 2. the width of the lawn. "Now find this length." */
      const pIW = G.boxAt(dIW, BW);
      pIW.y -= 34;   // a little up the arrow, clear of the first box
      const q2 = UI.lengthBox({ x: pIW.x, y: pIW.y, w: BW, options: ['10 m', '12 m', '11 m'], answer: '10 m', hints: ['hl4b'], hidden: true,
        onWrong: () => { B.lit(d14); G.go(bandsTB, { opacity: 1, duration: 0.3, yoyo: true, repeat: 3 }); } });
      await ask(q2, dIW, 'chooseLen', 'Choose');
      /* why: "Remove the path at the top and bottom. 14 − 2 − 2 = 10 m" */
      unlit(d14);
      await UI.say('l4b', 'top', { at: [
        ['Remove', () => only(all, [d14, pw, pwl, dIW])],
        ['top', () => G.go(bandsTB[0], { opacity: 1, duration: 0.4 })],
        ['bottom', () => G.go(bandsTB[1], { opacity: 1, duration: 0.4 })],
        ['14', () => B.lit(d14)],
        ['minus 2', () => flash(bandsTB[0])],
        ['minus 2', () => flash(bandsTB[1])],
        ['10', () => nod(dIW.label, 1.18)],
      ] });
      await c.wait(G.T.BEAT);
      G.go(bandsTB, { opacity: 0, duration: 0.4 });
      unlit(d14);
      only(all);
      await UI.next();
    },
  });

  /* ---------- Challenge 5 — circular ring (pages 32–35) ---------- */
  SC.push({
    id: 'len5', title: 'Missing lengths',
    async run(c) {
      const u = 15, ox = 640, oy = 396;
      const f = G.buildFig(c.board, 'RING', { u, ox, oy, hidden: true });
      const ring = f.parts.ring, disc = f.parts.disc;
      const d28 = f.dimV('d28', -14, 14, -14, -40, '28 cm', { extFrom: 0 });
      const t4 = f.dimV('t4', -14, -10, 0, 0, '', { gold: true, ext: false });
      const t4l = f.label('t4l', 0, -15.7, '4 cm', 'word-gold');
      const rO = f.radius('R', 0, 0, 14, 30, COL.gold);
      const rI = f.radius('r', 0, 0, 10, 215, COL.ok, { dot: '#7FC8FF' });
      const all = [d28, t4, t4l, rO, rI];
      hide(...all);
      const diam = f.edge('diam', [[-14, 0], [14, 0]], COL.gold, 5);

      await c.wait(G.T.SHORT);
      await lookDrawing(f, 1.2);
      await c.wait(G.T.SHORT);
      await popDims(c, [d28]);
      gsap.set([t4.g, t4l], { opacity: 1 });
      await Promise.all([B.pop(t4.g), B.pop(t4l)]);
      let blanks = Promise.resolve();
      const drawBlanks = async () => {
        await B.drawMark(rO, 0.45);
        await c.wait(G.T.SHORT);
        await B.drawMark(rI, 0.45);
      };
      await UI.say('findLengths', 'top', { at: [['missing', () => { blanks = loose(drawBlanks()); }]] });
      await blanks;

      /* 1. the big radius */
      const at1 = { x: 884, y: 262 }, at2 = { x: 636, y: 456 };
      /* while a length is asked, only that line is bright: it glows gold, and every other length
         fades back (still readable). A wrong answer brings back the length that helps. */
      const asking = (m, on) => m.g.classList.toggle('asking', on);
      const q1 = UI.lengthBox({ ...at1, w: BW, options: ['18 cm', '14 cm', '16 cm'], answer: '14 cm', hints: ['hl5a'], hidden: true,
        onWrong: () => { G.go(d28.g, { opacity: 1, duration: 0.3 }); B.lit(d28); trace(diam, 0.5); } });
      only(all, [rO]);
      asking(rO, true);
      await ask(q1, rO, 'chooseLen', 'Choose', [], { f, at: at1 });
      asking(rO, false);
      only(all, [d28, t4, t4l, rO]);
      /* why: "The radius is half the diameter. 28 ÷ 2 = 14 cm" */
      unlit(d28);
      const mid = f.ticks('mid', [0, -0.6], [0, 0.6]);
      const hL = f.inLabel('hL', disc, -5, 1.6, '14 cm', 'word-gold');
      const hR = f.inLabel('hR', disc, 5, -1.7, '14 cm', 'word-gold');
      hide(mid, hL, hR, diam);
      await UI.say('l5a', 'top', { at: [
        ['radius', () => nod(q1.label, 1.18)],
        ['diameter', () => { only(all, [d28, rO]); B.lit(d28); trace(diam, 0.7); }],
        // the halving mark on "divided"; the two halves' lengths only when "14" is said
        ['divided', () => { G.Audio.sfx('split'); B.pop(mid); }],
        ['14', () => { B.pop(hL); B.pop(hR); nod(q1.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      G.go([diam, mid, hL, hR], { opacity: 0, duration: 0.4 });
      unlit(d28);
      only(all);
      await c.wait(G.T.SHORT);

      /* 2. the small radius. "Choose the correct missing length." */
      const q2 = UI.lengthBox({ ...at2, w: BW, options: ['14 cm', '12 cm', '10 cm'], answer: '10 cm', hints: ['hl5b'], hidden: true,
        onWrong: () => { G.go([t4.g, t4l, rO.g, q1.label], { opacity: 1, duration: 0.3 }); loose(B.pulse(t4l)); } });
      only(all, [rI]);
      G.go(q1.label, { opacity: 0.28, duration: 0.4 });   // the big radius's answer fades with its line
      asking(rI, true);
      await ask(q2, rI, 'chooseLen', 'Choose', [], { f, at: at2 });
      asking(rI, false);
      G.go(q1.label, { opacity: 1, duration: 0.3 });
      /* why: along the big radius, 4 cm is ring and the rest is the small radius.
         "Take away the 4 cm ring. 14 − 4 = 10 cm" */
      const a = Math.PI / 6;
      const ringSeg = f.edge('rs', [[10 * Math.cos(a), 10 * Math.sin(a)], [14 * Math.cos(a), 14 * Math.sin(a)]], COL.gold, 7);
      const inSeg = f.edge('is', [[0, 0], [10 * Math.cos(a), 10 * Math.sin(a)]], COL.ok, 7);
      const rl = f.inLabel('rl', ring, 12 * Math.cos(a) - 0.4, 12 * Math.sin(a) + 1.5, '4', 'word-gold', { pad: 3 });
      const il = f.inLabel('il', disc, 5 * Math.cos(a) - 0.6, 5 * Math.sin(a) + 1.5, '10', '');
      il.style.fill = COL.ok;
      hide(rl, il);
      await UI.say('l5b', 'top', { at: [
        ['ring', () => { only(all, [t4, t4l, rO]); trace(ringSeg, 0.4); B.pop(rl); }],
        ['14', () => nod(q1.label, 1.18)],
        ['minus 4', () => { nod(rl, 1.25); nod(t4l, 1.2); }],
        ['10', () => { trace(inSeg, 0.5); B.pop(il); nod(q2.label, 1.18); }],
      ] });
      await c.wait(G.T.BEAT);
      // the working has done its job: it goes, and the figure is left with its lengths
      G.go([ringSeg, inSeg, rl, il], { opacity: 0, duration: 0.4 });
      only(all);
      await UI.next();
    },
  });
})();
