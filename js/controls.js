/* Lesson controls and progress (top bar):
     - Replay: start this screen again from its beginning (nothing is counted twice).
     - Pause: the voice, every teaching animation, every timed step and Swifty stop where they
       are; Resume carries on from the same point. The lesson also pauses when the tab is hidden.
     - Settings: Voice, Sound effects and Music, each on its own, and Reduced motion; kept for
       the next visit (localStorage).
     - Portal energy: the mission's progress, one segment per skill. It fills only for answers
       given (never for screens just viewed), each answer counted once, and it keeps apart
       answers found on the learner's own and those found after a hint.
   Uses GSAP's global timeline as the lesson clock (see Flow.wait in js/core.js). */
(function () {
  'use strict';
  const { H, UI } = G;
  const $ = G.$;
  const A = G.Audio, VO = G.VO;
  const startEl = $('#start');
  const inLesson = () => !!G.current && startEl.style.display === 'none';

  /* ================= Portal energy (progress by skill) ================= */
  const SKILLS = [
    { id: 'parts', name: 'Identify the parts', total: 3 },
    { id: 'lengths', name: 'Find the missing lengths', total: 10 },
    { id: 'areas', name: 'Work out the areas of the parts', total: 12 },
    { id: 'combine', name: 'Add or subtract the areas', total: 6 },
    { id: 'explain', name: 'Explain the method', total: 1 },
  ];
  // the skill an answer box practises, by screen (a box can say its own: o.skill)
  const SCENE_SKILL = { len1: 'lengths', len2: 'lengths', len3: 'lengths', len4: 'lengths', len5: 'lengths',
    area1: 'areas', area2: 'areas', area3: 'combine', area4: 'areas', area5: 'areas', twoWays: 'areas', final: 'combine' };
  const done = new Map();     // answer key -> { skill, supported }
  const viewed = new Set();   // screens opened (shown on the last screen, never counted as skill)

  const meter = H('div', { id: 'energy', role: 'group', 'aria-label': 'Portal energy: solve challenges to restore the Shape Portal' }, $('#topbar'));
  H('span', { class: 'en-lbl', 'aria-hidden': 'true' }, meter, 'Portal energy');
  const segs = H('div', { class: 'en-segs' }, meter);
  const segEl = {};
  SKILLS.forEach((s) => {
    const el = H('span', { class: 'en-seg', tabindex: '0', 'data-skill': s.id }, segs, '<i></i>');
    segEl[s.id] = el;
  });
  const countOf = (id) => [...done.values()].filter((d) => d.skill === id).length;
  function paint() {
    SKILLS.forEach((s) => {
      const n = Math.min(countOf(s.id), s.total), el = segEl[s.id];
      el.firstChild.style.width = (100 * n) / s.total + '%';
      el.classList.toggle('full', n >= s.total);
      const label = `${s.name}: ${n} of ${s.total}`;
      el.title = label;
      el.setAttribute('aria-label', label);
    });
  }
  /* the segment that grew: a short glow and a few sparks from it (no long show) */
  function celebrate(id) {
    const el = segEl[id];
    if (!el) return;
    A.sfx('activate');
    gsap.fromTo(el, { boxShadow: '0 0 0 0 rgba(70,220,255,0)' }, { boxShadow: '0 0 16px 3px rgba(70,220,255,.85)', duration: 0.25, yoyo: true, repeat: 1 });
    if (G.reduced) return;
    const r = G.rectOf(el);
    for (let i = 0; i < 6; i++) {
      const p = H('i', { class: 'en-spark', style: `left:${r.x + r.w / 2}px;top:${r.y + r.h / 2}px` }, $('#hud'));
      const a = (i / 6) * Math.PI * 2 + Math.random() * 0.5, d = 18 + Math.random() * 14;
      gsap.fromTo(p, { x: 0, y: 0, opacity: 1, scale: 1, rotation: 45 },
        { x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 0, scale: 0.4, duration: 0.6, ease: 'power2.out', onComplete: () => p.remove() });
    }
  }
  /* The energy an answer earns flies to its segment: a small glowing orb with a short trail
     leaves the answer and arcs up to the meter, and the segment fills as it lands. It starts
     once the answer is marked right and lands within a second, never in the way of the lesson
     (no input is blocked, nothing waits for it). Reduced motion: the segment just fills. */
  function earn(fromEl, id, land) {
    const seg = segEl[id];
    if (G.reduced || !fromEl || !seg || !fromEl.isConnected) { land(); return; }
    const a = G.rectOf(fromEl), b = G.rectOf(seg);
    if (!a.w && !a.h) { land(); return; }
    const p0 = { x: a.x + a.w / 2, y: a.y + a.h / 2 }, p2 = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
    const dist = Math.hypot(p2.x - p0.x, p2.y - p0.y);
    const c = { x: (p0.x + p2.x) / 2 + (p2.x < p0.x ? 1 : -1) * 0.18 * dist, y: Math.min(p0.y, p2.y) - 0.22 * dist };
    const at = (t) => { const u = 1 - t; return { x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y }; };
    const hud = $('#hud');
    const orbs = [0, 1, 2].map((i) => H('i', { class: 'en-orb' + (i ? ' trail' : ''), style: `left:0;top:0;${i ? `opacity:${0.55 - i * 0.18};transform:scale(${1 - i * 0.25})` : ''}` }, hud));
    A.sfx('fly');
    const k = { p: 0 };
    let landed = false;
    const done = () => { if (landed) return; landed = true; orbs.forEach((o) => o.remove()); land(); };
    gsap.to(k, { p: 1, duration: Math.min(0.95, 0.45 + dist / 1400), ease: 'power1.in',
      onUpdate: () => orbs.forEach((o, i) => { const q = at(Math.max(0, k.p - i * 0.06)); gsap.set(o, { x: q.x, y: q.y, xPercent: -50, yPercent: -50 }); }),
      onComplete: done, onInterrupt: done });
    setTimeout(done, 2500);   // whatever happens to the flight, the segment fills
  }
  G.Progress = {
    SKILLS,
    view(id) { viewed.add(id); },
    /* an answer was given right: key (unique in the lesson), skill, supported (it took a hint).
       Counted once: a replayed screen, or Back then Next, does not count it again. */
    record(key, skill, supported, fromEl) {
      if (done.has(key) || !SKILLS.some((s) => s.id === skill)) return false;
      done.set(key, { skill, supported: !!supported });
      earn(fromEl, skill, () => { paint(); celebrate(skill); });
      return true;
    },
    /* an answer box (choiceLogic): attempts = wrong tries before the right one */
    answer(o, attempts, fromEl) {
      const skill = o.skill || SCENE_SKILL[G.current];
      if (skill) this.record(`${G.current}|${o.id || o.answer}`, skill, attempts > 0, fromEl);
    },
    summary() {
      const all = [...done.values()];
      return { own: all.filter((d) => !d.supported).length, helped: all.filter((d) => d.supported).length,
        total: SKILLS.reduce((n, s) => n + s.total, 0), viewed: viewed.size };
    },
  };
  paint();

  /* ================= Pause / Resume / Replay ================= */
  const bar = H('div', { id: 'ctrls', role: 'toolbar', 'aria-label': 'Lesson controls' }, $('#topbar'));
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const btnReplay = H('button', { class: 'ctl', id: 'ctlReplay', 'aria-label': 'Replay this screen from the start', title: 'Replay this screen' }, bar,
    icon('M12 5V2L7 6l5 4V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z'));
  const btnPause = H('button', { class: 'ctl', id: 'ctlPause', 'aria-label': 'Pause', title: 'Pause (P)' }, bar, icon('M7 5h3.5v14H7zM13.5 5H17v14h-3.5z'));
  const btnSet = H('button', { class: 'ctl', id: 'ctlSet', 'aria-label': 'Sound and motion settings', title: 'Settings', 'aria-haspopup': 'true', 'aria-expanded': 'false' }, bar,
    icon('M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm8.6 4.9-1.9-.3a7 7 0 0 1-.6 1.5l1.1 1.6-1.6 1.6-1.6-1.1a7 7 0 0 1-1.5.6l-.3 1.9h-2.3l-.3-1.9a7 7 0 0 1-1.5-.6l-1.6 1.1-1.6-1.6 1.1-1.6a7 7 0 0 1-.6-1.5l-1.9-.3v-2.3l1.9-.3a7 7 0 0 1 .6-1.5L5.1 7l1.6-1.6 1.6 1.1a7 7 0 0 1 1.5-.6l.3-1.9h2.3l.3 1.9a7 7 0 0 1 1.5.6l1.6-1.1L19.4 7l-1.1 1.6a7 7 0 0 1 .6 1.5l1.9.3z'));

  const veil = H('div', { id: 'pauseVeil', class: 'hidden', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Lesson paused' }, $('#stage'),
    '<div class="pv-card"><div class="pv-h">Paused</div><p class="pv-p">Take your time. The lesson waits right here.</p>'
    + '<button class="pv-go">Resume</button><button class="pv-replay">Replay this screen</button></div>');
  const pvGo = veil.querySelector('.pv-go'), pvReplay = veil.querySelector('.pv-replay');

  const P = (G.Pause = {
    on: false,
    pause() {
      if (this.on || !inLesson()) return;
      this.on = true;
      gsap.globalTimeline.pause();
      VO.pause();
      clearTimeout(G.Idle.timer);
      G.Hand.hide();
      G.Life.hold = true;
      A.duck(true);
      btnPause.setAttribute('aria-label', 'Resume');
      btnPause.classList.add('on');
      veil.classList.remove('hidden');
      pvGo.focus({ preventScroll: true });
    },
    /* back to the lesson; replaying: the screen is about to restart, so the voice is not resumed */
    resume(replaying) {
      if (!this.on) return;
      this.on = false;
      veil.classList.add('hidden');
      btnPause.setAttribute('aria-label', 'Pause');
      btnPause.classList.remove('on');
      G.Life.hold = false;
      A.duck(false);
      if (replaying) VO.paused = false; else VO.resume();
      gsap.globalTimeline.resume();
      if (!replaying) { G.Idle.poke(); btnPause.focus({ preventScroll: true }); }
    },
    toggle() { if (this.on) this.resume(); else this.pause(); },
  });
  function replay() {
    if (!inLesson()) return;
    P.resume(true);
    if (G.navTo) G.navTo(0);
  }
  btnPause.addEventListener('click', () => P.toggle());
  pvGo.addEventListener('click', () => P.resume());
  btnReplay.addEventListener('click', replay);
  pvReplay.addEventListener('click', replay);
  addEventListener('keydown', (e) => {
    if (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'p' || e.key === 'P') { if (!e.shiftKey && inLesson()) { e.preventDefault(); P.toggle(); } }
    else if (P.on && e.key === 'Escape') { e.preventDefault(); P.resume(); }
  });
  // a hidden tab pauses the lesson (it waits for Resume when the learner comes back)
  document.addEventListener('visibilitychange', () => { if (document.hidden && !G.auto) P.pause(); });

  /* ================= Settings ================= */
  const KEY = 'shapeFusion.settings';
  let prefs = { voice: true, sfx: true, music: true, motion: !G.reduced };
  try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* private mode */ }
  const pop = H('div', { id: 'setPop', class: 'hidden', role: 'dialog', 'aria-label': 'Settings' }, $('#topbar'));
  const ROWS = [
    ['voice', 'Voice', 'Swifty reads every line aloud'],
    ['sfx', 'Sound effects', 'Taps, pops and chimes'],
    ['music', 'Music', 'Background music'],
    ['motion', 'Motion', 'Off: simple steps, no decorative movement'],
  ];
  ROWS.forEach(([k, name, sub]) => {
    const row = H('label', { class: 'set-row' }, pop, `<span class="set-t"><b>${name}</b><small>${sub}</small></span>`);
    const cb = H('input', { type: 'checkbox', role: 'switch', 'data-k': k }, row);
    H('span', { class: 'set-sw', 'aria-hidden': 'true' }, row);
    cb.checked = !!prefs[k];
    cb.addEventListener('change', () => { prefs[k] = cb.checked; apply(k); save(); });
  });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch (e) { /* */ } };
  const baseScale = G.timeScale;   // the test speed, if any (?fast, ?speed)
  function apply(k) {
    if (!k || k === 'voice') A.setVoice(prefs.voice);
    if (!k || k === 'sfx') A.setSfx(prefs.sfx);
    if (!k || k === 'music') A.setMusic(prefs.music);
    if (!k || k === 'motion') {
      G.reduced = !prefs.motion;
      document.body.classList.toggle('rm', G.reduced);
      // reduced motion plays the same steps, quicker and without decorative movement
      if (!G.fast && !G.qs.get('speed')) { G.timeScale = G.reduced ? 2 : 1; gsap.globalTimeline.timeScale(G.timeScale); }
      else G.timeScale = baseScale;
    }
  }
  apply();
  const openPop = (on) => {
    pop.classList.toggle('hidden', !on);
    btnSet.setAttribute('aria-expanded', on ? 'true' : 'false');
    if (on) pop.querySelector('input').focus({ preventScroll: true });
  };
  btnSet.addEventListener('click', () => openPop(pop.classList.contains('hidden')));
  document.addEventListener('pointerdown', (e) => { if (!pop.classList.contains('hidden') && !pop.contains(e.target) && !btnSet.contains(e.target)) openPop(false); }, true);
  pop.addEventListener('keydown', (e) => { if (e.key === 'Escape') { openPop(false); btnSet.focus(); } });
})();
