# Shape Fusion: learning-experience upgrade, change summary

This round builds on commit `080fd3b`. The earlier work this session (the brighter shape palette, the len3 segment labels, answer boxes melting into plain text, and the Swifty bubble fit) is already in `9e1543e` and `080fd3b`.

Related documents:
- `docs/AUDIT.md`: a screen-by-screen audit, written before these changes.
- `docs/NARRATION.md`: every voiced line, in screen order.
- `docs/MATH_CHECK.md` and `tools/check_math.mjs`: the maths verification.

## 1. What changed, by screen

| Screen | Change |
|---|---|
| All questions | **Deliberate submission.** A choice is only *selected* (it shows in the answer box, or is outlined in the big choices) until the student presses **Done**. A wrong answer clears the choice, says the progressive hint, and strikes that option out. A right answer shows a "Correct!" pill and a green glow. There are no tick icons. |
| All questions | **Answer positions spread.** The right answer was the 2nd option in 8 of 10 length questions. Positions are now mixed: 7 first, 11 second, 11 third across 29 questions. No distractor was changed, so each one is still a named misconception (`check_math.mjs`). |
| All questions | **Keyboard.** Enter or Space opens a menu and focuses the first choice. ↑/↓ move between choices. Enter picks a choice and moves focus to Done. After a wrong answer, focus returns to the remaining choices. Escape closes the menu. |
| All screens | **Lesson controls** (top right): Replay this screen, Pause, and Settings. **P** pauses and resumes, and **Escape** resumes. When the tab is hidden, the lesson pauses itself. Pause freezes every animation, the voice (clip or browser speech), the timed waits, and Swifty. It also ducks the music and blocks Back and Next. Resume continues from the same moment. The pause panel also offers "Replay this screen". |
| All screens | **Settings**: separate switches for Voice, Sound effects, Music and Motion, saved in `localStorage` (`shapeFusion.settings`). With the voice off, each line is shown for its own length and the cues still fire. With Motion off, the lesson uses reduced motion (simple fades, no camera moves or decorative pulses), even if the device setting is not on. |
| All screens | **Portal energy** (under Back/Next): five skill segments, *Identify the parts*, *Find the missing lengths*, *Work out the areas of the parts*, *Add or subtract the areas*, and *Explain the method*. A segment fills only from answers, never from watching. "Own" (first try) and "helped" (after a hint) are kept apart. Each answer counts once: replaying a screen or going Back does not add to it. A full segment glows with a short spark. |
| 2 warmup | The two matching rounds record *Identify the parts*. A round with any wrong drop counts as "helped". |
| 5–10 lengths | Answer positions mixed (see above). |
| 11–15 areas | Answer positions mixed. Whole-shape, path and ring answers record *Add or subtract the areas*. Part areas record *Work out the areas*. |
| 16 laser | The two cuts record *Identify the parts*. A wrong cut, or the same cut twice, counts as "helped". |
| 17 twoWays | **Why 6 × 6 = 36 (new worked example).** After the square's area is answered, the camera leans in on the square: "Each side of this square is 6 cm" lights two sides. "Area measures how much surface the square covers" draws a grid of square units. "There are 6 rows, with 6 square units in each row" lights and numbers the rows, then the six units of the first row. "6 × 6 = 36 cm²" nods the answer. The other way and the rectangle's lengths step aside, so nothing overlaps the answer rows. |
| 17 twoWays | **Reasoning question (new).** After "Both ways give the same area!", the lesson asks "Why do both methods give the same total area?". There are three choices in the gap between the two figures. The answer is "Both cover the same L-shape, with no gaps or overlaps". The distractors are "same rectangles" and "same cut length". A wrong answer flashes each figure's pieces (different pieces, the same L) and gives two progressive hints. The right answer is said back with the whole-L outlines glowing, and the wrong reasons fade. This fills the *Explain the method* segment. |
| 18 final | Answer position kept. It records *Add or subtract the areas*. |

## 2. Narration

There are 8 new lines in `js/vo_lines.js`: `sqSides`, `sqCover`, `sqRows`, `sqTimes`, `whySame`, `whyHint1`, `whyHint2` and `whyRight`. Each caption fits the one-line heading pill. Where the full sentence is longer, it is kept in `say`. All 8 are listed in `docs/NARRATION.md`, both in the "no recorded clip" table and in the twoWays section.

## 3. Cue data (editable)

- **Word timings:** `js/vo_cues.js` has one table per recorded clip, with the time of each spoken word. `tools/make_cues.py` generates it.
- **What happens on which word:** this is in the scenes, as `UI.say(key, 'top', { at: [[word, fn], …] })`. Change the word to move an action to another point in the sentence. For the new lines:
  - `sqSides`: on "side", the top side lights. On "6", the right side and its label appear.
  - `sqCover`: on "surface", the grid lines draw in.
  - `sqRows`: on "6 rows", the rows light and are numbered. On "square units", the first row's units appear one by one. On "each row", all rows light again.
  - `sqTimes`: on "multiplied", the unit cells clear. On "36", the answer and its working nod.
  - `whyRight`: on "same L-shape", both outlines glow.
- **Lines with no clip** use the browser voice, with word boundaries. When the voice is off or muted, they are held for an estimated length.

## 4. Reusable components

| Component | File | Use |
|---|---|---|
| `UI.dropdown(o)` | `js/ui.js` | Answer box with menu, select, Done, hints and `onWrong`. Exposes `result`, `melted` and `settled` (await `settled` before writing working beside the answer). |
| `UI.bigChoices(o)` | `js/ui.js` | Column of large choices with a Done button. `o.cls` styles a variant (e.g. `why`). `o.gap` sets the spacing. Returns `{ btns, done, result }`. |
| `UI.correctTag(parent, x, y)` | `js/ui.js` | The "Correct!" pill. |
| `G.Progress` | `js/controls.js` | `record(key, skill, helped)` and `answer(o, attempts)` (called by every choice question). `view(sceneId)`, `summary()`. Questions take `skill` and `id` options. |
| `G.Pause` | `js/controls.js` | `pause()`, `resume(replaying)`, `toggle()` and `on`. |
| Settings | `js/controls.js`, `js/audio.js` | `G.Audio.setVoice/setSfx/setMusic(on)`. The Motion switch sets `G.reduced` and `body.rm`. |
| `VO.pause()` / `VO.resume()` | `js/audio.js` | Pause a clip or browser speech mid-line. The cues continue from the same word. |
| `G.Flow.wait(ms)` | `js/core.js` | Now runs on the GSAP clock, so every timed wait pauses with the lesson. |

## 5. Maths verification

`node tools/check_math.mjs` gives **PASS 223, FAIL 0, WARN 0**. It checks every question's answer against an independent value, every option list against the scene source, units, the worked equations in the captions and spoken lines, and that each distractor is a named misconception. The checker found that the new lines said "centimetres" while every clip says "centimeters"; this is fixed. Details are in `docs/MATH_CHECK.md`.

## 6. QA

All checks ran in headless Edge against a local server.

| Check | Result |
|---|---|
| Full lesson, auto-answer, all 19 screens | No errors. Progress at the end: own 32 / helped 0 / total 32. All five segments full. |
| Replay of a finished screen | Progress unchanged (no double counting). |
| Wrong-first answers (`?wrong`) on twoWays | Hints and piece flash appear. Answers are counted as "helped". No errors. |
| Pause (P key) | Animation clock frozen for 2.5 s. Veil shown. Next blocked. Escape resumes and the clock moves on. |
| Tab hidden | Lesson pauses. |
| Keyboard answer flow (area1) | Open → arrows → pick → Done (wrong) → focus back on the choices → pick → Done (right). |
| Viewports 1366×768, 1920×1080, 1024×768 | The stage scales to fit. Controls, meter, menu and heading pill are all inside the screen (1024×768 is letterboxed). |
| Screenshots | twoWays square-unit steps, reasoning question (asking, hint, right), pause veil, settings, and the open menu at each size. |

## 7. Known limitations and remaining issues

1. **21 lines have no recorded clip** (13 older lines and the 8 new ones). They play in the browser's voice, which differs from the recorded voice. Their word timing is approximate, because browser word-boundary events vary by browser. Fix: run `tools/make_vo.py` and then `tools/make_cues.py` on the Mac that has the voice.
2. **Not a full scene state machine.** Pause, resume, replay and tab-hidden work through the GSAP global clock and the narration player. Each scene is still a linear async script, not a set of declared states.
3. **Example upgrades from the brief that are only partly done:**
   - The rectangle + semicircle, path and ring screens keep their existing animations.
   - The semicircle formula (½πr²) is still asked before it is taught (AUDIT #2).
   - Area3 and final still have no spoken question (AUDIT #3).
4. **AUDIT items still open:**
   - silent openings (#5);
   - long passive stretches (#6);
   - two forward controls at a screen end (#8);
   - no onWrong visual on most area rows (#9).
5. **Three options with strike-out:** after two wrong picks the answer is forced. That attempt is counted as "helped", not "own", so the meter stays honest.

---

# QA and polish round (Playwright, three passes)

The tests drive installed Microsoft Edge through `playwright-core` 1.65 (headless) against a local static server that serves byte ranges, as Vercel does. The scripts are not part of the game; they live outside the repo.

## Issues found and fixed

| # | Pass | Issue | Fix | File |
|---|---|---|---|---|
| 1 | Audio | **With the voice off (Settings) or muted, words did not light one by one, and every cue on a line fired only at its end.** Shape highlights and working therefore lagged the caption. The stand-in for the voice was a `gsap.delayedCall`, whose `time()` stays 0 until it fires. | A running tween on the lesson clock, so it still pauses with the lesson. It runs in real seconds, so reduced motion (which doubles the animation clock) does not halve the reading time. A voice-off run now paces like the voiced one: 747 s vs 770 s. | `js/audio.js` |
| 2 | Audio | The 21 lines without a recording were still requested as clips: 21 × 404, plus a wait before the browser voice took over. | A line with no cue table (every clip has one, 108 = 108) goes straight to the browser voice. The preloader asks only for real clips. | `js/audio.js` |
| 3 | Audio | A clip that failed part-way was dropped but not stopped. | It is paused before the speech voice takes over, so the two can never overlap. | `js/audio.js` |
| 4 | Visual | **Long heading lines ran under the Replay and Pause buttons.** Examples: len2 "This line shows the total height…", area4 "The smaller rectangle is the lawn…", final "The top of the parallelogram…". | A line wider than 640 px wraps onto two balanced rows, and the pill hugs the longer row. Pill right edge ≤ 930 px; controls start at 1100 px. | `js/ui.js`, `css/style.css` |
| 5 | Visual | **The "Correct!" pill covered the row label above the answer**, e.g. "The [Correct!] big rectangle is" in areas, and "36 cm² = 6 × 6" and "15 cm" in twoWays. | In the area panels and twoWays rows the pill sits to the right of the answer box. On the figures it stays above. | `js/ui.js`, `js/scenes/areas.js`, `js/scenes/cut.js` |
| 6 | Pedagogy | area2 asks for the semicircle's area without showing why it is "half" (AUDIT #2). | On "semicircle", the circle's missing half draws in faintly, dashed, inside the rectangle. The shape is seen as half of a radius-7 circle. The formula is not shown, so the question's difficulty is unchanged. It fades once the working is written. | `js/scenes/areas.js`, `css/style.css` |
| 7 | Functional | Under load, a screen started while Play's start-up animation was still running led to two screen runners (intro and the jumped-to screen); Replay then went to the intro. Only reachable through the test hook, since Back/Next are disabled until the start screen is gone. | Play starts the lesson only if no screen was started meanwhile. Play again after the last screen is unaffected (tested). | `js/main.js` |
| 8 | Console | A screen that is left mid-way ends its pending waits with the lesson's cancel signal. The app already ignored it, but the browser logged "Uncaught (in promise) Object". | The expected cancel is marked handled. Real errors are still recorded. | `js/main.js` |
| 9 | Console | `favicon.ico` 404 on every load. | Inline SVG icon (a cyan L-shape). | `index.html` |

## Test results (final regression, after all fixes)

| Test | Result |
|---|---|
| Full lesson, auto-answer, fast | 19/19 screens, own 32 / total 32, no errors, no console errors or 404s |
| Full lesson, every question wrong first | 19/19, helped 29 + own 3, every hint and onWrong path ran, no errors |
| Full lesson at real speed **with voice** | 770 s, 97 clips played, **0 overlapping voices**, 0 clip + speech collisions, no errors |
| Full lesson at real speed **voice off** | 747 s, words and cues in step, no errors |
| Stress (8 tests) | Double Done counts once. Clicks during the wrong-answer check are ignored. Next/Back mashing recovers. Next stops the speaking line. Triple Replay adds no DOM nodes and no progress. Clicks under the pause veil are blocked. Pause → Replay restarts the screen. Big choices double Done. Stray taps; an outside tap closes the menu. |
| Play again after the last screen | Starts the lesson again |
| Keyboard | Enter opens, arrows move, Enter picks then focuses Done, wrong → back to choices, right → done |
| Memory / leaks | 3 cycles through all 19 screens: DOM nodes identical (328), 0 leftover tweens, heap +0.2 MB per cycle |
| Frame rate, real speed, no screenshots | 60 fps on every screen with the voice muted (len2 has one 183 ms frame) |
| Frame rate, 4× CPU throttle (low-end laptop) | 56–60 fps on the 10 heaviest screens |
| Text overlap scan, 1280×720 and 1024×768 | No overlaps on screen. The scan's only flag is the formulas name labels, whose boxes are wider than their words (checked visually) |
| Maths (`node tools/check_math.mjs`) | PASS 223, FAIL 0, WARN 0 |
| Visual review | About 250 real-speed screenshots, start to finish, in contact sheets. Issues 4 to 6 came from this. |

## Remaining limitations and unverified behaviour

- **Not heard by a person.** Clip timing and overlap were checked by measurement, not by ear. The 21 lines without recordings use the browser's voice, which differs from the recorded voice. Their word timing follows the browser's word events (approximate) or an estimate.
- **Frame drops with the voice on.** In headless Edge, a 100–200 ms frame occurs at some clip starts, 2–3 per 35 s. No script runs in those frames, so it is the browser's own audio or raster work. Headless renders in software with no audio device, so this is **unverified on real hardware**. It needs a check on a real low-end laptop.
- **No touch-device test.** Viewports were tested by size only (1024×768 letterboxes the stage). Drag on a real tablet was not tested.
- **AUDIT items still open:** #3 (area3 and final have no spoken question), #5 (silent openings), #6 (long passive stretches such as the formulas showcase), #8 (two forward controls).

---

# Feedback round (screen-by-screen review)

## Changes

| # | Feedback | What was done | Where |
|---|---|---|---|
| 1 | Dashed lines look too thick | Height and radius marks: 2.25–2.5 px dashes on a soft dark track (`.mark-under`), with no heavy casing | `css/style.css`, `js/geo.js` |
| 2 | No need for a Done button | A tap on a choice answers it. The choice shows as picked for 160 ms, then turns green (right) or red and shakes (wrong). A tap during that check is ignored, so a double tap counts once. Keyboard: arrows move, Enter picks. | `js/ui.js` (dropdown, bigChoices) |
| 3 | No need for a "Correct!" label | Removed. Green or red, plus the sound effect, gives the feedback. | `js/ui.js`, scenes |
| 4 | Box borders still showing after the answer | The green glow now lasts only for the moment of the answer (`.ans.good`). An answered box melts into plain text with no frame. | `css/style.css` |
| 5 | Fractions should look like LaTeX | `22/7` and `½` are stacked fractions (numerator, bar, denominator) everywhere: captions, the Swifty bubble, the "Use π" notes, the working, the formula cards. Screen readers hear "22 over 7". | `js/core.js` (`G.math`), `css/style.css` (`.frac`) |
| 6 | Screen gets stuck for 3–4 s | **Cause:** every voice clip was a separate `<audio>` element preloading from the network. The browser limits how many media elements load at once, so the clip Swifty needed could wait behind others. Its cues follow the clip's clock, so the screen stood still for up to 4 s; then the line restarted in the browser voice. **Fix:** (a) clips are fetched whole into memory (blob URLs), so a clip starts at once and never stops to buffer. (b) The lesson never waits on audio. If a clip has not started after 0.7 s, or stops for 0.6 s, the line continues on its own clock at the recorded pace. When the clip plays, it joins at the matching point. | `js/audio.js` |
| 7 | Lots of empty space; enlarge text and shapes | Figures are about 20% larger on area1–5, final, len2, len3 and len5. The working panel goes from 22 to 26–27 px (labels, answers, working). Figure labels go from 22 to 24 px. Rows are spaced for the larger text. | scenes, `css/style.css` |
| 8 | Cut points misplaced (laser screen) | Each point sat about 18 px up and to the left. The pop-in tween set its transform origin only at the end, so GSAP added a translate that never went away. The origin is now set from the first frame. The points sit exactly on the inner corner and on the two edges where a cut from it lands. | `js/scenes/cut.js` |
| 9 | Too many units and labels on screen; animation and game feel | (a) **Parts fold into the whole:** in len3, after "10 + 8 = 18 cm" lands, the 10 cm and 8 cm part labels glide into the 18 cm and disappear, so the side carries one length. (b) **Earned energy:** a right answer sends a glowing orb from the answer to its Portal energy segment. The segment fills when it lands, it blocks nothing, and reduced motion skips it. | `js/scenes/lengths.js`, `js/controls.js` |

## Regression after this round

| Test | Result |
|---|---|
| Full lesson, auto-answer, fast | 19/19 screens, no errors |
| Full lesson, every question wrong first (1.5 s before the right pick) | 19/19 screens, no errors |
| Stress (8 tests) | 8/8, with the tests updated for tap-to-answer |
| Voice clips delayed by 3 s (slow network) | The line continues on its own clock after 0.7 s and the clip joins in step (seeked to about 2.5 s). The screen no longer stands still. |
| Voice clips at normal speed | The clip leads from 0 and the fallback never starts |
| Maths (`node tools/check_math.mjs`) | PASS 223, FAIL 0, WARN 0 |
| Cut points | Each point's centre is exactly on its vertex or edge (682,392), (850,392), (682,560); the transform has no offset |
| Text overlap scan, real pace | No new overlaps. Flags: the known formulas name boxes, plus two short, intended moments in len3 (the 8 cm copy lifting off the top label; sum numbers lifting off their digits) |

## Still unverified

- The freeze fix was proven with simulated network delay in headless Edge. **It has not been checked on the user's own machine and network.**
- **Untested case:** under `file://`, fetch cannot read clips, so the code falls back to the clip's own path. The late-or-stuck clock still keeps the lesson moving, but this path was not tested.

---

# Full-project review round (master brief)

This round audits every screen against the earlier requirements and the new master brief. It then fixes the highest-value gaps: maths and pedagogy first, then interaction, then shared UI rules. It does not redesign screens that already work.

## Requirement traceability

Sources: `docs/AUDIT.md` (issues #1–10), the earlier feedback rounds above, and the master brief. Status means what runs in the app now. Each item was checked in Edge (Playwright) unless it says otherwise.

| Requirement | Source | Status | Notes |
|---|---|---|---|
| Correct maths in every question, answer, hint and working | brief | **Done, verified** | `tools/check_math.mjs`: 34 questions, PASS 237 / FAIL 0. Each distractor is a named misconception. |
| Formulas taught before they are needed (semicircle, parallelogram top = base) | AUDIT #2 | **Done** | final: "opposite sides of a parallelogram are equal": the 14 cm is carried from the base to the top, then the radius is asked. area2: the circle's missing half is drawn in on "semicircle" (earlier round). |
| No jump in difficulty; the hardest items are scaffolded | AUDIT #3 | **Done** | area3 and final are now asked part by part, like every other area screen. |
| Every question is spoken | AUDIT #3 | **Done** | area3 and final rows each have a voiced question. 3 of these lines use the browser voice (see Limitations). |
| Wrong-answer feedback explains the maths, with a visual | AUDIT #9, brief | **Done** | Every area-panel row now shows the part and the lengths it needs again on a wrong answer, while the hint is said. |
| Active, not passive: the learner makes the composite | AUDIT #6, brief | **Done for removal** | remove, area4 and area5: the learner takes the shape out (drag, tap, or Enter/Space). Before, it lifted out by itself. |
| One clear way forward; no unlabeled controls | AUDIT #8, brief | **Done** | The orb's icon changes with its action (arrow; tick for Finish; replay for Play again), and its aria-label names it. A text label beside the orb was added in this round, then removed in the final round at the user's request. The top-bar Next no longer pulses on the formulas screen. |
| Answer menus never hide what the question builds on | brief (layout) | **Done** | An answer-panel menu with no room below now opens beside its box, not over the rows above it. |
| No overlap between controls and content | brief (layout) | **Done** | The definition strip stays clear of the Continue orb. It moved up for the text label, then back to 612 px when the label was removed. Overlap scan: no new overlaps. |
| No Done button; tap to answer | earlier feedback (user) | **Kept** | The brief suggests Done "where useful", but the user asked for no Done button, so that decision stands. Double-tap safety is retested. |
| No "Correct!" label; no tick icons; no ABCD labels | earlier feedback, brief | **Kept** | — |
| Stacked fractions, no answer borders, freeze fix, bigger figures, cut points | earlier feedback | **Kept** | Rechecked in the screenshots of this round. |
| Reduced motion respected | brief | **Done** | Take-out: the hand rests on the shape, and the rim does not pulse. |
| Keyboard access | brief | **Done** | Take-out shapes are focusable, and Enter or Space takes them out. Menus are unchanged (arrows, Enter). |
| Silent openings (given lengths appear before any voice) | AUDIT #5 | **Open** | Fixing them needs new recorded lines; see Limitations. |
| Long passive stretch on the formulas screen (≈45 s) | AUDIT #6 | **Open** | Back and Next allow skipping. Making it tap-to-reveal is the next candidate. |
| 21 + 7 lines without a recorded clip | AUDIT #1 | **Open** | Needs `tools/make_vo.py` on the Mac that has the voice. |
| Real-device checks (touch drag on a tablet, low-end laptop, ears-on audio) | earlier rounds | **Unverified** | Not possible from this machine. |

## Changes

| Screen | Change | Why |
|---|---|---|
| 8 remove | The learner takes the inner rectangle out ("Take the inner rectangle out."). It follows the finger and springs back if let go too soon ("Pull it a little further out."). Tap, Enter or Space also takes it out. Then come "This is also a composite shape" and the definition. | Same pattern as screen 4 (join, then define). Discover, then name. |
| 13 area3 | Four rows: triangle (base 10 cm is shown inside the square, as the square's top side), square, rectangle, then the whole shape. In the total, "30 + 100 + 40" is built from the three answers as they are said, and the shape fuses on "170". | The first triangle area with 3 parts was a single 3-way question with no steps. |
| 14 area4, 15 area5 | The learner takes out the lawn, and then the small circle. The path or ring then glows. | Subtraction is done, not watched. |
| 18 final | "Opposite sides of a parallelogram are equal, so the top is also 14 cm" carries the 14 cm up from the base. Then four rows: the radius (= 14 ÷ 2), the parallelogram (14 × 10), the semicircle (½ × 22/7 × 7 × 7), and the whole (140 + 77 = 217, built from the answers). | Before, the radius and the reason for the top's length were only in the working, after the answer. |
| Area rows (all) | A wrong answer lights the part and its lengths again. | AUDIT #9. |
| Continue (all) | A text label beside the orb (removed again in the final round, at the user's request). | Controls say what they do. |
| Panel menus (all) | They open beside the box when there is no room below. | The last row's menu covered the answers to be added. |
| Progress | The Portal Energy totals follow the new questions: lengths 11, areas 17. The total is 38. | Each answer is still counted once. |

New reusable pieces:
- `G.dragOut(g, o)` (`js/core.js`): the take-out interaction, with drag, tap, keyboard, an idle hand, spring-back and cleanup.
- `G.AreaKit` (`js/scenes/areas.js`): the answer panel, reused by the final screen.
- `UI.dropdown({ side: true })`: the menu opens beside its box.

## QA this round

| Test | Result |
|---|---|
| Maths (`node tools/check_math.mjs`) | PASS 237, FAIL 0, WARN 0 (34 questions) |
| Full lesson, auto-answer | 19/19 screens. Progress own 38 / total 38. No errors. |
| Full lesson, every question wrong first | 19/19 screens. 35 helped + 3 own. No errors. |
| Stress (8 tests) | 8/8. The big-choices test now runs on the twoWays reasoning question, because the final screen no longer uses big choices. |
| Real mouse drag | Remove and area4: a short pull springs back and shows the hint; a full pull takes the shape out; Continue appears. Remove and area5 by keyboard (Enter): taken. |
| Small viewport (800×450, compact) and reduced motion | Take-out works. The hand rests on the shape (reduced motion). No errors. |
| Text overlap scan (full lesson) | Only the known formulas-screen false positives. |
| Visual review | Contact sheets of area3, final (start to end), remove, area4, the open last-row menus (area2, area3, final), the definition strips and the last screen. |

## Limitations

- **Browser voice:** 7 new lines (`pullOut`, `pullFurther`, `qTri`, `hAdd3`, `parTop`, `qRadius`, `qPar`) use the browser voice, like the 21 older lines without clips. Their word timing is approximate. Recording them needs `tools/make_vo.py` and `tools/make_cues.py` on the Mac with the "Samantha" voice.
- **Real devices:** touch drag was tested with a mouse in a headless browser only, not on a real tablet.
- **Still open:** AUDIT #5 (silent openings) and the passive formulas showcase. Both are noted above as the next candidates.

---

# Final QA and polish round

This round is a screen-by-screen pass over the whole lesson, from screen 1 to completion. It closes the items left open in the round above. It then rechecks every screen at real pace, with voice and screenshots.

## Bugs found and fixed

| # | Screen(s) | Bug | Fix | Evidence |
|---|---|---|---|---|
| 1 | All voiced lines | **Swifty's speech pill was empty when each line started.** Words light as they are said, so the pill showed nothing until the first word: up to 0.52 s per line, 2.3–3.2 s per screen. | The first word of each line shows at once (`swapLine` in `js/ui.js`). | Probe: the pill is empty for at most 67 ms (one frame) per line. |
| 2 | Interludes (Swifty's big bubble) | The big bubble had the same empty gap. | The same rule, in `setLine` (`js/swifty.js`). | Probe: empty for 67 ms on area1 and 0 ms on compose. |
| 3 | 3 formulas | **About 45 s of watching.** The five shapes opened one by one by themselves. | This round first made the learner tap each shape. The user then asked for the screen to stay an automatic, narrated introduction: it is an observation screen, and questions come later. The tap step and its prompt ("Tap a shape to find its area.") are removed. Each shape is drawn in the centre, its outline glows once, Swifty names it and gives its formula (the pill shows the same line), the base and height marks are drawn as they are said, and the formula card slides in. Then the shape moves to its place in the row. | Real-pace run with no input: all 5 shapes in order (parallelogram, circle, triangle, square, rectangle) in about 65 s, with Continue shown and no auto-advance. Pause, Resume, Replay, Back and Next mid-way: no duplicates and no leftover animation or voice. |
| 4 | area1–area5, len3, len5 | **Silent openings:** the figure and its lengths appeared before any voice. | These screens now say their task first (`findArea`, `findPath`, `findRing`, `lookShape`, all with recorded clips). The figure is drawn on "Find" or "this". | Real-pace run: voice and drawing stay in step, with no voice overlap. |
| 5 | 16 laser | "Now we have a rectangle and a square" could not be checked, because the shape's 12 cm height was not shown. | A 12 cm height label is shown. It fades during the cut and comes back when the parts rejoin. | Real-pace screenshots of the laser screen. |
| 6 | 19 complete | The summary said "Subtract the area of removed shapes" but showed no picture of it. | A small path frame now stands beside the house, and its lawn lifts out on "Subtract". | Screenshot of the final state. |
| 7 | 19 complete | Found in this round's screenshots: the house touched Swifty's wing, and the pair sat off-centre. | The house is at x 540 and the path at x 750. They are clear of Swifty and centred on the free part of the platform. | Probe and screenshot. |
| 8 | All | The "Continue" text label beside the orb was removed at the user's request. | The definition strip went back to its original position (top 612 px). Files: `index.html`, `js/ui.js`, `css/style.css`. | Screenshots of the remove screen (with the strip) and the complete screen. |

Checked and **not** a bug: one real-pace frame of the final screen shows a notch at the bottom-left of the glowing outline. That frame was caught while the outline was still being drawn. At rest the corner is clean (3× zoom screenshot).

## Screen-by-screen QA

"Interaction" is what the learner does on the screen. Every screen was played from start to end at real pace with voice (the journey run: 829 s, a screenshot every 3.5 s), and again in the fast runs.

| # | Screen | Interaction | Maths / pedagogy check | Result |
|---|---|---|---|---|
| 1 | intro | Start | — | OK |
| 2 | warmup | Answer the warm-up area questions | Answers match check_math | OK |
| 3 | formulas | None (an automatic, narrated introduction) | Five formulas, with stacked fractions | Changed (#3) |
| 4 | compose | Join the shapes | The definition comes after the action | OK |
| 5–7 | len1, len2, len3 | Find the missing lengths | Opposite sides; sums and differences of lengths | OK (len3 opening fixed, #4) |
| 8 | remove | Take the inner rectangle out | The definition comes after the action | OK |
| 9–10 | len4, len5 | Find the missing lengths | — | OK (len5 opening fixed, #4) |
| 11–13 | area1, area2, area3 | Answer panels, part by part, then the whole | Each distractor is a named misconception | OK (openings fixed, #4) |
| 14–15 | area4, area5 | Take out the lawn or the small circle, then answer the panels | Big area minus small area; π = 3.14 is stated | OK |
| 16 | laser | Cut the shape | The 12 cm height is shown | Fixed (#5) |
| 17 | twoWays | Two cuts give the same total (126 cm²), then a "why" question | The area is the same either way | OK |
| 18 | final | Radius, parallelogram, semicircle, whole | 14 ÷ 2 = 7; 14 × 10 = 140; ½ × 22/7 × 7 × 7 = 77; 140 + 77 = 217 | OK |
| 19 | complete | Hear it again, Play again | Both adding and subtracting are pictured | Fixed (#6, #7) |

## Tests run on the final code

| Test | Result |
|---|---|
| Maths (`node tools/check_math.mjs`) | PASS 238, FAIL 0, WARN 0 |
| Syntax (`node --check` on every JS file) | No errors |
| Full lesson at real pace with voice and screenshots (journey2) | 19/19 screens in 829 s. Own 38 / 38. 103 clips played, 0 voice overlaps, no page or console errors. |
| Memory over the full lesson | Heap 11–12 MB and about 300 DOM nodes on every screen: no growth. |
| Full lesson, fast, all answers right | 19/19 screens. Own 38 / 38. No errors. |
| Full lesson, fast, every question wrong first | 19/19 screens. Helped 35, own 3. No errors. |
| Stress (8 tests: double and triple tap, bursts of taps, mashing Next and Back, Next during the voice, Replay, Pause, big choices, outside taps) | 8/8 when run on its own. One run alongside the overlap scan failed its "box turns green within 200 ms" check under load; the answer was still counted correctly. |
| Text overlap scan at 1280×720 | Only the 4 known false positives on the formulas screen |
| End-of-screen shots (complete at 1280; remove at 800 and at 1280 with reduced motion; area4 at 800) | Continue appears; no errors |

## Limitations

- **Browser voice:** 28 lines have no recorded clip and use the browser voice, so their word timing is estimated.
- **No real devices:** nothing was tested on a tablet, with touch or on low-end hardware. Drag was tested with a mouse in headless Edge.
- **len1 and len4** show their given lengths for about 2 s without a line, because the figure carries over from the screen before.
- **Idle hints** (the hand) are off in fast mode, so the fast runs do not cover them. They were checked in the separate drag tests.

---

# UI polish (user requests)

| Change | What was done | Files |
|---|---|---|
| Start button | Replaced with the supplied green play button. It is a new file, `assets/start/play-button.png`: cleaned of stray specks, made fully opaque and trimmed, at 528 px for sharp high-DPI display. The old `play.png` and `play-pressed.png` stay in the folder but are no longer used. Pressed state: the existing CSS dip and lime glow. | `index.html`, `css/style.css`, `assets/start/` |
| Portal Energy removed | The meter, the orb that flew to it, its sparks and its chime are gone. Answers are still counted once per question, by skill, as data only (`G.Progress`), and the tests use it. | `js/controls.js`, `js/ui.js`, `css/style.css` |
| Header spacing | The header is one row on one centre line (`--hdr-mid: 66px`): Back / Next with the screen count, Swifty and the pill, and the controls. Swifty's tuft is now about 18 px below the panel's top edge (it was 6 px), and the buttons are 28 px below it. In compact mode the larger buttons share the same line, and a long pill wraps sooner (540 px) so it never reaches the controls. | `css/style.css`, `js/ui.js` |
| Label outlines | The 6 px dark outline on figure labels is now a slim 2.4 px half-transparent halo. A label inside a shape has a 2 px rim and a soft blurred dark halo behind it (`#txtShadow`), so it still reads on bright fills. | `css/style.css`, `js/geo.js` |
| Continue button | A glossy amber orb with a gloss cap and highlight, and chunky white icons with a dark brown outline: a block arrow (Continue), a tick (Finish), a replay arrow (Play again). Built in CSS and SVG, so it is sharp at every size. Same place and size as before. | `index.html`, `css/style.css`, `js/ui.js` |
| Screen 3 (formulas) | An automatic, narrated introduction again (no tapping). See "Final QA and polish round", #3. | `js/scenes/warmup.js`, `css/style.css` |
| Header controls as dev tools (`?dev=1`) | Back / Next, the screen count, Replay, Pause and Settings show only when the URL has `?dev=1` (`G.dev`, class `dev` on `<html>`, set in `js/core.js`); `Shift+N` / `Shift+B` work only then too. Without the flag the header is Swifty and the pill alone, centred across the panel. The P key and a hidden tab still pause the lesson, with Resume and Replay this screen on the pause card. Saved settings apply only in dev mode, so a learner never inherits voice or music switched off. | `js/core.js`, `js/main.js`, `js/controls.js`, `css/style.css`, `README.md` |
| Grammar fixes | `warmUp` "warm up" → "warm-up" (and the screen title); `recalled` "the name and area" → "the names and areas"; `whyHint2` → "The pieces differ, but each way fills the whole L-shape."; `takeaway` (and the final screen card) "Subtract the area" → "Subtract the areas". The clips for `recalled` and `takeaway` still say "name/area" and "area": re-record them, then change the cue words at `warmup.js` (`recalled`) to "names" / "areas". | `js/vo_lines.js`, `js/vo_cues.js`, `js/scenes/warmup.js`, `js/scenes/cut.js`, `docs/NARRATION.md`, `README.md` |

Checks after these changes: full lesson 19/19 (38/38, no errors); stress 8/8; maths 238 PASS; overlap scan shows only the 4 known false positives on the formulas screen; screenshots at 1280×720 and 800×450 (compact).

---

# Learning-section round: targeted wrong-answer replies

| Change | What was done | Files |
|---|---|---|
| Replies that name the mistake | Each of the 68 wrong options (34 questions) has its own reply, picked from `js/miscon.js` by screen, right answer and option. Examples: perimeter instead of area ("That goes around the edge. Area is the space inside."), path width taken off once ("The path is on both sides. Take its width off twice."), diameter as radius, ½ forgotten, removed part added. No reply gives the answer. The figure highlight, the struck option and the retry are unchanged. 29 new lines in `js/vo_lines.js` (no recorded clip yet; listed in `docs/NARRATION.md`). | `js/miscon.js` (new), `js/ui.js`, `js/vo_lines.js`, `index.html`, `docs/NARRATION.md` |

# Text appearance fix (all screens)

**Causes found (reproduced in the running app):**
1. Swifty's heading pill and big bubble revealed text one word at a time. Each word was its own animated element: dimmed (45%, from the round above) until a per-word cue lit it as the voice reached it, with a staggered pop. Three owners per word (the dim state, the cue, a "first word up" shortcut) gave the bright/dim mix in "Let's have a quick warm-up." and a pop-in glitch. Without a recorded clip, the words also waited on the browser voice.
2. The fonts (Outfit, Inter) load from the web with `display=swap`. A line measured before they arrived got the fallback font's width and wrapping, then jumped.

**Fix (shared, not per screen):**
- One owner per text block: `UI.textFade` / `UI.textSet` (`js/ui.js`) set only the block's opacity with a CSS transition. Words are never hidden, dimmed or moved one by one; the voice no longer reveals them.
- A line goes in whole and is measured while hidden. Then it fades in once (200 ms, ease-out); the old one fades out first (90 ms). When the pill or bubble first appears, the container's fade is the only fade. The same line again is not faded in a second time.
- Stale work cannot touch the text: the pill's `lineTok` and the bubble's new `lineGen` tokens. Closing or resetting the bubble retires its token.
- The fade runs in real time, so pausing never leaves a line half-faded. The lesson still waits on its own clock, so nothing moves on during a pause. Reduced motion: at most 100 ms.
- Fonts: the lesson waits for them before its first line (`G.fontsReady`, at most 1.5 s), and a line on screen is measured again if a font arrives late.
- Equation and definition strips (`UI.eq`, `UI.strip`) and the centre narration use the same plain fade, with no scaling or bounce. The big bubble opens with a short fade and a slight grow (no bounce).

**Checks:** a per-frame recorder in the page logs every frame of both bubbles. It checks that words never differ in opacity, that text never changes while visible, and how many times each message fades in.

| Case | Result |
|---|---|
| Real pace from Play through the warm-up | 0 problems; each message in once; "Let's have a quick warm-up." at opacity 1 for every word (screenshot) |
| Pause mid-line | Line stays at opacity 1 |
| Wrong answers at real pace (area1) | 0 problems; the question returns once after each reply (intended) |
| Rapid Shift+N / Shift+B with `?dev=1` | 0 problems; no stale line afterwards |
| 800×450 (compact), reduced motion | 0 problems |
| Full lesson, fast, right answers and wrong-first | 19/19, no errors (own 38; helped 35 + own 3) |
| Maths | PASS 239 |

**Not verified:** an initial font load on a slow real network (headless loads them fast), and a real phone or tablet.


## Start screen: new thumbnail artwork

The start screen now uses the thumbnail artwork (`start thumbnail.png`) as its backdrop, saved as `assets/start/thumbnail.jpg` (1672 × 941, the same size as before).

| Kept as it was | Changed |
|---|---|
| The Play button: picture, size, position, hover and pressed looks, entrance and breathing | Backdrop: `plate.jpg` → `thumbnail.jpg` (also in the preload link) |
| The five floating shapes: pictures, positions, entrance, bobbing and the fusion on Play | The moon and lantern glows moved onto the new moon (1413, 110) and lanterns (140, 455) and (1528, 455) |
| Fireflies, sounds, timings | The platform's rays, glow ring, ripple and flare moved onto the new platform's ring (centre 840, 664, 550 × 48), resized, and blended with screen so they only add light |
| | The old title's underline glow and shine were removed, because the new artwork has a different title. `plate.jpg`, `title-glow.png` and `title-shine.png` are left in place but unused |

**Checked:** the start screen after its entrance (headless Edge, screenshot), no errors; pressing Play starts the lesson (`intro`) and hides the start screen.


## Missing-length questions: shorter instruction, new distractor

- The instruction on all four missing-length screens is now "Choose the correct missing length." (new line `chooseLen`). It replaces "Tap the glowing box, then choose a length." The answer box now appears on "Choose", the first word, so it is ready before the line ends. The old `tapBox` line and its clip are kept but no longer used. The new line has no recording yet, so the browser voice says it.
- First length question (len1): the options are now 7 cm, 8 cm, 10 cm (was 6 cm, 8 cm, 10 cm). A wrong pick of 7 cm gets the screen's hint, "Look at the square. All its sides are equal." 10 cm still gets "That is the rectangle's side. Look at the square."
- "Now find this length." is replaced by "Choose the correct missing length." on every second length question (len1 to len4), so all missing-length questions use one instruction.
- Second length question (len1, the bottom): options 14 cm, 16 cm, 18 cm (was 10 cm, 16 cm, 18 cm). A wrong pick gets "Add the two lengths along the top."
- The sums built on the shape ("8 + 10 = 18 cm" in len1, "10 + 8 = 18 cm" in len3) are no longer written in Swifty's box: the line is only heard, the box is cleared, and the sum is built where the answer goes.
- Radius question (len2): options 7 cm, 7.5 cm, 8 cm (was 7 cm, 14 cm, 15 cm). New replies: 7.5 cm, "That is half the total height. The radius is half the bottom width."; 8 cm, "That is the height of the rectangle part. The radius is half the bottom width."
- Side height (len2): options 14 cm, 8 cm, 7 cm (was 15 cm, 8 cm, 1 cm). 14 cm gets "Take away the semicircle's height, the radius, not the width."; 7 cm gets the new "That is the radius. Take it away from the total height."
- The new lines have no recordings yet, so the browser voice says them.
- Roof height (len3): options 6 cm, 8 cm, 10 cm (was 16 cm, 10 cm, 6 cm). 8 cm gets the new "8 cm is the rectangle’s width. Take 10 cm away from the total height."; 10 cm still gets "That is the square’s side. The roof sits above it."
- Bottom length (len3): options 18 cm, 16 cm, 20 cm (was 18 cm, 10 cm, 24 cm). A wrong pick gets "Add the bottom of the square and the 8 cm."
- Lawn length (len4): options 18 m, 20 m, 16 m (was 18 m, 22 m, 16 m). 20 m gets the new "That is the outer length. The path is on the left and right too."; 18 m still gets "The path is on both sides. Take its width off twice."
- Lawn width (len4): options 10 m, 12 m, 11 m (was 10 m, 14 m, 12 m). 12 m still gets "The path is on both sides. Take its width off twice."; 11 m gets the screen's hint, "The path is also at the top and the bottom."
- Big radius (len5): options 18 cm, 14 cm, 16 cm (was 28 cm, 14 cm, 56 cm). 18 cm gets the new "That adds the ring’s width. The big radius is half of 28 cm."; 16 cm gets the screen's hint, "The radius is half of the diameter."
- Ring (len5): while a radius is asked, only that radius is bright. It is drawn bolder in glowing gold, and the other lengths (28 cm, 4 cm, the other radius and its answer) fade back to 28 %, still readable. A wrong answer brings back the length that helps (28 cm for the big radius; 4 cm and 14 cm for the small one). After the answer, the lengths the explanation uses come back.
- Small radius (len5): options 14 cm, 12 cm, 10 cm (was 18 cm, 24 cm, 10 cm). 14 cm gets the new "That is the big radius. Take the 4 cm ring away from it."; 12 cm gets the screen's hint, "The ring is 4 cm thick. Take it away from the big radius."

## Two ways, summary screen, shuffled choices

- **Two ways (twoWays):** the "Why do both methods give the same total area?" question and its three reasons are removed. The two totals and the = between them already show it, and Swifty says "Both ways give the same area!" The progress skill "Explain the method" is removed with it. The lines `whySame`, `whyRight`, `whyHint1` and `whyHint2` are kept but no longer used.
- **New summary screen (summary),** after the final challenge and before "Fusion Complete!". Swifty says "Let’s sum up what we learnt." Then four step cards come in one at a time, each lit as it is said, and all four stay up at the end:
  1. A composite shape is made by joining simple shapes, or by removing one shape from another.
  2. Use the lengths you know to find the missing lengths.
  3. Split the shape into simple shapes, and find the area of each part.
  4. Any way you split the shape, the total area stays the same.
  Each card has a small picture. The cards are the text, so the lines are only heard (browser voice: no recordings yet). "Add joined, subtract removed" stays on the completion screen, so it is not repeated. The lesson now has 20 screens.
- **Dropdowns, every screen:** after a wrong pick, the choice shakes red and is struck out, then the list folds away. When it is opened again, the choices are in a new order (never the order just seen). The struck-out choice stays struck out.

## Swifty voice-over (ElevenLabs take)

- The single ElevenLabs Swifty recording was cut into one clip per line (172 clips) in
  `assets/vo_swifty/<key>.mp3`. Cuts follow the pauses in the take, checked against Windows speech
  recognition. The old studio clips in `assets/vo/` are kept and still play for lines that are no longer used.
- `js/vo_lines.js` now has the revised wording, the same text that was recorded.
- `js/vo_cues.js` has new timings for those lines, measured from the take and marked
  `"src":"swifty"`. `js/audio.js` plays those lines from the new folder.
- Animation cues that waited for a word the new wording dropped now wait for a word it says.
  Examples: "whole shape" became "total area"; "Triangle / Rectangle / Together" became "30 / 40 / equals";
  "Join them together" became "Join the two shapes"; "6 rows of 6 unit squares". The definition strips
  show the new wording ("formed by").
