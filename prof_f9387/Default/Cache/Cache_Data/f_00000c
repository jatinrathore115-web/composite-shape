/* UI kit: instruction + narration (each word shown as it is said), feedback, equation chip,
   definition strip, Continue, progress, dropdown answer boxes (the choices drop down under the
   box), big options, drag-and-drop matching. Every wait returns a Flow-guarded promise. */
(function () {
  'use strict';
  const { H, VO } = G;
  const A = G.Audio;
  const $ = G.$;
  const instr = $('#instr'), pill = $('#instr .say'), instrLine = $('#instr .line'), instrSub = $('#instr .sub'), narr = $('#narr');
  const eqEl = $('#eq'), strip = $('#strip'), btnNext = $('#btnNext'), tray = $('#tray');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const words = (t) => esc(t).split(/(\s+)/).map((w) => (w.trim() ? `<span class="w">${G.math(w)}</span>` : w)).join('');

  const UI = (G.UI = {});
  UI.layer = $('#layer');
  UI.anchors = $('#anchors');

  /* ---------- text ----------
     The heading is a pill beside Swifty (js/swifty.js). Every line Swifty says shows in it, one at
     a time, each replacing the one before: 'top' lines, and 'none' lines too once Swifty is about.
     A line goes in whole, in its final layout (size, wrapping), and its block fades in once; every
     word is equally readable from then on and stays put until the lesson changes the line. Words
     are never hidden, dimmed or moved one by one, and the voice does not reveal them.

     One owner per text block: UI.textFade sets the block's opacity with a CSS transition on the
     block alone (never on its words, never also by GSAP). It runs in real time, so a paused
     lesson never leaves a line half-faded. Which line may show is decided by tokens (lineTok
     here, the bubble's own in js/swifty.js): a line whose token is no longer the latest never
     touches the block. */
  const settle = (t) => new Promise((r) => { t.eventCallback('onComplete', r); t.eventCallback('onInterrupt', r); });
  const TXT_IN = 200, TXT_OUT = 90;          // ms: a line fades in, the old one out
  UI.TXT_IN = TXT_IN / 1000;
  /* the block's opacity to 1 (on) or 0, over ms (reduced motion: at most 100 ms), after delay ms;
     resolves when it is done */
  UI.textFade = (el, on, ms, delay = 0) => {
    let d = ms != null ? ms : (on ? TXT_IN : TXT_OUT);
    if (G.reduced) d = Math.min(d, 100);
    el.style.transition = d || delay ? `opacity ${d}ms ${on ? 'ease-out' : 'ease-in'} ${delay}ms` : 'none';
    el.style.opacity = on ? '1' : '0';
    return new Promise((r) => setTimeout(r, d + delay));
  };
  /* the block's opacity at once, with no transition (committed before the next change) */
  UI.textSet = (el, on) => { el.style.transition = 'none'; el.style.opacity = on ? '1' : '0'; void el.offsetWidth; };
  const LEAD = 0.06;
  /* kept for older calls: words are no longer lit one by one, so there are no word cues */
  UI.wordCues = () => [];
  /* Scene cues: at = [[phrase, fn], ...] in the order they are said. Each fn runs as its phrase
     is said (a repeated word is looked for after the one before it), and never once its scene
     has ended. */
  UI.cues = (key, at) => {
    let from = 0;
    return (at || []).map(([phrase, fn]) => {
      const hit = VO.find(key, phrase, from);
      if (!hit) { if (G.errors) G.errors.push(`cue "${phrase}" is not said in ${key}`); return { t: 1e6, fn: G.Flow.bind(fn) }; }
      from = hit.i;
      return { t: Math.max(0, hit.t - LEAD), fn: G.Flow.bind(fn) };
    });
  };

  let lineTok = 0;
  /* put the words in the pill, waiting, at the width the line needs */
  /* px: wider than this, the pill would run under the lesson controls. On small screens (body.compact)
     Back / Next and the controls are drawn 1.25x, so a long line starts further right (x 456) and the
     controls start further left (x 1063): the line wraps sooner. */
  const lineMax = () => (document.body.classList.contains('compact') ? 540 : 640);
  function fill(text) {
    instrLine.innerHTML = words(text);
    instrLine.classList.toggle('long', text.length > 50);
    measure();
  }
  /* the line's wrapping and width for the words in it now (again if a font arrives late) */
  function measure() {
    gsap.set(pill, { width: 'auto' });
    instrLine.classList.remove('wrap');
    instrLine.style.width = '';
    if (instrLine.scrollWidth > lineMax()) {
      instrLine.classList.add('wrap');
      // the pill hugs its longest row (no empty band down the right)
      let r = 0;
      instrLine.querySelectorAll('.w').forEach((w) => { r = Math.max(r, w.offsetLeft + w.offsetWidth); });
      if (r) instrLine.style.width = Math.ceil(r - instrLine.offsetLeft + 1) + 'px';
    }
  }
  /* The pill changes to `text`: the old line fades out, the pill grows or shrinks to the new line
     and the new line fades in, whole. Resolves true when it is in, false if a newer line came first.
     Empty text: the pill fades away but keeps its width, so Swifty stays where it is.
     quick: the old words go faster and it resolves as soon as the new words are in (the pill
     still eases to its new width), so a reply to the child starts at once. */
  let pillText = null;
  // a font that arrives after a line was measured: the line is measured again, in place
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { if (pillText && !instr.classList.contains('empty')) measure(); });                       // the line in the pill now (null: none)
  async function swapLine(text, mine, instant, quick) {
    const shown = !instr.classList.contains('empty');
    if (!text) {
      pillText = null;
      instr.classList.add('empty');
      gsap.killTweensOf(pill);
      if (shown) gsap.set(pill, { width: pill.offsetWidth });
      if (instant || !shown) { gsap.set(pill, { autoAlpha: 0 }); instrLine.innerHTML = ''; return true; }
      await settle(gsap.to(pill, { autoAlpha: 0, duration: 0.3, ease: 'power1.in' }));
      if (mine === lineTok) instrLine.innerHTML = '';
      return mine === lineTok;
    }
    // the same line is up already: it stays as it is (no second fade-in)
    if (shown && text === pillText && !instant) { UI.textFade(instrLine, true, 0); return mine === lineTok; }
    if (shown && pillText && !instant) {
      await UI.textFade(instrLine, false);
      if (mine !== lineTok) return false;
    }
    gsap.killTweensOf(pill);
    const w0 = pill.offsetWidth;
    UI.textSet(instrLine, false);            // hidden while it is filled and measured
    fill(text);
    pillText = text;
    const w1 = pill.offsetWidth;
    instr.classList.remove('empty');
    if (instant) { gsap.set(pill, { autoAlpha: 1, width: 'auto' }); UI.textSet(instrLine, true); return true; }
    /* the pill comes in, or takes the new line's width; then the line fades in, once. The
       lesson waits for this on its own clock (the timeline), so a paused lesson does not go on,
       but the fade itself never stops half way. */
    const t = gsap.timeline();
    let at = 0;
    if (!shown) {
      gsap.set(pill, { width: 'auto' });
      UI.textSet(instrLine, true);           // one fade only: the pill's, with the words in it
      t.fromTo(pill, { autoAlpha: 0 }, { autoAlpha: 1, duration: UI.TXT_IN, ease: 'power1.out' }, 0);
    } else {
      if (Math.abs(w1 - w0) > 2 && !G.reduced) {
        t.fromTo(pill, { width: w0 }, { width: w1, duration: 0.3, ease: 'power2.inOut', onComplete: () => gsap.set(pill, { width: 'auto' }) }, 0);
        at = 0.22;                            // the words come in as the pill reaches its width
      }
      // real time (the lesson may run faster in tests): the words wait only for the pill's width
      UI.textFade(instrLine, true, TXT_IN, Math.round((at * 1000) / (G.timeScale || 1)));
      t.to({}, { duration: UI.TXT_IN }, at);
    }
    if (!quick) await settle(t);
    return mine === lineTok;
  }
  /* the voiced line the pill shows (or showed last): heard is false until it has been said to
     the end, so a line a reply cut short can be said again when the pill goes back to it */
  let pillLine = null;
  /* Swifty says a line from the heading: Swifty drops in first if not there yet (the pill takes
     the line's width before, so Swifty lands in place), then the voice and the words go together. */
  async function sayInPill(key, text, o, cues) {
    fbEnd();
    const mine = ++lineTok;
    UI._instr = text;
    const sw = G.Swifty;
    const flush = () => cues.forEach((c) => c.fn());   // a newer line came first: show what this one would have
    if (sw && sw.ready && sw.spot !== 'head') {
      if (instr.classList.contains('empty')) fill(text);
      await G.Flow.guard(sw.toHead());
      if (mine !== lineTok) return flush();
    }
    if (!(await G.Flow.guard(swapLine(text, mine)))) return flush();
    const line = (pillLine = { key, text, heard: false });
    if (await G.Flow.guard(VO.play(key, { remember: true, cues }))) line.heard = true;
    return mine === lineTok;                               // still this line's pill
  }
  /* 'none' lines show in the pill as well, unless Swifty is on the grass or at a stage spot */
  const pillSays = () => { const sw = G.Swifty; return !!(sw && sw.ready && (sw.spot === 'head' || sw.spot === 'off')); };

  /* an unvoiced heading (o.instant: no animation) */
  UI.instr = (text, sub, o = {}) => {
    text = text || '';
    fbEnd();
    if (text !== UI._instr || o.instant) {
      UI._instr = text;
      const mine = ++lineTok;
      swapLine(text, mine, o.instant);
    }
    if (sub) UI.sub(sub);
  };
  /* There is no second line under the pill: everything is in Swifty's dialog, one line at a
     time, said aloud (UI.say). Kept only so an old call still works: empty does nothing, and
     text becomes the pill's line (unvoiced; give it a voice line and use UI.say instead). */
  UI.sub = (html) => {
    instrSub.innerHTML = '';
    const t = String(html || '').replace(/<[^>]*>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&').trim();
    if (t) UI.instr(t);
  };
  UI.narr = (text) => {
    gsap.killTweensOf(narr);
    if (!text) { const h = narr.innerHTML; UI.textFade(narr, false, 300).then(() => { if (narr.innerHTML === h) { narr.innerHTML = ''; narr.classList.remove('on'); } }); return; }
    UI.textSet(narr, false);
    narr.innerHTML = words(text);
    narr.classList.add('on');
    UI.textFade(narr, true);
  };
  /* Say a voiced line and show it. where: top (Swifty's pill; 'sub' means the same now) | center
     | eq | strip | none (in the pill when Swifty is about, else not shown) | voice (never shown).
     o.at: [[phrase, fn], ...] beats to start as each phrase is said (see UI.cues). Resolves when
     the line has been said and every beat in it has started.
     o.then: a line Swifty says next in the pill (a how-to after a task, say), once this one has
     been said, unless the pill has moved on by then (a reply to the child, the lesson's next
     line, the scene ending) or o.thenIf() returns false. UI.say does not wait for it. */
  UI.say = (key, where = 'top', o = {}) => {
    const t = VO.text(key);
    const cues = UI.cues(key, o.at);
    if (where === 'top' || where === 'sub' || (where === 'none' && pillSays())) {
      const p = G.Flow.guard(sayInPill(key, t, o, cues));
      if (o.then) {
        p.then((still) => { if (still && (!o.thenIf || o.thenIf())) return UI.say(o.then, 'top'); }).catch(() => {});
      }
      return p;
    }
    if (where === 'center') UI.narr(t);
    else if (where === 'eq') UI.eq(o.html || esc(t));
    else if (where === 'strip') UI.strip(o.html || esc(t));
    return G.Flow.guard(VO.play(key, { remember: where === 'center' || where === 'strip', cues }));
  };
  /* A moment between sections: the panel moves away and Swifty says the lines on the grass
     (js/swifty.js). lines: keys, or [key, mood] pairs. If Swifty's sheets did not load, the
     lines show in the centre instead. */
  UI.interlude = async (lines, o = {}) => {
    const sw = G.Swifty;
    if (sw && !sw.ready) await Promise.race([sw.preload(), G.wait(1500)]);
    if (sw && sw.ready) return sw.interlude(lines, o);
    UI.instr('');
    for (let i = 0; i < lines.length; i++) {
      if (i) await G.wait(600);
      await UI.say(Array.isArray(lines[i]) ? lines[i][0] : lines[i], 'center');
    }
    await G.wait(1000);
    UI.narr('');
    await G.wait(400);
  };

  UI.eq = (html) => {
    gsap.killTweensOf(eqEl);
    eqEl.innerHTML = html;
    return G.fromTo(eqEl, { opacity: 0 }, { opacity: 1, duration: UI.TXT_IN, ease: 'power1.out' });   // text: one plain fade
  };
  UI.eqHide = () => { gsap.killTweensOf(eqEl); gsap.to(eqEl, { opacity: 0, duration: 0.25 }); };
  UI.strip = (html) => {
    strip.innerHTML = html;
    return G.fromTo(strip, { opacity: 0 }, { opacity: 1, duration: UI.TXT_IN, ease: 'power1.out' });   // text: one plain fade
  };
  UI.stripHide = () => gsap.to(strip, { opacity: 0, duration: 0.25 });

  /* ---------- progress ---------- */
  // the progress bar was taken out of the lesson; this does nothing unless a page still has one
  UI.progress = (f) => {
    const bar = $('.progress');
    if (!bar) return;
    const p = Math.round(Math.max(0, Math.min(1, f)) * 100);
    bar.querySelector('i').style.width = p + '%';
    bar.setAttribute('aria-valuenow', p);
  };

  /* ---------- Continue ---------- */
  /* The round button's icon for each label: what the tap does. The label is its name and tooltip.
     Every icon is white with a dark outline (css: .btn-next .ol / .fg). The arrow is a solid
     block shape (filled); the tick and the replay arrow are thick strokes. */
  const NEXT_ICON = {
    Continue: ['go', 'M3.9 8.7h7.4V5.3c0-.7.8-1 1.3-.6l7.8 6.5c.45.4.45 1.05 0 1.45l-7.8 6.5c-.5.4-1.3.1-1.3-.6v-3.4H3.9c-.7 0-1.2-.5-1.2-1.2V9.9c0-.7.5-1.2 1.2-1.2z'],
    Finish: ['done', 'M5.5 12.5l4.5 4.5 8.5-9.5'],
    'Play again': ['again', 'M18.5 13.5a6.8 6.8 0 1 1-1.9-6.2M17.4 3.6v4.2h-4.2'],
  };
  const nextIcon = btnNext.querySelector('svg'), nextPaths = nextIcon.querySelectorAll('path.ol, path.fg');
  UI.next = (label = 'Continue') => {
    const [kind, d] = NEXT_ICON[label] || NEXT_ICON.Continue;
    nextIcon.setAttribute('class', kind);
    nextPaths.forEach((p) => p.setAttribute('d', d));
    btnNext.setAttribute('aria-label', label);
    btnNext.title = label;
    gsap.killTweensOf(btnNext);
    gsap.set(btnNext, { visibility: 'visible' });
    if (G.reduced) gsap.fromTo(btnNext, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    else gsap.fromTo(btnNext, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)' });
    btnNext.classList.add('show');
    G.Idle.arm(() => { const r = G.rectOf(btnNext); G.Hand.tap(r.x + r.w / 2, r.y + r.h / 2); }, 7000);
    const p = new Promise((res) => {
      const go = () => {
        btnNext.removeEventListener('click', go);
        A.init();
        G.Idle.disarm();
        UI.hideNext();
        res();
      };
      btnNext.addEventListener('click', go);
      G.Flow.onEnd(() => btnNext.removeEventListener('click', go));
      if (G.auto) setTimeout(go, 250);
    });
    return G.Flow.guard(p);
  };
  UI.hideNext = () => {
    btnNext.classList.remove('show');
    gsap.to(btnNext, { opacity: 0, duration: 0.2, onComplete: () => gsap.set(btnNext, { visibility: 'hidden' }) });
  };

  /* ---------- feedback ----------
     A wrong answer is said by Swifty from the heading pill, like every other line Swifty says:
     the pill's rim turns coral, "Not quite." comes in coral and the rest in white, each word as
     it is said. Once it has been said and has stood a moment, the pill goes back to the line it
     showed before; a right answer sends it back at once. The same message again while it still
     shows only nudges the pill (no nagging voice). */
  const FB_HOLD = 1800;                    // ms the message stays once it has been said
  const fb = { on: false, id: 0, tok: 0, text: '', back: '', said: false, voice: false, t: 0 };
  const NOT_QUITE = /^Not quite\.\s*/;
  const nWords = (t) => String(t).split(/\s+/).filter(Boolean).length;
  const react = (mood) => { if (G.Swifty) G.Swifty.react(mood); };
  /* another line takes the pill (or the scene ends): the message is over */
  function fbEnd() {
    clearTimeout(fb.t);
    if (!fb.on) return;
    fb.on = false; fb.id++; fb.voice = false;
    instr.classList.remove('fb');
  }
  /* The pill goes back to the line it showed before (after ms), unless another line took it.
     again: after a wrong answer's message, a line the message cut off before it was said to the
     end is said again in full (its words light as they are said), so the child hears what to do;
     a line already heard comes back quietly. */
  function fbBack(ms, again = false) {
    clearTimeout(fb.t);
    const go = () => {
      if (!fb.on) return;
      const mine = fb.tok;
      fbEnd();
      if (mine !== lineTok) return;
      const text = fb.back, tok = ++lineTok, line = fb.backLine;
      UI._instr = text;
      const resay = again && text && line && !line.heard && line.text === text;
      swapLine(text, tok).then((ok) => {
        if (!ok || !text) return;
        if (!resay) return;
        pillLine = line;
        VO.play(line.key, { remember: true })
          .then((full) => { if (full) line.heard = true; });
      });
    };
    if (ms) fb.t = setTimeout(go, ms); else go();
  }
  async function fbSay(keys, text) {
    VO.stop(true);                         // the line being said stops: Swifty answers the child
    clearTimeout(fb.t);
    if (!fb.on) { fb.back = UI._instr; fb.backLine = pillLine; }   // a message after a message still goes back to the line
    const id = ++fb.id, mine = ++lineTok;
    Object.assign(fb, { on: true, tok: mine, text, said: false, voice: false });
    UI._instr = text;
    instr.classList.add('fb');
    G.Flow.onEnd(() => { if (fb.id === id) fbEnd(); });
    if (!(await swapLine(text, mine, false, true)) || id !== fb.id) return;
    const ws = Array.from(instrLine.querySelectorAll('.w'));
    const nq = text.match(NOT_QUITE);
    if (nq) ws.slice(0, nWords(nq[0])).forEach((w) => w.classList.add('bad'));
    for (const k of keys) {
      fb.voice = true;
      await VO.play(k);
      if (id !== fb.id) return;            // a newer message, a right answer or a new line came
      fb.voice = false;
    }
    fb.said = true;
    fbBack(FB_HOLD, true);
  }
  /* Swifty says keys (one or more voice lines, in order) as the reply to a wrong answer */
  UI.feedback = (keys) => {
    keys = [].concat(keys);
    const text = keys.map((k) => VO.text(k)).join(' ');
    if (fb.on && fb.text === text) {
      if (!G.reduced) gsap.fromTo(pill, { x: 0 }, { keyframes: { x: [0, -6, 6, -4, 2, 0] }, duration: 0.42, ease: 'none', overwrite: 'auto' });
      if (fb.said) fbBack(FB_HOLD, true);
      return;
    }
    fbSay(keys, text);
  };
  /* a right answer: the message (if any) leaves now, and the line comes back unless the
     lesson says something new first */
  function fbDone() {
    if (!fb.on) return;
    if (fb.voice) VO.stop(true);
    fb.id++; fb.voice = false;
    instr.classList.remove('fb');
    UI.textFade(instrLine, false);           // the reply leaves; the line comes back (or a new one)
    pillText = null;
    fbBack(650);
  }
  /* Replay while a message shows: the line comes back and that is what is said again */
  document.addEventListener('click', (e) => {
    if (!fb.on || !e.target.closest || !e.target.closest('#btnReplay')) return;
    if (fb.voice) VO.stop(true);
    fbBack(0);
  }, true);

  UI.wrong = (hintKey) => {
    A.sfx('wrong');
    react('confused');
    UI.feedback(hintKey ? ['notQuite', hintKey] : 'tryAgain');
  };
  UI.right = () => { A.sfx('correct'); fbDone(); react('happy'); };
  UI.praise = () => UI.say(G.pick(['wellDone', 'great', 'excellent']), 'none');

  /* ---------- shared choice logic ---------- */
  /* The idle hint for a set of choices: the ones still open swell gently one after another, so
     the eye goes to them without the hint pointing at any one answer */
  const nudgeChoices = (btns) => {
    const live = btns.filter((b) => !b.disabled && !b.classList.contains('struck'));
    if (!live.length) return;
    // reduced motion: no swell, a soft dip in brightness instead
    if (G.reduced) G.go(live, { opacity: 0.55, duration: 0.3, yoyo: true, repeat: 1, stagger: 0.14, overwrite: 'auto' });
    else G.go(live, { scale: 1.04, duration: 0.28, yoyo: true, repeat: 1, stagger: 0.14, ease: 'power2.out', overwrite: 'auto' });
  };
  const TAP_BEAT = 160;   // ms a tapped choice shows as picked before it is checked
  function choiceLogic(o, onDone) {
    let attempts = 0, done = false;
    return {
      choose(btn, value) {
        // one answer per tap: a double tap, or a tap on a choice already ruled out, does nothing
        if (done || btn.disabled || btn.classList.contains('wrong') || btn.classList.contains('struck')) return;
        if (value === o.answer) {
          done = true;
          btn.classList.add('right');
          UI.right();
          G.Idle.disarm();
          onDone(value, btn);
          if (G.Progress) G.Progress.answer(o, attempts);   // progress data: counted once
        } else {
          attempts++;
          btn.classList.add('wrong');
          G.shake(btn, 7);
          setTimeout(() => { btn.classList.remove('wrong'); btn.classList.add('struck'); btn.disabled = true; }, 520);
          /* the reply speaks to the mistake this choice shows (js/miscon.js); a choice with no
             entry gets the question's hints in turn */
          const mis = (window.MISCON || {})[G.current], why = o.why || (mis && mis[o.answer]) || {};
          const hints = o.hints || [];
          UI.wrong(why[value] || (hints.length ? hints[Math.min(attempts - 1, hints.length - 1)] : null));
          if (o.onWrong) o.onWrong(attempts);
        }
      },
      get done() { return done; },
    };
  }

  /* ---------- Dropdown: tap the box, then tap a choice (that answers it) ----------
     o: { parent, x, y, w, h, center (x, y is the box's centre), options, answer, hints, onWrong,
          aria, hidden (stays invisible until show()), up (open upward if there is room) }
     The menu unfolds under the box (above it only if the stage has no room below, or o.up).
     Choosing a value only selects it: it shows in the box, and it can be changed. The answer is
     given with Done (at the foot of the menu), so it is always a deliberate act, and Done is
     off while an answer is being checked (no double submission).
       wrong: the choice shakes, goes red and is struck out, a hint is given, the box empties,
              the menu folds away and its choices are shuffled for the next try;
       right: the choice glows green, "Correct!" rises over the box, the menu folds away and the
              value settles in the box (no tick: the words and the glow say it). */
  UI.dropdown = (o) => {
    const w = o.w || 190, h = o.h || 50;
    const x = o.center ? o.x - w / 2 : o.x, y = o.center ? o.y - h / 2 : o.y;
    const parent = o.parent || UI.layer;
    const box = H('button', { class: 'ans inactive', 'aria-label': o.aria || 'Choose an answer', 'aria-haspopup': 'listbox', 'aria-expanded': 'false',
      style: `left:${x}px;top:${y}px;width:${w}px;height:${h}px` }, parent, '<span class="v q">?</span><span class="caret"></span>');
    const val = box.querySelector('.v');
    const menu = H('div', { class: 'menu dd hidden', style: `left:${x}px;top:${y + h + 8}px;min-width:${w}px` }, parent);
    const list = H('div', { class: 'opts', role: 'listbox', 'aria-label': 'Choices' }, menu);
    let resolve, isOpen = false, chosen = null, checking = false, reshuffle = false;
    const result = new Promise((r) => (resolve = r));
    const api = { el: box, menu, result: G.Flow.guard(result) };
    if (o.hidden) gsap.set(box, { opacity: 0 });
    const opts = o.options.map((v) => {
      const b = H('button', { class: 'opt', role: 'option', 'aria-selected': 'false', 'aria-label': v }, list, `<span>${esc(v)}</span>`);
      b.addEventListener('click', (e) => submit(b, v, e.detail === 0));
      return b;
    });
    /* A tap answers. The choice lights and its value shows in the box for a short beat (the tap is
       seen to land), then it is checked. While it is checked, and while a wrong one is shown, other
       taps do nothing: one answer per tap, never two. kb: given with the keyboard, so after a wrong
       one the focus goes back to the choices left. */
    function submit(b, v, kb) {
      if (logic.done || checking || b.disabled || b.classList.contains('struck')) return;
      checking = true;
      chosen = { b, v };
      G.Idle.disarm();
      opts.forEach((x) => { x.classList.toggle('sel', x === b); x.setAttribute('aria-selected', x === b ? 'true' : 'false'); });
      val.textContent = v;
      val.classList.remove('q');
      box.classList.add('pend');
      A.sfx('pick');
      gsap.fromTo(val, { opacity: 0.4 }, { opacity: 1, duration: 0.15 });
      G.wait(TAP_BEAT).then(() => {
        logic.choose(b, v);
        if (logic.done) return;
        box.classList.add('bad');   // red, with the wrong sound, while the choice is struck out
        G.shake(box, 6);
        /* the wrong choice is seen first: it shakes red in the list (choiceLogic) and is struck
           out. Then the list folds away and is shuffled, so the next look is a fresh read of the
           choices, not the same positions tried again. */
        setTimeout(() => {
          box.classList.remove('bad');
          clearChoice();
          close();
          reshuffle = true;   // shuffled as it next opens, never while it is seen folding away
          checking = false;
          if (kb) box.focus({ preventScroll: true });
        }, 900);
      }).catch(() => {});
    }
    const clearChoice = () => {
      chosen = null;
      opts.forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-selected', 'false'); });
      val.textContent = '?';
      val.classList.add('q');
      box.classList.remove('pend');
    };
    const logic = choiceLogic(o, (value) => {
      box.classList.add('good');   // green at once, with the correct sound (no label: colour and sound say it)
      // the choice glows green a moment, then the menu folds away and the value settles in
      setTimeout(() => {
        close();
        val.textContent = value;
        val.classList.remove('q');
        box.classList.remove('active', 'pend', 'good');
        box.classList.add('done');
        gsap.fromTo(box, { scale: 1.06 }, { scale: 1, duration: 0.45, ease: 'back.out(2)' });
        resolve(value);
        // the glow is seen for a moment, then the box gives way to the plain answer
        if (o.melt !== false) G.wait(o.melt || 1100).then(() => api.melt()).catch(() => {});
      }, 450);
    });
    const live = () => opts.filter((b) => !b.disabled && !b.classList.contains('struck'));
    /* a new order, never the one just seen (the options array follows it, for the arrow keys) */
    const shuffle = () => {
      if (opts.length < 2) return;
      const was = opts.slice();
      do {
        for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      } while (opts.every((b, i) => b === was[i]));
      opts.forEach((b) => list.appendChild(b));
    };
    const pointAtBox = () => { const r = G.rectOf(box); G.Hand.tap(r.x + r.w / 2, r.y + r.h / 2); };
    const outside = (e) => { if (!menu.contains(e.target) && !box.contains(e.target)) close(); };
    const onKey = (e) => {
      if (e.key === 'Escape') { close(); box.focus(); return; }
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && menu.contains(document.activeElement)) {
        const l = live(); if (!l.length) return;
        e.preventDefault();
        const i = l.indexOf(document.activeElement), n = e.key === 'ArrowDown' ? 1 : -1;
        l[i < 0 ? 0 : (i + n + l.length) % l.length].focus({ preventScroll: true });
      }
    };
    function open(byKey) {
      if (logic.done || isOpen) return;
      isOpen = true;
      if (reshuffle) { reshuffle = false; shuffle(); }
      A.init(); A.sfx('open');
      menu.classList.remove('hidden');
      // under the box; above it only if the stage has no room below
      const r = G.rectOf(box), mh = menu.offsetHeight, mw = menu.offsetWidth;
      const roomUp = r.y - 8 - mh > 60, roomBelow = r.y + r.h + 8 + mh <= 712;
      /* o.side (answer panels): with no room below, the menu opens beside the box rather than
         over the rows above it, so the answers the question builds on stay in view */
      const side = !!o.side && !o.up && !roomBelow && r.x + r.w + 10 + mw < 1272;
      const up = !side && (o.up ? roomUp : !roomBelow && roomUp);
      menu.classList.toggle('up', up);
      menu.classList.toggle('side', side);   // shorter choices: measured again below
      if (side) {
        menu.style.left = x + w + 10 + 'px';
        menu.style.top = y + (Math.min(r.y, 712 - menu.offsetHeight) - r.y) + 'px';
      } else {
        menu.style.left = x + (w - mw) / 2 + 'px';
        menu.style.top = (up ? y - 8 - mh : y + h + 8) + 'px';
      }
      box.classList.add('open');
      box.setAttribute('aria-expanded', 'true');
      gsap.killTweensOf(menu);
      gsap.fromTo(menu, { opacity: 0, scaleY: 0.55, y: up ? 10 : -10 },
        { opacity: 1, scaleY: 1, y: 0, duration: 0.3, ease: 'power3.out', transformOrigin: up ? '50% 100%' : '50% 0%' });
      gsap.fromTo(opts, { opacity: 0, y: up ? 8 : -8 }, { opacity: (i, b) => (b.classList.contains('struck') ? 0.45 : 1), y: 0, duration: 0.24, stagger: 0.06, delay: 0.08, ease: 'power2.out' });
      document.addEventListener('pointerdown', outside, true);
      document.addEventListener('keydown', onKey, true);
      if (byKey) { const f = (chosen && chosen.b) || live()[0]; if (f) f.focus({ preventScroll: true }); }
      if (!chosen) G.Idle.arm(() => nudgeChoices(opts), 6000);
    }
    function close() {
      if (!isOpen) return;
      isOpen = false;
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('keydown', onKey, true);
      box.classList.remove('open');
      box.setAttribute('aria-expanded', 'false');
      gsap.killTweensOf(menu);
      gsap.to(menu, { opacity: 0, scaleY: 0.7, duration: 0.2, ease: 'power2.in', onComplete: () => { if (!isOpen) menu.classList.add('hidden'); } });
      if (!logic.done) G.Idle.arm(pointAtBox, 6000);
    }
    G.Flow.onEnd(() => { document.removeEventListener('pointerdown', outside, true); document.removeEventListener('keydown', onKey, true); });
    box.addEventListener('click', (e) => (isOpen ? close() : open(e.detail === 0)));
    /* pop the box in (when it was made hidden) */
    api.show = () => {
      G.Audio.sfx('pop');
      return G.fromTo(box, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)' });
    };
    api.activate = () => {
      box.classList.remove('inactive');
      box.classList.add('active');
      G.Idle.arm(pointAtBox);
      if (G.auto) {
        // test: open, choose, Done (after one wrong try with ?wrong)
        const pick = (v) => { open(); setTimeout(() => { const b = opts.find((x) => v(x.textContent) && !x.disabled); if (b) b.click(); }, 150); };
        if (G.autoWrong) { setTimeout(() => pick((t) => t !== o.answer), 200); setTimeout(() => pick((t) => t === o.answer), G.autoWrong); }
        else setTimeout(() => pick((t) => t === o.answer), 200);
      }
      return api.result;
    };
    /* put the answer in without asking (a skipped question) */
    api.fill = (v) => { val.textContent = v; val.classList.remove('q'); box.classList.remove('inactive', 'active'); box.classList.add('done'); gsap.set(box, { opacity: 1 }); };
    /* An answered box becomes plain text, written like the words around it: its frame and tick
       melt away, then the value glides to the box's left edge (where the line's words start) and
       the box shrinks to it. api.melted resolves, as the value starts to glide, with the value's
       right edge in the parent's coordinates and the glide's length, so whatever is written
       after the box can close up in step with it. (Boxes on a figure are turned into the
       figure's own labels instead: lengthBox, js/scenes/lengths.js.) */
    let melted, settled;
    api.melted = G.Flow.guard(new Promise((r) => (melted = r)));
    api.settled = G.Flow.guard(new Promise((r) => (settled = r)));   // ...and when it has come to rest
    api.melt = async () => {
      if (box.classList.contains('melt')) return api.melted;
      box.classList.add('melt');
      await G.wait(260);
      const from = val.offsetLeft;
      box.classList.add('flat');
      const vw = val.offsetWidth, dur = G.reduced ? 0.01 : 0.45;
      box.style.width = vw + 'px';
      const glide = gsap.fromTo(val, { x: from - val.offsetLeft }, { x: 0, duration: dur, ease: 'power2.inOut' });
      melted({ right: x + vw, dur });
      await glide;
      settled();
      return api.melted;
    };
    return api;
  };

  /* An answer box on the figure (world coords, moves with the camera): a dropdown centred on
     (o.x, o.y). o: { x, y, w, options, answer, hints, onWrong, aria, hidden } */
  UI.lengthBox = (o) => UI.dropdown({ ...o, parent: UI.anchors, center: true, melt: false, w: o.w || 124, h: 48,
    aria: o.aria || 'Missing length, choose an answer' });

  /* A right answer, said in words: "Correct!" rises from just over the answer and fades
     (in place of a tick). parent: the answer's layer; (cx, top): the answer's top centre there. */

  /* ---------- Big stacked options: choose one, then Done ----------
     The same deliberate answer as the dropdown: a tap selects (and can be changed), Done gives
     the answer; a wrong one is struck out with a hint, a right one glows with "Correct!". */
  UI.bigChoices = (o) => {
    let resolve, checking = false;
    const result = new Promise((r) => (resolve = r));
    const btns = [];
    const parent = o.parent || UI.layer;
    const gap = o.gap || 84;
    const logic = choiceLogic(o, (v) => {
      btns.forEach((x) => x.classList.remove('ask'));
      setTimeout(() => resolve(v), 300);
    });
    o.options.forEach((v, i) => {
      const b = H('button', { class: 'bigopt ask' + (o.cls ? ' ' + o.cls : ''), 'aria-pressed': 'false', 'aria-label': v, style: `left:${o.x}px;top:${o.y + i * gap}px` }, parent, esc(v));
      /* a tap answers: the choice lights for a short beat, then it is checked (see the dropdown) */
      b.addEventListener('click', (e) => {
        A.init();
        if (logic.done || checking || b.disabled || b.classList.contains('struck')) return;
        const kb = e.detail === 0;
        checking = true;
        G.Idle.disarm();
        btns.forEach((x) => { x.classList.toggle('sel', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        A.sfx('pick');
        G.wait(TAP_BEAT).then(() => {
          logic.choose(b, v);
          if (logic.done) return;
          setTimeout(() => {
            btns.forEach((x) => { x.classList.remove('sel'); x.setAttribute('aria-pressed', 'false'); }); checking = false;
            if (kb) { const f = btns.find((x) => !x.disabled && !x.classList.contains('struck')); if (f) f.focus({ preventScroll: true }); }
          }, 520);
        }).catch(() => {});
      });
      btns.push(b);
    });
    gsap.fromTo(btns, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.08, ease: 'power3.out' });
    G.Idle.arm(() => nudgeChoices(btns));
    if (G.auto) {
      const pick = (want) => { const b = btns.find((x) => want(x.textContent) && !x.disabled); if (b) b.click(); };
      if (G.autoWrong) { setTimeout(() => pick((t) => t !== o.answer), 300); setTimeout(() => pick((t) => t === o.answer), G.autoWrong); }
      else setTimeout(() => pick((t) => t === o.answer), 300);
    }
    return { btns, result: G.Flow.guard(result) };
  };

  /* ---------- Drag & drop matching (drag, or tap card then tap zone) ----------
     o: { cards:[{id,label}], zones:[{el, accept, x, y, w, h}], cardW, cardY, cardXs:[centres], cls, onMatch(zone, card) } */
  UI.dragMatch = (o) => {
    const parent = UI.layer;
    const cw = o.cardW || 200, ch = 58;
    const api = { misses: 0 };   // wrong drops (a match found after one counts as helped)
    let selected = null, left = o.cards.length, resolve;
    const done = new Promise((r) => (resolve = r));
    const cards = o.cards.map((c, i) => {
      const hx = o.cardXs[i] - cw / 2, hy = o.cardY - ch / 2;
      const el = H('button', { class: 'card ' + (o.cls || ''), 'aria-label': c.label, style: `left:${hx}px;top:${hy}px;width:${cw}px` }, parent, c.html || esc(c.label));
      const card = { ...c, el, hx, hy, cx: hx + cw / 2, cy: hy + ch / 2, locked: false };
      bind(card);
      return card;
    });
    gsap.fromTo(cards.map((c) => c.el), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: 'power3.out' });
    const zones = o.zones.map((z) => {
      z.filled = false;
      z.el.setAttribute('role', 'button');
      z.el.setAttribute('tabindex', '0');
      const tapZone = () => { if (selected && !z.filled) place(selected, z); };
      z.el.addEventListener('click', tapZone);
      z.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapZone(); } });
      return z;
    });
    const zc = (z) => ({ x: z.x + z.w / 2, y: z.y + z.h / 2 });
    function zoneAt(x, y) {
      let best = null, bd = 1e9;
      zones.forEach((z) => {
        if (z.filled) return;
        const pad = 26;
        if (x > z.x - pad && x < z.x + z.w + pad && y > z.y - pad && y < z.y + z.h + pad) {
          const c = zc(z), d = Math.hypot(c.x - x, c.y - y);
          if (d < bd) { bd = d; best = z; }
        }
      });
      return best;
    }
    function select(card) {
      if (selected) selected.el.classList.remove('sel');
      selected = card;
      if (card) { card.el.classList.add('sel'); A.sfx('pick'); zones.forEach((z) => { if (!z.filled) z.el.classList.add('target'); }); }
      else zones.forEach((z) => z.el.classList.remove('target'));
    }
    function home(card) {
      gsap.to(card.el, { x: 0, y: 0, duration: 0.35, ease: 'power3.out', overwrite: 'auto' });
    }
    function place(card, z) {
      zones.forEach((zz) => zz.el.classList.remove('hover', 'target'));
      if (selected) select(null);
      if (z.accept === card.id) {
        card.locked = true; z.filled = true;
        card.el.classList.add('locked');
        card.el.classList.remove('lift', 'sel');
        card.el.setAttribute('tabindex', '-1');
        z.el.classList.add('filled');
        const c = zc(z);
        gsap.to(card.el, { x: c.x - card.cx, y: c.y - card.cy, duration: 0.3, ease: 'power3.out', overwrite: 'auto' });
        A.sfx('snap');
        fbDone();
        react('happy');
        if (o.onMatch) o.onMatch(z, card);
        left--;
        if (!left) { G.Idle.disarm(); setTimeout(resolve, 450); }
      } else {
        api.misses++;
        A.sfx('wrong');
        react('confused');
        z.el.classList.add('bad');
        setTimeout(() => z.el.classList.remove('bad'), 500);
        G.shake(card.el, 8);
        setTimeout(() => home(card), 300);
        UI.feedback('lookAgain');
      }
    }
    function bind(card) {
      const el = card.el;
      el.addEventListener('pointerdown', (e) => {
        if (card.locked) return;
        e.preventDefault();
        A.init();
        try { el.setPointerCapture(e.pointerId); } catch (_) { /* */ }
        const s = G.toStage(e.clientX, e.clientY);
        const bx = gsap.getProperty(el, 'x'), by = gsap.getProperty(el, 'y');
        let moved = false, hover = null;
        const mv = (ev) => {
          const p = G.toStage(ev.clientX, ev.clientY), dx = p.x - s.x, dy = p.y - s.y;
          if (!moved && Math.hypot(dx, dy) > 7) { moved = true; el.classList.add('lift'); if (selected && selected !== card) select(null); A.sfx('pick'); gsap.to(el, { scale: 1.05, duration: 0.15 }); }
          if (!moved) return;
          gsap.set(el, { x: bx + dx, y: by + dy });
          const z = zoneAt(card.cx + bx + dx, card.cy + by + dy);
          if (z !== hover) { if (hover) hover.el.classList.remove('hover'); hover = z; if (z) z.el.classList.add('hover'); }
        };
        const up = () => {
          el.removeEventListener('pointermove', mv);
          el.removeEventListener('pointerup', up);
          el.removeEventListener('pointercancel', up);
          if (moved) {
            el.classList.remove('lift');
            gsap.to(el, { scale: 1, duration: 0.15 });
            if (hover) place(card, hover); else { home(card); A.sfx('drop'); }
          } else {
            select(selected === card ? null : card);
          }
        };
        el.addEventListener('pointermove', mv);
        el.addEventListener('pointerup', up);
        el.addEventListener('pointercancel', up);
      });
      el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !card.locked) { e.preventDefault(); select(selected === card ? null : card); } });
    }
    G.Idle.arm(function hint() {
      const c = cards.find((k) => !k.locked);
      if (!c) return;
      G.Hand.drag(c.cx, c.cy, c.cx + (640 - c.cx) * 0.25, c.cy - 175);
    });
    if (G.auto) {
      (async () => {
        for (const c of cards) {
          await new Promise((r) => setTimeout(r, 120));
          const z = zones.find((zz) => zz.accept === c.id);
          place(c, z);
        }
      })();
    }
    return Object.assign(api, { cards, zones, done: G.Flow.guard(done) });
  };

  /* fly a copy of an element's text to a stage point */
  UI.fly = (fromEl, text, to, cls = '', onLand) => {
    const r = G.rectOf(fromEl);
    const sx = r.x + r.w / 2, sy = r.y + r.h / 2;
    A.sfx('fly');
    const f = H('div', { class: 'fly ' + cls, style: `left:${sx}px;top:${sy}px` }, $('#hud'), esc(text));
    gsap.set(f, { xPercent: -50, yPercent: -50 });
    return G.to(f, { x: to.x - sx, y: to.y - sy, duration: 0.6, ease: 'power2.inOut' })
      .then(() => { if (onLand) onLand(); return G.to(f, { opacity: 0, scale: 0.6, duration: 0.2 }); })
      .then(() => f.remove());
  };

  /* ---------- A sum built where its answer goes ----------
     The answered box empties into a slot laid out for the whole sum (e.g. "8 + 10"); each number
     flies on an arc from its label into its own place in the slot (take), the sign pops in (op),
     then the parts slide together and fuse, and the result appears in their place (merge). land()
     carries the result to where the length's label is written and leaves it there for the
     figure's own label to take over. Every step is started by a word of the voice; merge waits
     for numbers still in the air, so nothing is cut short.
     o: { box: the answer's box or label, terms: [{ t, c?, op? }], result: '18 cm' }  (stage coordinates) */
  UI.sum = (o) => {
    const hud = $('#hud');
    const r = G.rectOf(o.box);
    const slot = H('div', { class: 'sum-slot', style: `left:${r.x + r.w / 2}px;top:${r.y + r.h / 2}px;min-width:${Math.max(r.w + 32, 112)}px;height:${Math.max(r.h, 46)}px` }, hud);
    const row = H('div', { class: 'sum-row' }, slot);
    const spans = o.terms.map((tm) => {
      const s = H('span', { class: 'tk' + (tm.op ? ' op' : '') }, row, esc(tm.t));
      if (tm.c) s.style.color = tm.c;
      return s;
    });
    const res = H('span', { class: 'tk res' }, slot, esc(o.result));
    gsap.set(slot, { xPercent: -50, yPercent: -50, opacity: 0 });
    gsap.set([...spans, res], { opacity: 0 });
    // what is there (the answer's box or label) gives way to the empty slot in the same place
    o.box.style.pointerEvents = 'none';
    gsap.to(o.box, { opacity: 0, scale: 0.94, transformOrigin: '50% 50%', duration: 0.3, ease: 'power2.in' });
    gsap.to(slot, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    const centre = (el) => { const b = G.rectOf(el); return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; };
    /* where the number itself is written in a figure label ("8" of "8 cm"), so it lifts off
       from exactly over its own digits (stage coordinates); null if the label does not start
       with it */
    const digitsOf = (el, t) => {
      if (!el.getExtentOfChar || !el.textContent.startsWith(t)) return null;
      try {
        const a = el.getExtentOfChar(0), b = el.getExtentOfChar(t.length - 1);
        const m = el.getScreenCTM(), st = $('#stage').getBoundingClientRect();
        const pt = new DOMPoint((a.x + b.x + b.width) / 2, a.y + a.height / 2).matrixTransform(m);
        return { x: (pt.x - st.left) / G.scale, y: (pt.y - st.top) / G.scale };
      } catch (e) { return null; }
    };
    const nudge = () => gsap.fromTo(slot, { scale: 1 }, { scale: 1.05, duration: 0.14, yoyo: true, repeat: 1, ease: 'power2.out' });
    const flights = [];
    const api = {
      el: slot,
      /* number i flies from fromEl on an arc bending to `bend` (-1 left, 1 right) */
      take(i, fromEl, bend = -1) {
        const s = spans[i];
        const p0 = digitsOf(fromEl, s.textContent) || centre(fromEl), p2 = centre(s);
        const dist = Math.hypot(p2.x - p0.x, p2.y - p0.y);
        const c = { x: (p0.x + p2.x) / 2 + bend * 0.32 * dist, y: (p0.y + p2.y) / 2 - 0.12 * dist };
        const f = H('div', { class: 'fly sum-fly', style: `left:0;top:0;color:${s.style.color || ''}` }, hud, esc(s.textContent));
        gsap.set(f, { xPercent: -50, yPercent: -50, x: p0.x, y: p0.y });
        A.sfx('fly');
        const k = { p: 0 };
        const at = (t) => { const u = 1 - t; return { x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y }; };
        const p = (G.reduced ? Promise.resolve() : G.to(k, { p: 1, duration: 0.6, ease: 'power2.inOut',
          onUpdate: () => { const q = at(k.p); gsap.set(f, { x: q.x, y: q.y, scale: 1 + 0.22 * Math.sin(Math.PI * k.p) }); } }))
          .then(() => {
            f.remove();
            gsap.set(s, { opacity: 1 });
            gsap.fromTo(s, { scale: 1.3 }, { scale: 1, duration: 0.35, ease: 'back.out(2.6)' });
            A.sfx('drop');
            nudge();
          }, (e) => { f.remove(); throw e; });
        flights.push(p.catch(() => {}));
        return p;
      },
      /* the sign between them */
      op(i) {
        gsap.set(spans[i], { opacity: 1 });
        return G.fromTo(spans[i], { scale: 0.3 }, { scale: 1, duration: 0.3, ease: 'back.out(2.4)' });
      },
      /* the parts slide into the middle and fuse; the result appears (onResult: at that moment) */
      async merge(onResult) {
        await Promise.all(flights);
        spans.forEach((s) => gsap.set(s, { opacity: 1 }));   // a part whose word never came
        const m = centre(row);
        A.sfx('fuse');
        await G.to(spans, { x: (i, s) => m.x - centre(s).x, scale: 0.5, opacity: 0, duration: 0.38, ease: 'power2.in' });
        const burst = H('i', { class: 'sum-burst' }, slot);
        gsap.fromTo(burst, { scale: 0.3, opacity: 0.9 }, { scale: 1.7, opacity: 0, duration: 0.55, ease: 'power2.out', onComplete: () => burst.remove() });
        slot.classList.add('done');
        gsap.set(res, { opacity: 1 });
        A.sfx('pop');
        if (onResult) onResult();
        await G.fromTo(res, { scale: 0.4 }, { scale: 1, duration: 0.45, ease: 'back.out(2.2)' });
      },
      /* the result moves to the label's place (stage x, y), the slot fading round it */
      async land(to) {
        slot.classList.add('bare');
        gsap.to(res, { color: COLR.text, duration: 0.45 });
        await G.to(slot, { left: to.x, top: to.y, duration: 0.45, ease: 'power2.inOut' });
      },
      remove() { slot.remove(); },
    };
    return api;
  };
  const COLR = { text: '#F2F8FF' };

  UI.clear = () => {
    document.querySelectorAll('#hud > .sum-slot').forEach((n) => n.remove());
    UI.layer.innerHTML = '';
    UI.anchors.innerHTML = '';
    tray.innerHTML = '';
    gsap.killTweensOf([eqEl, strip]);
    gsap.set([eqEl, strip], { opacity: 0 });
    btnNext.classList.remove('show');
    gsap.set(btnNext, { opacity: 0, visibility: 'hidden' });
    document.querySelectorAll('#hud > .fly').forEach((n) => n.remove());
  };
})();
