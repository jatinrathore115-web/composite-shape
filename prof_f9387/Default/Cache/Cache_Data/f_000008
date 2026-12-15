/* Core: namespace, stage scaling, element helpers, the scene clock (Flow),
   camera, idle hints and the hand gesture. */
(function () {
  'use strict';
  const G = (window.G = {});
  G.W = 1280; G.H = 720;
  const qs = new URLSearchParams(location.search);
  G.qs = qs;
  G.fast = qs.has('fast');          // test: everything 12x
  G.auto = qs.has('auto');          // test: interactions answer themselves
  /* ?dev=1: developer tools in the header (Back / Next, the screen count, Replay, Pause,
     Settings) and the Shift+N / Shift+B screen jumps. Without it learners see only Swifty and the
     line; ?dev=0 or no flag = off. */
  G.dev = qs.has('dev') && !/^(0|false|off|no)$/i.test(qs.get('dev'));
  document.documentElement.classList.toggle('dev', G.dev);
  /* The text fonts (Outfit, Inter) come from the web with font-display: swap. A line measured
     before they arrive would get the fallback font's width, then jump when they swap in. The
     lesson waits for them before its first line, but never more than 1.5 s (slow or offline:
     it goes on in the fallback font; js/ui.js and js/swifty.js refit the line if they arrive). */
  G.fontsReady = (document.fonts && document.fonts.load)
    ? Promise.race([Promise.all(['600 28px Outfit', '700 22px Inter'].map((f) => document.fonts.load(f).catch(() => null))),
      new Promise((r) => setTimeout(r, 1500))])
    : Promise.resolve();
  G.autoWrong = G.auto && qs.has('wrong') ? (+qs.get('wrong') || 3600) : 0;   // test: ...after one wrong pick at each answer box (?wrong=ms: the right pick that long after)
  G.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  G.timeScale = G.fast ? 12 : (parseFloat(qs.get('speed')) || (G.reduced ? 2 : 1));
  gsap.globalTimeline.timeScale(G.timeScale);
  gsap.defaults({ ease: 'power2.inOut', duration: 0.4 });
  /* Lesson tempo. Every tween and every wait in a scene runs PACE times slower than its written
     time, so the lesson moves calmly; 1 = as written. The voice is not affected, and beats tied
     to a spoken word still start on that word. The start screen and Swifty keep their own pace.
     ?pace=1 in the URL overrides it for testing. */
  G.PACE = parseFloat(qs.get('pace')) || 1.3;
  /* holds between beats (ms, before PACE): between marks of one drawing, between lines, and
     after a finished step, so it can be looked at */
  // pauses (ms, before G.PACE 1.3): BEAT, the usual pause to look at a step (~830 ms), and
  // LOOK, a longer hold on something worth taking in (~1.5 s)
  G.T = { SHORT: 280, BEAT: 640, LOOK: 1150 };

  /* run fn when the page is idle (between frames), or soon if there is no idle time; fn gets
     the idle deadline. For background work that must not hold up an animation. */
  G.idle = (fn, timeout = 1000) => {
    // G.holdIdle(ms) keeps this work back while something must run smoothly (the Play transition)
    const wait = G.idleHeld - performance.now();
    if (wait > 0) return setTimeout(() => G.idle(fn, timeout), wait);
    return window.requestIdleCallback ? requestIdleCallback(fn, { timeout }) : setTimeout(() => fn(null), 40);
  };
  G.idleHeld = 0;
  G.holdIdle = (ms) => { G.idleHeld = Math.max(G.idleHeld, performance.now() + ms); };

  G.$ = (s, r) => (r || document).querySelector(s);

  /* ---------- stage fit (16:9 logical 1280×720) ---------- */
  const stage = G.$('#stage');
  G.stage = stage;
  G.scale = 1;
  function fit() {
    const w = innerWidth, h = innerHeight;
    const s = Math.min(w / 1280, h / 720);
    G.scale = s;
    stage.style.transform = `translate(${(w - 1280 * s) / 2}px, ${(h - 720 * s) / 2}px) scale(${s})`;
    // small screens (phones, small tablets): bigger controls and touch areas, see .compact in CSS
    document.body.classList.toggle('compact', s < 0.7);
  }
  addEventListener('resize', fit);
  fit();

  /* client point -> stage logical coords */
  G.toStage = (cx, cy) => {
    const r = stage.getBoundingClientRect();
    return { x: (cx - r.left) / G.scale, y: (cy - r.top) / G.scale };
  };
  /* client point -> world (board) coords, honours the camera */
  G.toWorld = (cx, cy) => {
    const r = G.$('#board').getBoundingClientRect();
    return { x: (cx - r.left) / r.width * 1280, y: (cy - r.top) / r.height * 720 };
  };
  /* world -> stage coords (for HUD things pointing at world things) */
  G.worldToStage = (x, y) => ({ x: x * G.Cam.s + G.Cam.x, y: y * G.Cam.s + G.Cam.y });
  /* logical rect of an element, in stage coords */
  G.rectOf = (el) => {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: (r.left - s.left) / G.scale, y: (r.top - s.top) / G.scale, w: r.width / G.scale, h: r.height / G.scale };
  };

  /* Maths in an HTML string, written as in a book: "22/7" and "½" become stacked fractions
     (numerator over a bar over the denominator). Text only, never inside a tag: no tag here
     holds a digit followed by "/". */
  const FRAC = (n, d) => `<span class="frac" role="math" aria-label="${n} over ${d}"><span class="fn">${n}</span><span class="fd">${d}</span></span>`;
  G.math = (html) => String(html).replace(/(\d+)\/(\d+)/g, (_, n, d) => FRAC(n, d)).replace(/½/g, FRAC(1, 2));

  /* ---------- element helpers ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  G.S = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  G.H = (tag, attrs, parent, html) => {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (attrs[k] == null) continue;
      if (k === 'class') e.className = attrs[k];
      else if (k === 'style') e.style.cssText = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    if (html != null) e.innerHTML = html;
    if (parent) parent.appendChild(e);
    return e;
  };
  G.fmt = (s) => String(s)
    .replace(/(\d)\s*\/\s*(\d)/g, '$1/$2');

  /* ---------- Flow: the scene clock ----------
     Every wait in a scene goes through Flow so leaving a scene cancels it.
     A stale await throws G.CANCEL, which the scene runner swallows. */
  const CANCEL = (G.CANCEL = { cancelled: true });
  const Flow = (G.Flow = {
    token: 0,
    live: new Set(),
    cleanups: [],
    begin() { this.token++; return this.token; },
    end() {
      this.token++;
      this.live.forEach((a) => a.kill());
      this.live.clear();
      this.cleanups.splice(0).forEach((f) => { try { f(); } catch (e) { console.error(e); } });
    },
    guard(p) {
      const t = this.token;
      return Promise.resolve(p).then((v) => { if (t !== this.token) throw CANCEL; return v; });
    },
    /* a wait on GSAP's clock (not setTimeout), so pausing the lesson (G.Pause) freezes the waits
       with the tweens, and resuming carries on from the same point. The global time scale
       (G.timeScale: test speed, reduced motion) applies to it as to the tweens. */
    wait(ms) {
      return this.guard(new Promise((r) => {
        // ended with the scene: it still settles, so the stale await throws CANCEL as before
        const h = { kill: () => { d.kill(); r(); } };
        const d = gsap.delayedCall((ms * G.PACE) / 1000, () => { this.live.delete(h); r(); });
        this.live.add(h);
      }));
    },
    track(a) { this.live.add(a); return a; },
    play(a) {
      this.track(a);
      return this.guard(new Promise((r) => a.then(() => { this.live.delete(a); r(); })));
    },
    onEnd(fn) { this.cleanups.push(fn); },
    /* fn, made safe to call later: it does nothing once the scene it was made in has ended */
    bind(fn) { const t = this.token; return (...a) => { if (t === this.token) return fn(...a); }; },
  });
  /* tween helpers returning guarded promises; all run at the lesson tempo (G.PACE) */
  const paced = (t) => (G.PACE !== 1 ? t.timeScale(1 / G.PACE) : t);
  G.to = (t, v) => Flow.play(paced(gsap.to(t, v)));
  G.from = (t, v) => Flow.play(paced(gsap.from(t, v)));
  G.fromTo = (t, a, b) => Flow.play(paced(gsap.fromTo(t, a, b)));
  G.tl = (v) => Flow.track(paced(gsap.timeline(v)));
  G.wait = (ms) => Flow.wait(ms);
  /* fire-and-forget tween that is still killed with the scene */
  G.go = (t, v) => Flow.track(paced(gsap.to(t, v)));
  G.goFrom = (t, a, b) => Flow.track(paced(gsap.fromTo(t, a, b)));

  /* ---------- Camera (moves #world) ---------- */
  const world = G.$('#world');
  G.Cam = {
    x: 0, y: 0, s: 1,
    set(x, y, s) { this.x = x; this.y = y; this.s = s; gsap.set(world, { x, y, scale: s, transformOrigin: '0 0' }); },
    to(x, y, s, dur = 0.8, ease = 'power2.inOut') {
      this.x = x; this.y = y; this.s = s;
      if (G.reduced) { this.set(x, y, s); return Promise.resolve(); }
      return G.to(world, { x, y, scale: s, transformOrigin: '0 0', duration: dur, ease });
    },
    /* zoom gently around a world point */
    focus(px, py, s = 1.05, dur = 0.7) { return this.to(px * (1 - s), py * (1 - s), s, dur); },
    reset(dur = 0.7) { return this.to(0, 0, 1, dur); },
  };

  /* ---------- Hand gesture (idle hint) ---------- */
  const handEl = G.$('#hand');
  G.Hand = {
    tl: null,
    hide() {
      if (this.tl) { this.tl.kill(); this.tl = null; }
      gsap.to(handEl, { opacity: 0, duration: 0.15, overwrite: true });
    },
    /* point = fingertip in stage coords (tip sits at ~ (20, 2) of the 56×70 box) */
    _at(x, y) { return { x: x - 20, y: y - 2 }; },
    /* a first, gentle idle hint shows the move once; otherwise it repeats until a tap */
    _repeat() { return G.Idle.level === 1 ? 0 : -1; },
    /* reduced motion: the hint is still given, as a hand that fades in and rests on the spot */
    _still(x, y) {
      this.hide();
      const p = this._at(x, y);
      gsap.set(handEl, { x: p.x, y: p.y, scale: 1, rotation: -8 });
      this.tl = gsap.timeline().to(handEl, { opacity: 1, duration: 0.3, overwrite: true });
    },
    tap(x, y) {
      if (G.reduced) return this._still(x, y);
      this.hide();
      const p = this._at(x, y);
      const tl = gsap.timeline({ repeat: this._repeat(), repeatDelay: 1.2 });
      tl.set(handEl, { x: p.x + 34, y: p.y + 46, opacity: 0, scale: 1, rotation: -8 })
        .to(handEl, { opacity: 1, x: p.x, y: p.y, duration: 0.55, ease: 'power3.out' })
        .to(handEl, { scale: 0.88, duration: 0.14, ease: 'power2.in', transformOrigin: '20px 2px' })
        .to(handEl, { scale: 1, duration: 0.18, ease: 'power2.out' })
        .to(handEl, { scale: 0.88, duration: 0.14, ease: 'power2.in' }, '+=0.15')
        .to(handEl, { scale: 1, duration: 0.18, ease: 'power2.out' })
        .to(handEl, { opacity: 0, duration: 0.3 }, '+=0.35');
      this.tl = tl;
    },
    drag(x1, y1, x2, y2) {
      if (G.reduced) return this._still(x1, y1);
      this.hide();
      const a = this._at(x1, y1), b = this._at(x2, y2);
      const tl = gsap.timeline({ repeat: this._repeat(), repeatDelay: 0.9 });
      tl.set(handEl, { x: a.x + 24, y: a.y + 34, opacity: 0, scale: 1, rotation: -8 })
        .to(handEl, { opacity: 1, x: a.x, y: a.y, duration: 0.45, ease: 'power3.out' })
        .to(handEl, { scale: 0.88, duration: 0.15, transformOrigin: '20px 2px' })
        .to(handEl, { x: b.x, y: b.y, duration: 1.1, ease: 'power2.inOut' })
        .to(handEl, { scale: 1, duration: 0.15 })
        .to(handEl, { opacity: 0, duration: 0.3 }, '+=0.2');
      this.tl = tl;
    },
  };

  /* ---------- Idle: a hint that grows only while it is needed ----------
     After ~5 s with nothing done the hint shows once, gently (level 1: the hand shows the move
     a single time). If the student still does nothing it comes back stronger (level 2: the hand
     keeps showing it). Any tap or key stops it at once and starts the wait again from level 0. */
  const ESCALATE = 6500;                  // ms from the gentle hint to the stronger one
  G.Idle = {
    timer: null, fn: null, el: null, level: 0,
    arm(fn, delay = 5000) {
      this.disarm();
      this.fn = fn;
      if (G.auto || G.fast) return;
      this._wait(delay);
    },
    _wait(ms) {
      clearTimeout(this.timer);
      const f = this.fn;
      this.timer = setTimeout(() => {
        if (this.fn !== f || !f) return;
        this.level = Math.min(2, this.level + 1);
        f(this.level);
        if (this.level < 2) this._wait(ESCALATE);
      }, ms);
    },
    poke() {
      G.Hand.hide();
      this.level = 0;
      if (this.fn) this._wait(8000);
    },
    disarm() { clearTimeout(this.timer); this.timer = null; this.fn = null; this.level = 0; G.Hand.hide(); },
  };
  document.addEventListener('pointerdown', () => G.Idle.poke(), true);
  document.addEventListener('keydown', () => G.Idle.poke(), true);

  /* ---------- small helpers ---------- */
  /* a gentle "not this one" shake: small and quickly settling (none with reduced motion, where
     the colour change says it) */
  G.shake = (el, amp = 6) => {
    if (G.reduced) return null;
    amp = Math.min(amp, 6);
    return G.go(el, { keyframes: { x: [0, -amp, amp * 0.8, -amp * 0.5, amp * 0.25, 0] }, duration: 0.4, ease: 'none' });
  };
  /* ---------- Take a shape out (drag it away) ----------
     The learner takes the removed shape out themselves: it follows the finger and, once pulled
     clear (dist world px), lets go and flies off. Let go too soon and it springs back home.
     A tap, Enter or Space takes it out too (for a keyboard, a switch or an unsteady hand).
     The idle hand shows the pull. Resolves once it is gone.
     o: { stroke (rim lit while held), label (aria), dist, dx, dy (fly-off direction), onShort (let
     go too soon), onLift (taken: as it starts to fly off), hintNow (the hand shows it soon) } */
  G.dragOut = (g, o = {}) => {
    const dist = o.dist || 110, dir = { x: o.dx ?? 0.55, y: o.dy ?? -1 };
    const n = Math.hypot(dir.x, dir.y); dir.x /= n; dir.y /= n;
    const rim = (v) => { if (o.stroke) gsap.to(o.stroke, { opacity: v ? 1 : 0, duration: 0.2, overwrite: 'auto' }); };
    const hint = () => {
      const r = G.rectOf(g), x = r.x + r.w / 2, y = r.y + r.h / 2;
      G.Hand.drag(x, y, x + dir.x * 170, y + dir.y * 170);
    };
    g.classList.add('drag-target', 'take-out');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', o.label || 'Take this shape out');
    let done = false, finish;
    const away = async () => {
      const x0 = gsap.getProperty(g, 'x'), y0 = gsap.getProperty(g, 'y');
      G.Audio.sfx('lift');
      await G.to(g, { x: x0 + dir.x * 190, y: y0 + dir.y * 190, scale: 0.6, opacity: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'power2.in' });
    };
    const p = new Promise((resolve) => {
      let s0 = null, b0, moved = 0, armed = false;
      const off = () => {
        g.removeEventListener('pointerdown', down);
        g.removeEventListener('keydown', key);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        g.classList.remove('drag-target', 'take-out');
        g.removeAttribute('tabindex');
        g.removeAttribute('role');
      };
      finish = () => {
        if (done) return;
        done = true;
        off();
        G.Idle.disarm();
        if (o.onLift) o.onLift();
        resolve(away());
      };
      const down = (e) => {
        if (done || (G.Pause && G.Pause.on)) return;
        e.preventDefault();
        G.Audio.init();
        s0 = G.toWorld(e.clientX, e.clientY);
        b0 = { x: gsap.getProperty(g, 'x'), y: gsap.getProperty(g, 'y') };
        moved = 0; armed = false;
        gsap.killTweensOf(g, 'x,y');
        rim(true);
        G.Audio.sfx('pick');
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      };
      const move = (e) => {
        if (!s0) return;
        const q = G.toWorld(e.clientX, e.clientY), dx = q.x - s0.x, dy = q.y - s0.y;
        moved = Math.hypot(dx, dy);
        gsap.set(g, { x: b0.x + dx, y: b0.y + dy });
        if (!armed && moved >= dist) { armed = true; G.Audio.sfx('pop'); }
      };
      const up = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (!s0) return;
        s0 = null;
        if (moved >= dist || moved < 6) { finish(); return; }   // pulled clear, or a tap
        rim(false);
        gsap.to(g, { x: b0.x, y: b0.y, duration: 0.45, ease: 'back.out(2)' });
        if (o.onShort) o.onShort();
      };
      const key = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); finish(); } };
      g.addEventListener('pointerdown', down);
      g.addEventListener('keydown', key);
      Flow.onEnd(off);
      G.Idle.arm(hint, o.hintNow ? 1200 : 5000);
      if (G.auto) setTimeout(() => finish(), 1200);
    });
    const r = Flow.guard(p);
    r.show = hint;
    return r;
  };
  G.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  G.seeded = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
})();
