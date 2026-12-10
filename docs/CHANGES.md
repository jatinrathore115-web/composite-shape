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
