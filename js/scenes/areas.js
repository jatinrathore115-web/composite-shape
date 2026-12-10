/* Scenes: area of composite shapes (pages 36–60). The figure on the left 60 %, one question at a
   time in the panel on the right. One thing at a time, each on its words: the figure, then its
   lengths one by one, then the task. A part lights as the question names it; its row comes in
   once the question has been asked, and the box glows; the menu drops down under the box. In each
   sum the areas fly down as they are said, and the shape becomes one on the answer. */
(function () {
  'use strict';
  const { UI, Beat: B, H, COL } = G;
  const SC = G.SCENES;
  const SHIFT = 384 - 640; // centre of the left 60 %

  /* a promise that is let run on its own: a scene that ends while it runs is no error */
  const loose = (p) => { if (p && p.catch) p.catch(() => {}); return p; };
  const hideAll = (...els) => els.forEach((e) => gsap.set(e.g || e, { opacity: 0 }));
  const unlit = (...ds) => ds.forEach((d) => B.lit(d, false));
  /* only the marks in `keep` stay bright and the rest dim; only(all) brings them all back */
  const only = (all, keep) => all.forEach((d) => G.go(d.g || d, { opacity: !keep || keep.includes(d) ? 1 : 0.28, duration: 0.4 }));
  /* marks come in one at a time */
  async function popAll(c, items) {
    for (const d of items) { gsap.set(d.g || d, { opacity: 1 }); await B.pop(d.g || d, 0.3); await c.wait(G.T.SHORT); }
  }
  async function slideLeft(f) {
    G.Audio.sfx('whoosh');
    await G.to(f.g, { x: SHIFT, duration: 0.85, ease: 'power2.inOut' });
  }
  /* The task is said first, and the figure is drawn as it is said (from "Find"); its lengths
     come in after it, as what the task gives us. No screen opens in silence. */
  async function sayDrawing(key, f, dur) {
    let drawn = Promise.resolve();
    await UI.say(key, 'top', { at: [['Find', () => { drawn = loose(G.revealFig(f, dur)); }]] });
    await drawn;
  }
  /* a part's rim lights for a moment */
  const glowPart = (p) => G.go(p.stroke, { opacity: 1, duration: 0.3, yoyo: true, repeat: 1 });
  /* The learner takes a part out (the lawn, the small circle): ready() makes it draggable (on
     the word that asks for it), p resolves as it is taken, done() waits for it to be gone,
     showing the hand first if it is still there. */
  function takeOut(part, label, onLift) {
    let drag = null, taken = false, res;
    const p = new Promise((r) => { res = r; });
    const ready = () => {
      if (drag) return;
      drag = G.dragOut(part.g, { stroke: part.stroke, label, dist: 100, dx: 0.45, dy: -1,
        onShort: () => UI.feedback('pullFurther'),
        onLift: () => { taken = true; onLift(); res(); } });
    };
    const done = async () => {
      ready();
      if (!taken) drag.show();
      await drag;
      G.Hand.hide();
    };
    return { p, ready, done };
  }
  /* the parts become one shape again */
  function fuse(f) {
    G.Audio.sfx('fuse');
    f.divs.forEach((d) => G.go(d, { opacity: 0, duration: 0.5 }));
    Object.values(f.parts).forEach((pp) => loose(B.tint(pp, 'blue', 0.6)));
    loose(G.outlineGlow(f));
  }

  /* The panel on the right: a note on top if given (hidden until showNote), then one row per
     question: "The area of the … is [box]", with its working after the box once answered. */
  function panel(noteHTML, gap = 130) {
    const p = H('div', { class: 'panel' }, UI.layer);
    let top = 20, i = 0, note = null;
    if (noteHTML) { note = H('div', { class: 'note' }, p, G.math(noteHTML)); gsap.set(note, { opacity: 0 }); top = 66; }
    p.showNote = () => (note ? G.fromTo(note, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.4, ease: 'power3.out' }) : Promise.resolve());
    p.row = (labelHTML, dd) => {
      const r = H('div', { class: 'prow', style: `top:${top + i * gap}px` }, p);
      i++;
      const lbl = H('div', { class: 'lbl' }, r, labelHTML);
      const d = UI.dropdown({ parent: r, x: 0, y: 46, w: 206, h: 54, side: true, ...dd });
      const calc = H('div', { class: 'calc' }, r);
      // the answer becomes plain text: its working closes up to it ("64 cm² = 8 × 8")
      d.melted.then(({ right, dur }) => G.go(calc, { left: right + 14, duration: dur, ease: 'power2.inOut' }));
      G.goFrom(r, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' });
      Array.from(p.querySelectorAll('.prow')).forEach((x) => { if (x !== r) x.classList.add('past'); });
      return { r, lbl, dd: d, calc, box: d.el };
    };
    return p;
  }
  /* the working for an answer, said as it is written in: it comes in on the first word said */
  const sayCalc = (key, row, html, first) => UI.say(key, 'top', { at: [[first, () => loose(showCalc(row, html))]] });
  const showCalc = (row, html) => { row.calc.innerHTML = G.math(html); return G.fromTo(row.calc, { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.35 }); };
  /* Ask one question: Swifty asks it (`at`: beats on its words), then its row comes in and the
     box starts to glow. Resolves with the row once it is answered. */
  async function ask(c, p, key, at, labelHTML, dd) {
    /* a wrong answer shows again what the question showed: the part and the lengths it needs
       light up once more while the hint is said (unless the row brings its own clue) */
    if (!dd.onWrong) dd = { ...dd, onWrong: () => at.forEach(([, fn]) => fn()) };
    await UI.say(key, 'top', { at });
    const row = p.row(labelHTML, dd);
    await c.wait(G.T.SHORT);
    await row.dd.activate();
    await row.dd.settled;   // the answer is plain text before its working is written beside it
    return row;
  }
  /* The working of a total, built where its numbers land: "= a + b" is laid out in the row
     unseen; as each number is said it flies from its own answer box to its own place in it and
     shows there as it lands, its sign with it. Nothing of the sum shows before it is said.
     sumRow(row, [a, op, b], [ca, cb]) -> { take(i, fromEl), landed() } */
  const sumRow = (row, terms, cls) => {
    let k = 0;
    row.calc.innerHTML = '<span class="op">=</span> ' + terms.map((t, i) => (i % 2 ? `<span class="op">${t}</span>` : `<b class="${cls[k++]}">${t}</b>`)).join(' ');
    const bits = Array.from(row.calc.children);
    gsap.set(bits, { opacity: 0 });
    gsap.set(row.calc, { opacity: 1, x: 0 });
    const nums = row.calc.querySelectorAll('b'), all = [];
    return {
      take(i, fromEl) {
        const num = nums[i], sign = bits[bits.indexOf(num) - 1];
        G.go(sign, { opacity: 1, duration: 0.3 });
        const r = G.rectOf(num);
        const p = UI.fly(fromEl, num.textContent, { x: r.x + r.w / 2, y: r.y + r.h / 2 }, '',
          () => G.goFrom(num, { opacity: 0, scale: 1.25 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }));
        all.push(loose(p));
      },
      landed: () => Promise.all(all),
    };
  };

  /* ---------- Activity 1 — square + rectangle (pages 36–42) ---------- */
  SC.push({
    id: 'area1', title: 'Area: add the parts',
    async run(c) {
      await UI.interlude(['learntComposite', 'nowArea']);

      const u = 28, f = G.buildFig(c.board, 'L1', { u, ox: 640 - 9 * u, oy: 482, hidden: true });
      const d8 = f.dimH('t8', 0, 8, 8, -32, '8 cm'), d10 = f.dimH('t10', 8, 18, 6, -32, '10 cm');
      const d6 = f.dimV('r6', 0, 6, 18, 36, '6 cm'), dl8 = f.dimV('l8', 0, 8, 0, -36, '8 cm'), d18 = f.dimH('b18', 0, 18, 0, 36, '18 cm');
      const dims = [d8, d10, d6, dl8, d18];
      hideAll(...dims);
      await c.wait(G.T.SHORT);
      await sayDrawing('findArea', f, 1.0);
      await c.wait(G.T.SHORT);
      await popAll(c, dims);
      loose(G.outlineGlow(f));
      await c.wait(G.T.BEAT);
      await slideLeft(f);
      const p = panel();
      await c.wait(G.T.SHORT);

      /* the square: the parts take their own colours and the square lights on "square" */
      const r1 = await ask(c, p, 'qSquare', [['square', () => {
        loose(G.splitColours(f)); loose(B.focus(f, ['sq'])); only(dims, [d8, dl8]); B.lit(d8); B.lit(dl8);
      }]], 'The area of the <em class="c-blue">square</em> is', { options: ['16 cm²', '64 cm²', '32 cm²'], answer: '64 cm²', hints: ['hSquare'] });
      await sayCalc('w1sq', r1, '= <b>8 × 8</b>', '8');
      unlit(d8, dl8);
      await c.wait(G.T.BEAT);

      /* the rectangle */
      const r2 = await ask(c, p, 'qRect', [['rectangle', () => {
        loose(B.focus(f, ['rc'])); only(dims, [d10, d6]); B.lit(d10); B.lit(d6);
      }]], 'The area of the <em class="c-purple">rectangle</em> is', { options: ['60 cm²', '32 cm²', '16 cm²'], answer: '60 cm²', hints: ['hRect'] });
      await sayCalc('w1rc', r2, '= <b>10 × 6</b>', '10');
      unlit(d10, d6);
      await c.wait(G.T.BEAT);

      /* the whole shape: both parts light again on "whole shape" */
      const r3 = await ask(c, p, 'qWhole', [['whole shape', () => { loose(B.unfocus(f)); only(dims); loose(G.outlineGlow(f)); }]],
        'The area of the <em class="c-cyan">whole shape</em> is', { options: ['144 cm²', '60 cm²', '124 cm²'], answer: '124 cm²', skill: 'combine', hints: ['hAdd'] });
      /* "64 + 60 = 124 cm²" */
      const sum = sumRow(r3, ['64', '+', '60'], ['c-blue', 'c-purple']);
      await UI.say('a1done', 'top', { at: [
        ['64', () => { sum.take(0, r1.box); glowPart(f.parts.sq); }],
        ['60', () => { sum.take(1, r2.box); glowPart(f.parts.rc); }],
        ['124', () => loose(sum.landed().then(() => fuse(f)))],
      ] });
      await c.wait(G.T.BEAT);
      await UI.next();
    },
  });

  /* ---------- Activity 2 — semicircle + rectangle (pages 43–47) ---------- */
  SC.push({
    id: 'area2', title: 'Area: add the parts',
    async run(c) {
      const u = 25, f = G.buildFig(c.board, 'SEMI', { u, ox: 640 - 7 * u, oy: 572, hidden: true });
      const semi = f.parts.semi;
      const rad = f.radius('rad', 7, 8, 7, 0, COL.gold);
      const radL = f.inLabel('radL', semi, 10.5, 9.1, '7 cm', 'word-gold');
      const dl8 = f.dimV('l8', 0, 8, 0, -36, '8 cm'), d14 = f.dimH('b14', 0, 14, 0, 36, '14 cm');
      const d15 = f.dimV('r15', 0, 15, 14, 38, '15 cm', { ext2: 7 });
      const dims = [rad, radL, dl8, d14, d15];
      hideAll(...dims);
      await c.wait(G.T.SHORT);
      await sayDrawing('findArea', f, 1.0);
      await c.wait(G.T.SHORT);
      await B.drawMark(rad, 0.4); await B.pop(radL);
      await c.wait(G.T.SHORT);
      await popAll(c, [dl8, d14, d15]);
      loose(G.outlineGlow(f));
      await c.wait(G.T.BEAT);
      await slideLeft(f);
      const p = panel('Use <b>π = 22/7</b>');
      await UI.say('usePi227', 'top', { at: [['Use', () => loose(p.showNote())]] });
      await c.wait(G.T.SHORT);

      /* the semicircle: lit on "semicircle", with its radius. The circle's missing half is drawn
         in faintly below it (dashed), so it is seen as half of a circle of radius 7 cm. The
         formula is not shown: that is the question (the hint gives it after a wrong answer). */
      const ghost = G.S('path', { d: `M${f.X(0)} ${f.Y(8)} A${7 * u} ${7 * u} 0 0 0 ${f.X(14)} ${f.Y(8)}`, class: 'ghost-half' }, f.gTop);
      gsap.set(ghost, { opacity: 0 });
      const r1 = await ask(c, p, 'qSemi', [['semicircle', () => {
        loose(G.splitColours(f)); loose(B.focus(f, ['semi'])); only(dims, [rad, radL]);
        const len = ghost.getTotalLength();
        G.fromTo(ghost, { opacity: 1, strokeDashoffset: len, strokeDasharray: `${len} ${len}` }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut',
          onComplete: () => gsap.set(ghost, { strokeDasharray: '7 7', strokeDashoffset: 0 }) });
        G.go(radL, { scale: 1.15, transformOrigin: '50% 50%', duration: 0.3, yoyo: true, repeat: 1 });
      }]], 'The area of the <em class="c-mango">semicircle</em> is', { options: ['154 cm²', '77 cm²', '22 cm²'], answer: '77 cm²', hints: ['hSemi'] });
      await sayCalc('w2semi', r1, '= <b>½ × 22/7 × 7 × 7</b>', 'Half');
      G.go(ghost, { opacity: 0, duration: 0.5 });
      await c.wait(G.T.BEAT);

      /* the rectangle */
      const r2 = await ask(c, p, 'qRect', [['rectangle', () => {
        loose(B.focus(f, ['rc'])); only(dims, [d14, dl8]); B.lit(d14); B.lit(dl8);
      }]], 'The area of the <em class="c-blue">rectangle</em> is', { options: ['112 cm²', '44 cm²', '22 cm²'], answer: '112 cm²', hints: ['hRect'] });
      await sayCalc('w2rc', r2, '= <b>14 × 8</b>', '14');
      unlit(d14, dl8);
      await c.wait(G.T.BEAT);

      /* the whole shape */
      const r3 = await ask(c, p, 'qWhole', [['whole shape', () => { loose(B.unfocus(f)); only(dims); loose(G.outlineGlow(f)); }]],
        'The area of the <em class="c-cyan">whole shape</em> is', { options: ['266 cm²', '210 cm²', '189 cm²'], answer: '189 cm²', skill: 'combine', hints: ['hAdd'] });
      /* "77 + 112 = 189 cm²": on "189" the two parts settle together */
      const sum = sumRow(r3, ['77', '+', '112'], ['c-mango', 'c-blue']);
      const combine = async () => {
        await sum.landed();
        await G.to(semi.g, { y: -14, duration: 0.3, ease: 'power2.out' });
        await G.to(semi.g, { y: 0, duration: 0.35, ease: 'back.out(2)' });
        fuse(f);
      };
      await UI.say('a2done', 'top', { at: [
        ['77', () => { sum.take(0, r1.box); glowPart(semi); }],
        ['112', () => { sum.take(1, r2.box); glowPart(f.parts.rc); }],
        ['189', () => loose(combine())],
      ] });
      await c.wait(G.T.BEAT);
      await UI.next();
    },
  });

  /* ---------- Activity 3 — triangle + square + rectangle (pages 48–50) ---------- */
  SC.push({
    id: 'area3', title: 'Area: three parts',
    async run(c) {
      const u = 24, f = G.buildFig(c.board, 'HOUSE', { u, ox: 640 - 9 * u, oy: 574, hidden: true });
      const d6 = f.dimV('l6', 10, 16, 0, -36, '6 cm', { ext2: 5 }), d10 = f.dimV('l10', 0, 10, 0, -36, '10 cm');
      const d8 = f.dimH('t8', 10, 18, 5, -28, '8 cm'), d5 = f.dimV('i5', 0, 5, 18, -18, '5 cm', { ext: false });
      const d16 = f.dimV('r16', 0, 16, 18, 40, '16 cm', { ext2: 5 }), d18 = f.dimH('b18', 0, 18, 0, 36, '18 cm');
      const th = f.height('th', 5, 16, 10, COL.gold, 1);
      const dims = [d6, d10, d8, d5, d16, d18, th];
      hideAll(...dims);
      await c.wait(G.T.SHORT);
      await sayDrawing('findArea', f, 1.1);
      await c.wait(G.T.SHORT);
      await B.drawMark(th, 0.4);
      await popAll(c, [d6, d10, d8, d5, d16, d18]);
      loose(G.outlineGlow(f));
      await c.wait(G.T.BEAT);
      await slideLeft(f);
      /* The triangle's base is the square's top side: 10 cm. It is shown (inside the square,
         under the join) when the triangle is asked, beside the square's 10 cm side. */
      const tb = f.dimH('tb', 0, 10, 10, 24, '10 cm', { ext: false });
      hideAll(tb);
      const p = panel(null, 112);
      await c.wait(G.T.SHORT);

      /* One part at a time, as on the other screens: each part lights on its word, with the
         lengths its area needs; once answered, its working is written beside the answer. */
      const { tri, sq, rc } = f.parts;
      const tick = (row, html) => { G.Audio.sfx('pop'); return loose(showCalc(row, html)); };
      const r1 = await ask(c, p, 'qTri', [['triangle', () => {
        loose(G.splitColours(f)); loose(B.focus(f, ['tri']));
        only(dims, [d6, th, d10]); B.lit(d6); B.lit(d10);
        gsap.set(tb.g, { opacity: 1 }); loose(B.pop(tb.g)); B.lit(tb, true, COL.gold);
      }]], 'The area of the <em class="c-sun">triangle</em> is', { options: ['60 cm²', '30 cm²', '16 cm²'], answer: '30 cm²', hints: ['sumTri'] });
      await tick(r1, '= <b>½ × 10 × 6</b>');
      unlit(d6, d10, tb);
      await c.wait(G.T.BEAT);

      const r2 = await ask(c, p, 'qSquare', [['square', () => {
        loose(B.focus(f, ['sq'])); only(dims, [d10]); G.go(tb.g, { opacity: 1, duration: 0.3 }); B.lit(d10); B.lit(tb);
      }]], 'The area of the <em class="c-blue">square</em> is', { options: ['100 cm²', '40 cm²', '20 cm²'], answer: '100 cm²', hints: ['hSquare'] });
      await tick(r2, '= <b>10 × 10</b>');
      unlit(d10, tb);
      G.go(tb.g, { opacity: 0, duration: 0.3 });
      await c.wait(G.T.BEAT);

      const r3 = await ask(c, p, 'qRect', [['rectangle', () => {
        loose(B.focus(f, ['rc'])); only(dims, [d8, d5]); B.lit(d8); B.lit(d5);
      }]], 'The area of the <em class="c-coral">rectangle</em> is', { options: ['26 cm²', '13 cm²', '40 cm²'], answer: '40 cm²', hints: ['hRect'] });
      await tick(r3, '= <b>8 × 5</b>');
      unlit(d8, d5);
      await c.wait(G.T.BEAT);

      /* the whole shape: "Triangle, 30. Square, 100. Rectangle, 40. Together, 170 square
         centimeters." Each area flies down from its answer as it is said, with its part lit;
         on "Together" the parts light as one, and on "170" the shape becomes one */
      const r4 = await ask(c, p, 'qWhole', [['whole shape', () => { loose(B.unfocus(f)); only(dims); loose(G.outlineGlow(f)); }]],
        'The area of the <em class="c-cyan">whole shape</em> is', { options: ['170 cm²', '200 cm²', '288 cm²'], answer: '170 cm²', skill: 'combine', hints: ['hAdd3', 'h3b'] });
      const sum = sumRow(r4, ['30', '+', '100', '+', '40'], ['c-sun', 'c-blue', 'c-coral']);
      await UI.say('a3done', 'top', { at: [
        ['Triangle', () => loose(B.focus(f, ['tri'], 0.35))],
        ['30', () => { sum.take(0, r1.box); glowPart(tri); }],
        ['Square', () => loose(B.focus(f, ['sq'], 0.35))],
        ['100', () => { sum.take(1, r2.box); glowPart(sq); }],
        ['Rectangle', () => loose(B.focus(f, ['rc'], 0.35))],
        ['40', () => { sum.take(2, r3.box); glowPart(rc); }],
        ['Together', () => loose(B.unfocus(f))],
        ['170', () => loose(sum.landed().then(() => fuse(f)))],
      ] });
      await c.wait(G.T.BEAT);
      await UI.next();
    },
  });

  /* ---------- Activity 4 — the path (pages 51–55) ---------- */
  SC.push({
    id: 'area4', title: 'Area: take a part away',
    async run(c) {
      const u = 26, f = G.buildFig(c.board, 'PATH', { u, ox: 640 - 10 * u, oy: 568, hidden: true });
      const d20 = f.dimH('t20', 0, 20, 14, -32, '20 m'), d14 = f.dimV('r14', 0, 14, 20, 38, '14 m');
      const dIL = f.dimH('il', 2, 18, 2, -22, '16 m', { ext: false }), dIW = f.dimV('iw', 2, 12, 18, -22, '10 m', { ext: false });
      const pw = f.dimH('pw', 0, 2, 7, 0, '', { gold: true, ext: false }), pwl = f.label('pwl', -0.6, 7, '2 m', 'word-gold', 'end');
      const dims = [d20, d14, dIL, dIW, pw, pwl];
      hideAll(...dims);
      const { frame, lawn } = f.parts;
      await c.wait(G.T.SHORT);
      await sayDrawing('findPath', f, 1.1);
      await c.wait(G.T.SHORT);
      await popAll(c, [d20, d14, pw, pwl, dIL, dIW]);
      glowPart(frame);
      await c.wait(G.T.BEAT);
      await slideLeft(f);
      const p = panel();
      const dash = G.S('path', { d: f.rect(2, 2, 16, 10), class: 'div-line' }, f.gLines);
      gsap.set(dash, { opacity: 0 });
      await c.wait(G.T.SHORT);

      /* the big rectangle = path + lawn: on "big rectangle" the lawn takes the path's colour,
         its edge is dashed in and the big outline glows */
      const bigOutline = G.S('path', { d: f.rect(0, 0, 20, 14), class: 'fig-outline', opacity: 0 }, f.gMarks);
      const r1 = await ask(c, p, 'qBigRect', [['big rectangle', () => {
        loose(B.tint(lawn, 'blue', 0.5, 0.55));
        gsap.set(dash, { opacity: 1 }); loose(B.draw(dash, 0.6));
        G.go(f.outlineEl, { opacity: 0.35, duration: 0.4 });
        only(dims, [d20, d14]); B.lit(d20); B.lit(d14);
        loose(G.outlineGlow({ outlineEl: bigOutline, gTop: f.gTop }));
      }]], 'The area of the <em class="c-blue">big rectangle</em> is', { options: ['68 m²', '34 m²', '280 m²'], answer: '280 m²', hints: ['hRect'] });
      await sayCalc('w4big', r1, '= <b>20 × 14</b>', '20');
      unlit(d20, d14);
      await c.wait(G.T.BEAT);

      /* the smaller rectangle = the lawn */
      const r2 = await ask(c, p, 'qSmallRect', [['smaller rectangle', () => {
        loose(B.focus(f, ['lawn'], 0.25)); loose(B.tint(lawn, 'purple', 0.5));
        only(dims, [dIL, dIW]); B.lit(dIL); B.lit(dIW);
      }]], 'The area of the <em class="c-purple">smaller rectangle</em> is', { options: ['52 m²', '160 m²', '26 m²'], answer: '160 m²', hints: ['hRect'] });
      await sayCalc('w4small', r2, '= <b>16 × 10</b>', '16');
      unlit(dIL, dIW);
      await c.wait(G.T.BEAT);

      /* "The smaller rectangle is the lawn. Take it away, to leave the path." The learner takes
         the lawn out (G.dragOut: pull it clear, or tap it); what is left is the path. */
      const left = [d20, d14, pw, pwl];   // the lawn's own lengths go with it
      const out = takeOut(lawn, 'Take the lawn out', () => { G.go([dIL.g, dIW.g], { opacity: 0, duration: 0.3 }); G.go(dash, { opacity: 0, duration: 0.3 }); });
      await Promise.race([out.p, UI.say('liftLawn', 'top', { at: [
        ['lawn', () => {
          loose(B.unfocus(f));
          only(left);
          r2.lbl.innerHTML = 'The area of the <em class="c-purple">lawn</em> is';
          G.goFrom(r2.lbl, { opacity: 0.2 }, { opacity: 1, duration: 0.4 });
        }],
        ['Take it away', out.ready],
      ] })]);
      await out.done();
      only(left);
      G.go(f.outlineEl, { opacity: 1, duration: 0.3 });
      G.go(frame.fill, { attr: { 'fill-opacity': 0.78 }, duration: 0.5 });
      await G.outlineGlow(f, COL.gold);

      /* the path */
      const r3 = await ask(c, p, 'qPath', [['path', () => glowPart(frame)]],
        'The area of the <em class="c-gold">path</em> is', { options: ['440 m²', '120 m²', '160 m²'], answer: '120 m²', skill: 'combine', hints: ['hSub'] });
      /* "280 − 160 = 120 m²" */
      const sum = sumRow(r3, ['280', '−', '160'], ['c-blue', 'c-purple']);
      await UI.say('a4done', 'top', { at: [
        ['280', () => sum.take(0, r1.box)],
        ['160', () => sum.take(1, r2.box)],
        ['120', () => loose(sum.landed().then(() => G.outlineGlow(f, COL.gold)))],
      ] });
      await c.wait(G.T.BEAT);
      await UI.next();
    },
  });

  /* ---------- Activity 5 — the ring (pages 56–60) ---------- */
  SC.push({
    id: 'area5', title: 'Area: take a part away',
    async run(c) {
      const u = 14, f = G.buildFig(c.board, 'RING', { u, ox: 640, oy: 398, hidden: true });
      const { ring, disc } = f.parts;
      const a = Math.PI / 6;
      const rO = f.radius('R', 0, 0, 14, 30, COL.gold);
      const rOl = f.label('Rl', 14 * Math.cos(a) + 0.8, 14 * Math.sin(a) + 1.2, '14 cm', 'word-gold', 'start');
      const rI = f.radius('r', 0, 0, 10, 215, COL.ok, { dot: '#7FC8FF' });
      const rIl = f.inLabel('rl', disc, -4.6, -5.0, '10 cm', 'sm');
      rIl.style.fill = COL.ok;
      const t4 = f.dimV('t4', -14, -10, 0, 0, '', { gold: true, ext: false }), t4l = f.label('t4l', 0, -15.8, '4 cm', 'sm word-gold');
      const marks = [rO, rOl, rI, rIl, t4, t4l];
      hideAll(...marks);
      await c.wait(G.T.SHORT);
      await sayDrawing('findRing', f, 1.2);
      await c.wait(G.T.SHORT);
      await B.drawMark(rO, 0.4); await B.pop(rOl);
      await c.wait(G.T.SHORT);
      await B.drawMark(rI, 0.4); await B.pop(rIl);
      await c.wait(G.T.SHORT);
      await popAll(c, [t4, t4l]);
      glowPart(ring);
      await c.wait(G.T.BEAT);
      await slideLeft(f);
      const p = panel('Use <b>π = 3.14</b>');
      await UI.say('usePi314', 'top', { at: [['Use', () => loose(p.showNote())]] });
      const dash = G.S('path', { d: f.circle(0, 0, 10), class: 'div-line' }, f.gLines);
      gsap.set(dash, { opacity: 0 });
      await c.wait(G.T.SHORT);

      /* the big circle: on "big circle" the small circle takes the ring's colour, its edge is
         dashed in, and the big radius lights */
      const r1 = await ask(c, p, 'qBigCircle', [['big circle', () => {
        loose(B.tint(disc, 'blue', 0.5, 0.55));
        G.go(f.outlineEl, { opacity: 0.35, duration: 0.4 });
        gsap.set(dash, { opacity: 1 }); loose(B.draw(dash, 0.7));
        only(marks, [rO, rOl]);
        G.go(rOl, { scale: 1.15, transformOrigin: '0% 50%', duration: 0.3, yoyo: true, repeat: 1 });
      }]], 'The area of the <em class="c-blue">big circle</em> is', { options: ['87.92 cm²', '615.44 cm²', '2461.76 cm²'], answer: '615.44 cm²', hints: ['hCircle'] });
      await sayCalc('w5big', r1, '= <b>3.14 × 14 × 14</b>', '3.14');
      await c.wait(G.T.BEAT);

      /* the small circle */
      const r2 = await ask(c, p, 'qSmallCircle', [['small circle', () => {
        loose(B.focus(f, ['disc'], 0.25)); loose(B.tint(disc, 'purple', 0.5));
        only(marks, [rI, rIl]);
      }]], 'The area of the <em class="c-purple">small circle</em> is', { options: ['62.8 cm²', '314 cm²', '31.4 cm²'], answer: '314 cm²', hints: ['hCircle'] });
      await sayCalc('w5small', r2, '= <b>3.14 × 10 × 10</b>', '3.14');
      await c.wait(G.T.BEAT);

      /* "Take the small circle away, to leave the ring." The learner takes the small circle out
         (pull it clear, or tap it); what is left is the ring. */
      const out = takeOut(disc, 'Take the small circle out', () => { G.go([rI.g, rIl], { opacity: 0, duration: 0.3 }); G.go(dash, { opacity: 0, duration: 0.3 }); });
      await Promise.race([out.p, UI.say('liftDisc', 'top', { at: [
        ['Take', () => { loose(B.unfocus(f)); only([rO, rOl, t4, t4l]); out.ready(); }],
      ] })]);
      await out.done();
      G.go(f.outlineEl, { opacity: 1, duration: 0.3 });
      G.go(ring.fill, { attr: { 'fill-opacity': 0.78 }, duration: 0.5 });
      await G.outlineGlow(f, COL.gold);

      /* the ring */
      const r3 = await ask(c, p, 'qRing', [['ring', () => glowPart(ring)]],
        'The area of the <em class="c-gold">ring</em> is', { options: ['929.44 cm²', '50.24 cm²', '301.44 cm²'], answer: '301.44 cm²', skill: 'combine', hints: ['hSub'] });
      /* "615.44 − 314 = 301.44 cm²" */
      const sum = sumRow(r3, ['615.44', '−', '314'], ['c-blue', 'c-purple']);
      await UI.say('a5done', 'top', { at: [
        ['615.44', () => sum.take(0, r1.box)],
        ['314', () => sum.take(1, r2.box)],
        ['301.44', () => loose(sum.landed().then(() => G.outlineGlow(f, COL.gold)))],
      ] });
      await c.wait(G.T.BEAT);
      await UI.next();
    },
  });

  /* the answer panel, for the final challenge (js/scenes/cut.js) */
  G.AreaKit = { panel, ask, showCalc, sayCalc, sumRow, glowPart, fuse };
})();
