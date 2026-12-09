# Shape Fusion: Area of Composite Shapes. Screen-by-screen audit

Baseline: commit `0312159` (the files under `js/`). The working tree is being edited at the same time (an uncommitted `js/controls.js` adds Replay, Pause, Settings and "Portal energy", the dropdown gets a **Done** step, and waits move onto GSAP's clock). Those edits do not change any question, option, answer or narration line. Where they change behaviour, this audit says so.

**Target grade:** Grade not specified; current mathematical level retained (upper-primary / middle-school mensuration). Neither `README.md` nor `learning_section (2).md` names a grade.

**Screen order:** `G.SCENES` is filled in script order (`index.html`: warmup.js, lengths.js, areas.js, cut.js), and `main.js` runs it with `runFrom(0)`. The order is intro, warmup, formulas, compose, len1, len2, len3, remove, len4, len5, area1 to area5, laser, twoWays, final, complete. That is 19 screens, and the counter shows `n/19`.

Related docs: [NARRATION.md](NARRATION.md) has the full script. [MATH_CHECK.md](MATH_CHECK.md) and `tools/check_math.mjs` hold the independent maths check: 28 questions, all correct, with 0 FAIL.

---

## Systems

| System | How it works (file) |
|---|---|
| **Narration** | `UI.say(key, where, {at})` (ui.js) calls `VO.play` (audio.js). The recorded clip is `assets/vo/<key>.m4a`. The word-cue table `VO_CUES[key]` (vo_cues.js) has `s` (spoken words with start times) and `w` (one time per caption word). A `requestAnimationFrame` loop reads `audio.currentTime`, stretched to the table's length, and fires each `at:[[word, fn]]` cue when its word is reached. Cues that are still pending when a line ends or is cut off run then, so nothing is lost. A phrase that is not said is logged to `G.errors` and runs at the end of the line. |
| **Fallback voice** | There is no clip for 13 keys (see NARRATION.md). For these, or after 4 s with no playback, `speechSynthesis` reads `say` (else `text`). If a cue table exists, cues follow `onboundary` (word index → table time). Otherwise they follow elapsed time × 0.85, with times spread evenly by word position. The 13 keys without clips have **no** cue table either, so their beats and word highlights are estimated. The fallback voice is the browser's own, so it differs from the recorded "Samantha" voice. |
| **Muted hold** | When muted, the voice is not played. The line is held for its table length + 0.25 s, or for a reading-time estimate (`340 ms × words + 350`), and the cues still fire on that clock. In HEAD this is only reachable with `?mute`. The working tree adds a Voice switch. |
| **Pace** | `G.PACE = 1.3` slows every tween and wait. `G.T = {SHORT 280, BEAT 640, LOOK 1150}` ms, before PACE. |
| **Navigation** | The top bar has **Back** and **Next**, one screen at a time, plus a counter `n/19`. They work at any time, even with a question unanswered, and nothing warns that answers are skipped. Next is off on screen 19. The round **Continue** button (`UI.next`, bottom right, icon only, the label is only in the tooltip/aria) ends most screens. It reads "Finish" on screen 18 and "Play again" on 19. Two "forward" controls are therefore visible at the end of a screen. The `title` of each scene is never shown. |
| **Feedback (dropdown / lengthBox / bigChoices)** | `choiceLogic` in ui.js. A **wrong pick** shakes, goes red, is struck out and disabled. The menu stays open. Swifty looks confused and says "Not quite." + `hints[min(attempt-1, last)]` in a coral pill. The same message again only nudges the pill, with no voice. `onWrong(n)` runs the scene's visual hint. A **right pick** turns green, the correct chime plays, the menu closes and the value drops into the box. The box then melts into plain text (area rows) or flies onto the figure as its label (lengthBox). All 28 questions have 3 options, so after 2 wrong picks only the answer is left. *(Working tree: a pick only selects, and the **Done** button submits.)* |
| **Drag-match feedback** | A wrong zone flashes red, the card shakes and returns home, and Swifty says "lookAgain". The message is the same for every error. |
| **Idle hints** | `G.Idle.arm(fn, 5000)`: after about 5 s with no input, level 1 plays the hand once. About 6.5 s later, level 2 loops it until a tap. Any pointer or key input resets it (the next wait is 8 s). `G.Hand.tap` / `G.Hand.drag` show the gesture. Dropdowns point at the box, then swell the open choices (6 s). Continue gets a tap hint after 7 s. With reduced motion the hand stays still. |
| **Controls (HEAD)** | There is no pause, no replay of the current line, and no sound or mute button. The Sound and Replay buttons were removed from the top bar, and their wiring in audio.js only runs if the elements exist. The progress bar was removed (`UI.progress` does nothing). The only replay is "Hear it again" on screen 19. *(The working tree's `js/controls.js` adds Replay-screen, Pause, Settings and Portal energy.)* |
| **Swifty** | The mascot speaks every `top` line from a pill at the heading. `UI.interlude` puts Swifty on the grass with the panel hidden (screens 1, 4 and 11). Mood follows feedback: happy, confused or celebrating. |

---

## 1. intro (warmup.js:8)
- **Purpose:** greeting. **Objective:** none.
- **Narration:** `heyThere` "Hey there!" (waving), `warmUp` "Let's have a quick warm up."
- **Animation:** an interlude on the grass. Swifty waves, the bubble words light as they are said, then Swifty hops off and the panel comes in.
- **Learner does:** nothing. **Completion:** automatic.
- **Issues:** this screen counts as 1 of 19 but has no content. There is no instruction about how to use Continue or Back/Next.

## 2. warmup: names and formulas (warmup.js:89)
- **Purpose:** recall shape names and area formulas. **Objective:** match each of 5 shapes to its name and its area formula.
- **Maths:** parallelogram, circle, triangle, square, rectangle. Formulas: base × height, π × radius², ½ × base × height, side × side, length × breadth.
- **Notice:** shapes that look alike (square/rectangle, parallelogram/rectangle) have different formulas.
- **Learner does:** 2 drag-match activities with 5 cards each. Cards can be dragged, or tapped and then tapped onto a zone.
- **Narration and cues:** `lookShapes` "Look at these shapes." (*these*: the 5 shapes are drawn one by one). `eachName` "Each shape has a name." (*name*: the 5 drop zones fade in). `dragNames` "Drag each name to its shape." (*name*: the name cards rise). `great` "Great job!" `dragFormulas` "Drag each area formula to its shape." (*formula*: the formula cards rise; *shape*: their zones open). `excellent` "Excellent!"
- **Right:** the card snaps in, takes the shape's colour bar, and the shape pulses. **Wrong:** the zone flashes red, the card returns, and Swifty says `lookAgain` "Not quite. Look at the shape again."
- **Idle hint:** the hand drags the first free card a fixed distance up, not to its zone. This is deliberate, but it reads as "drag up anywhere".
- **Completion:** all 10 cards placed. The screen then ends by itself, with no Continue.
- **Misconceptions:** parallelogram ↔ rectangle ("base × height" and "length × breadth"), triangle without ½. The feedback is the same for every error and has no specific hint.
- **Issues:** the board clears and the next screen starts without a pause to look at the finished matches. The formula feedback does not say why.

## 3. formulas: area formulas showcase (warmup.js:240)
- **Purpose:** a summary of screen 2. **Objective:** recall which lengths each formula uses.
- **Narration and cues:** `shapeAreas` "Each shape and its area". Then for each shape, in this order: the shape grows in at the centre, its outline is traced, its fill pours in, and then its line plays:
  - `sumPar` "Parallelogram: base × height" (*Parallelogram*: name; *Base*: base edge and label; *height*: height line and label)
  - `sumCircle` "Circle: π × radius²" (*Circle*; *radius*)
  - `sumTri` "Triangle: ½ × base × height" (*Triangle*; *base*; *height*)
  - `sumSquare` "Square: side × side" (*Square*; *Side*; *side*)
  - `sumRect` "Rectangle: length × breadth" (*Rectangle*; *Length*; *breadth*)
  
  After each line the formula card slides up and glows, holds for LOOK, and the shape glides to its column. When the row is complete it pops left to right. Then `recalled` "We have recalled the name and area of different shapes." (*name*: names nod; *area*: cards nod).
- **Learner does:** watches for about 45 s, then taps Continue. The top-bar Next pulses at the same time (warmup.js:321).
- **Completion:** Continue.
- **Issues:** **a long passive stretch** that repeats screen 2. Two forward buttons are highlighted at once. The **semicircle formula** (needed on screens 12 and 18) and **radius = diameter ÷ 2** (needed on 6 and 10) are never recalled here. "name and area" should say "area formula". *Could add:* tap each shape to reveal its formula, or a quick "which lengths does this formula need?" check.

## 4. compose: composite by joining (warmup.js:331)
- **Purpose:** define a composite shape (made by joining). **Objective:** say that a composite shape is made by joining simple shapes.
- **Maths:** square 8 × 8 + rectangle 10 × 6 → L1. No numbers are shown.
- **Narration and cues:** interlude `learnComposite` "Let's learn about composite shapes." `takeSqRect` (*square*: drawn; *rectangle*: drawn). `joinThem` "Join them together." (*together*: the two edges that will meet blink gold). If the shapes are not joined yet, `joinHint` "Drag the rectangle to the square." (spoken as "purple rectangle"; *purple rectangle*: the rectangle's rim lights; *square*: the hand demonstrates). `thisComposite` (*composite*: outline glow). `defJoin` (strip; *simple shapes*: the parts take their own colours and the join line is drawn).
- **Learner does:** drags the rectangle. It snaps magnetically within 90 px. Released more than 30 px away and not near, it triggers `closer` "Bring it closer to the square." The idle hint is a hand drag.
- **On join:** snap, the gold seam flashes and fades, the rectangle turns blue, and the L glides to the centre.
- **Completion:** the join, the two definition lines, then Continue.
- **Issues:** `joinHint` almost always plays, because `joinThem` lasts about 1 s. The caption and the voice differ ("purple"). *Could add:* ask "Is this a composite shape?" with a second, non-composite example.

## 5. len1: square + rectangle lengths (lengths.js:199, continuous from 4)
- **Objective:** a square's sides are equal, and lengths along one side add up.
- **Maths:** given top 8 (square), top 10 (rectangle), right side 6. Find left side **8** (square) and bottom **18** = 8 + 10.
- **Notice:** the left shape is a square, and the bottom spans both shapes.
- **Narration and cues:** (the 3 given lengths pop in one at a time with no voice, about 5 s). `findLengths` (*missing*: the left and bottom "?" arrows pop in). `tapBox` (*glowing*: the box pops in and the arrow turns gold). After the answer, `l1a` "A square has equal sides, so this side is also 8 cm." (*square*: the square is outlined in gold; *equal sides*: 4 tick marks; *this side*: the answer nods; *8*: the top 8 lights). `nextLen` (*this length*). `l1b` "8 + 10 = 18 cm". The sum is built at the answer: *8* and *10* fly in from their labels, *plus* adds "+", and *equals* fuses them while the bottom is traced.
- **Learner does:** 2 lengthBox dropdowns.
- **Q1** [6, **8**, 10] cm. Distractors: 6 is the rectangle's height, 10 is the rectangle's length. Hint `hl1a` "Look at the square. All its sides are equal." onWrong: top 8 lit, square traced gold.
- **Q2** [10, **18**, 16] cm. Distractors: 10 is only the rectangle's part, 16 is 10 + 6 (or 8 + 8). Hint `hl1b` "Add the two lengths along the top." onWrong: 8 and 10 lit.
- **Completion:** both answered, then Continue.
- **Issues:** the opening is silent while given lengths appear, so nothing is said about them ("these are the lengths we know"). The answer is the **2nd option** here and in 7 other of the 10 length questions, which is guessable.

## 6. len2: rectangle + semicircle lengths (lengths.js:266)
- **Objective:** radius = diameter ÷ 2. The semicircle's height is its radius.
- **Maths:** given width 14 and total height 15. Find radius **7** = 14 ÷ 2 and rectangle height **8** = 15 − 7.
- **Narration and cues:** (the figure is drawn with no voice). `l2width` "The bottom is 14 cm wide." (*bottom*: the bottom lights and its label appears). `l2height` "This line shows the total height, from the bottom to the highest point." (*line*: an arrow rises through the middle; *bottom*, *highest point*: ping marks). The arrow then slides out to the right. `l2total` "The total height is 15 cm." (*15*: "Height" becomes "15 cm"). `findLengths` (*missing*: the dashed radius is drawn, then the left "?"). `l2ask` "This dashed line is the radius. Choose its length." (*radius*: the radius glows; *Choose*: the box appears above it and its menu opens **upward**). `l2a` (*radius*; *diameter*: the diameter is traced; *divided*: a halving tick; *7*: the "7 cm" half label). `nextLen`. `l2b` "The semicircle is 7 cm tall. 15 − 7 = 8 cm" (*semicircle*: focus; *7*: a vertical radius is drawn up; *15*: lit; *minus 7*; *8*: the left side is traced).
- **Q1** [14, **7**, 15] cm. Distractors: **14 is the diameter used as the radius**, 15 is the total height. Hint `hl2a`. onWrong: the 14 lights and the diameter is traced.
- **Q2** [15, **8**, 1] cm. Distractors: 15 is the total height, 1 is 15 − 14 (width subtracted, a weak distractor). Hint `hl2b` "Take the radius away from the total height." onWrong: the 15 lights.
- **Issues:** **4 of this screen's lines (`l2width`, `l2height`, `l2total`, `l2ask`) have no clip**, so the voice switches to the browser's own voice mid-screen and the cue timing is estimated. The dashed radius is drawn along the diameter, on the rectangle/semicircle seam (`f.radius('rad',7,8,7,0)`, lengths.js:274), so it is hard to see as a radius. Drawing it at an angle into the semicircle would make it clearer. The teaching of the total height is passive.

## 7. len3: triangle + square + rectangle lengths (lengths.js:358)
- **Objective:** split a total height. Read a square's side across.
- **Maths:** given 16 total, 10 (left of the square), 8 (top of the rectangle). Find triangle height **6** = 16 − 10 and bottom **18** = 10 + 8.
- **Narration and cues:** (the figure and 3 lengths appear with no voice, about 5 s). `findLengths` (*missing*: the triangle's dotted height, then the "?"s). `tapBox`. `l3a` "16 − 10 = 6 cm" (*16*, *10* lit; *6*: the triangle is in focus). `l3sq` "The lower-left part is a square, so its bottom side is also 10 cm." (*square*: traced with ticks; *bottom side*: a 10 cm segment under the square; *10*). `l3rect` "The rectangle's top and bottom are the same length: 8 cm." (*top*: the 8 lights; *bottom*: the 8 cm label is **carried** down onto the bottom; *8*). `nextLen`. `l3b` "10 + 8 = 18 cm" (built in place, with the bottom traced).
- **Q1** [16, **6**, 10] cm. Distractors: total height, square side. Hint `hl3a`. onWrong: 16 and 10 lit.
- **Q2** [10, **18**, 24] cm. Distractors: 10 is the square's part only, 24 is 16 + 8. Hint `hl3b`. onWrong: the 10 and 8 segments lit.
- **Issues:** `l3rect` has **no clip**. `l3a` gives only arithmetic, with no words for why (the "total − square = triangle" reasoning). Q2's two parts (10 and 8) are already written on the bottom line before it is asked, so the question only checks addition. *Could add:* let the learner drag the 8 cm down instead of auto-carrying it. The 8×5 rectangle holds the top "8 cm" label (inside) and later the bottom "8 cm" segment label, which may be crowded. Check in a browser.

## 8. remove: composite by removal (lengths.js:489)
- **Objective:** a composite shape can be made by removing a shape.
- **Maths:** 20 × 14 rectangle with a 16 × 10 hole. No numbers are shown.
- **Narration and cues:** (the rectangle is drawn with no voice). `defRemove` (strip; *removing*: the inner dashed rectangle is traced; *one shape*: the inner rectangle lifts and flies off; *another*: the frame's rim glows). `alsoComposite` (*composite*: both outlines glow).
- **Learner does:** nothing. **Completion:** Continue.
- **Issues:** **fully passive**, while its counterpart (screen 4) has the learner drag. *Could add:* the learner drags the inner rectangle out.

## 9. len4: path lengths (lengths.js:541, continuous from 8)
- **Objective:** subtract a border width on both sides.
- **Maths:** given 20 m × 14 m and a 2 m path all round. Find lawn length **16** = 20 − 2 − 2 and width **10** = 14 − 2 − 2.
- **Narration and cues:** (the lawn fades in. 20 m, 14 m, the 2 m marker and the caption "2 m wide path all around" appear with no voice). `findLengths` (*missing*: the lawn's 2 "?" arrows). `tapBox`. `l4a` (*path*; *2*; *both sides*: the left and right bands; *20*; *minus 2* ×2: each band flashes; *16*). `nextLen`. `l4b` (*Remove*; *top*, *bottom*: bands; *14*; *minus 2* ×2; *10*).
- **Q1** [18, **16**, 22] m. Distractors: 18 = 20 − 2 (one side only), 22 = 20 + 2. Hint `hl4a`. onWrong: 20 lit, left/right bands blink.
- **Q2** [12, 14, **10**] m. Distractors: 12 = 14 − 2, 14 = outer width. Hint `hl4b`. onWrong: 14 lit, top/bottom bands blink.
- **Issues:** the second box is moved up 34 px "clear of the first box" (lengths.js:594), so the two boxes are crowded. Check in a browser.

## 10. len5: ring radii (lengths.js:618)
- **Objective:** radius from diameter. Inner radius = outer radius − ring width.
- **Maths:** given diameter 28 and ring width 4. Find R **14** = 28 ÷ 2 and r **10** = 14 − 4.
- **Narration and cues:** (the ring, 28 cm and 4 cm appear with no voice). `findLengths` (*missing*: the gold R at 30° and the green r at 215° are drawn). `tapBox`. `l5a` (*radius*; *diameter*: traced; *divided*: tick; *14*: both halves labelled). `nextLen`. `l5b` (*ring*: the 10→14 part of the big radius is traced, with "4"; *14*; *minus 4*; *10*: the inner part is traced, with "10").
- **Q1** [28, **14**, 56] cm. Distractors: **28 is the diameter used as the radius**, 56 is double the diameter. Hint `hl5a`. onWrong: 28 lit, horizontal diameter traced.
- **Q2** [**10**, 18, 24] cm. Distractors: 18 = 14 + 4, 24 = 28 − 4. Hint `hl5b`. onWrong: the 4 cm label pulses.
- **Issues:** the boxes are at fixed stage coordinates (lengths.js:649), so if the figure moves they will not move with it. R and r point in different directions, so "14 − 4 along one radius" is only shown after the answer. *Could add:* show the 4 cm on the same line as R before asking Q2.

## 11. area1: square + rectangle area (areas.js:94)
- **Objective:** area of a composite = sum of the parts' areas.
- **Maths:** square 8 × 8 = **64**, rectangle 10 × 6 = **60**, whole **124** cm².
- **Narration and cues:** interlude `learntComposite`, `nowArea`. (The figure and 5 lengths appear with no voice, about 6 s). `findArea` (*composite shape*: outline glow). The figure slides left and the panel opens. `qSquare` (*square*: the parts take their colours, the square is in focus, 8 and 8 lit). Then the row appears and the box glows. `w1sq` "8 × 8 = 64 cm²" (*8*: "= 8 × 8" is written beside). `qRect` (*rectangle*: focus, 10 and 6 lit). `w1rc`. `qWhole` (*whole shape*: unfocus, glow). `a1done` (*64*: flies from row 1, the square glows; *60*: flies from row 2; *124*: the shape fuses).
- **Q** square [16, **64**, 32]: side + side, perimeter. Rectangle [**60**, 32, 16]: perimeter, l + b. Whole [**124**, 144, 60]: 18 × 8 bounding box, only one part. Hints `hSquare`, `hRect`, `hAdd`. There are **no onWrong visuals** on any area row.
- **Issues:** `w1sq` and `w1rc` have **no clip** (browser voice). The working ("= 8 × 8") only appears after the answer, so the learner chooses before seeing the method.

## 12. area2: semicircle + rectangle area (areas.js:146)
- **Objective:** semicircle area = ½πr². Add it to the rectangle.
- **Maths:** π = 22/7. Semicircle ½ × 22/7 × 7 × 7 = **77**, rectangle 14 × 8 = **112**, whole **189** cm². The total height of 15 is shown but not needed.
- **Narration and cues:** (the figure, radius 7 cm, 8, 14 and 15 appear with no voice). `findArea`. Slide. `usePi227` (*Use*: the "Use π = 22/7" note slides in). `qSemi` (*semicircle*: colours, focus, 7 cm pulses). `w2semi` (*Half*). `qRect` (*rectangle*: 14 and 8 lit). `w2rc`. `qWhole`. `a2done` (*77*, *112* fly; *189*: the semicircle bobs and fuses).
- **Q** semicircle [154, **77**, 22]: 154 is the whole circle (½ forgotten), 22 is πr (half the circumference). Rectangle [**112**, 44, 22]: perimeter, l + b. Whole [**189**, 266, 210]: 266 = 154 + 112, 210 = 14 × 15.
- **Issues:** **the semicircle formula is never taught before this question.** It appears only in the hint `hSemi` after a wrong pick, and in the working after the answer. `w2semi` and `w2rc` have no clip.

## 13. area3: triangle + square + rectangle area (areas.js:208)
- **Objective:** split into 3 parts, including a triangle, and add.
- **Maths:** ½ × 10 × 6 = 30, 10 × 10 = 100, 8 × 5 = 40, total **170** cm².
- **Narration and cues:** (the figure, triangle height and 6 lengths appear with no voice, about 7 s). `findArea`. Slide. Then **one row with no voiced question**: "The area of the shape is [box]". After the answer, the lengths fade, the parts take their colours and move apart, and `a3done` plays: "Triangle, 30. Square, 100. Rectangle, 40. Together, 170 …" (*Triangle*: focus and "½ × 10 × 6" written; *30*: area label in the part; and likewise for the square and rectangle; *Together*: the parts return; *170*: outline glow and the lengths return).
- **Q** [**170**, 200, 288]. Distractors: 200 = triangle without ½, 288 = 18 × 16 bounding box. Hints `h3a` (split), then `h3b` (the three products). onWrong 1: the dashed split lines are drawn. onWrong 2: the parts take their colours.
- **Issues:** **a jump in difficulty.** It is the first triangle area, has 3 parts, and has a single question with no part rows, unlike screens 11, 12, 14 and 15. There is no spoken prompt. The real method (`h3b`) arrives only after the 2nd wrong pick, when one option is left, so the answer is forced. *Could add:* triangle, square and rectangle rows, then the total.

## 14. area4: path area (areas.js:307)
- **Objective:** area of a border = outer − inner.
- **Maths:** 20 × 14 = **280** m², 16 × 10 = **160** m², path **120** m².
- **Narration and cues:** (the figure, 20, 14, 2, 16 and 10 appear with no voice). `findPath` (*path*: the frame glows). Slide. `qBigRect` (*big rectangle*: the lawn is tinted as path, its edge dashed, the outline glows, 20 and 14 lit). `w4big`. `qSmallRect` (*smaller rectangle*: the lawn in purple, 16 and 10 lit). `w4small`. `liftLawn` (*lawn*: row 2 is renamed "lawn"; *Take it away*: the lawn lifts out; *path*: the frame glows gold). `qPath`. `a4done` (*280*, *160* fly; *120*: glow).
- **Q** big [**280**, 68, 34]: perimeter, l + b. Lawn [52, **160**, 26]: perimeter, l + b. Path [440, **120**, 160]: 440 = added instead of subtracted, 160 = the lawn's area.
- **Issues:** `w4big` and `w4small` have no clip. *Could add:* the learner drags the lawn out on "Take it away".

## 15. area5: ring area (areas.js:398)
- **Objective:** ring area = big circle − small circle.
- **Maths:** π = 3.14. 3.14 × 14² = **615.44**, 3.14 × 10² = **314**, ring **301.44** cm². These are exact to 2 decimal places, so no rounding is needed.
- **Narration and cues:** (the ring, R 14, r 10 and 4 cm appear with no voice). `findRing`. Slide. `usePi314` (*Use*: the note appears). `qBigCircle` (*big circle*: the disc is tinted as ring, dashed edge, 14 cm pulses). `w5big` (*3.14*). `qSmallCircle` (*small circle*). `w5small`. `liftDisc` (*Take*: the disc lifts out; *ring*: glow). `qRing`. `a5done`.
- **Q** big [**615.44**, 87.92, 2461.76]: 87.92 is the circumference 2πR, **2461.76 is π × 28² (diameter used as radius)**. Small [62.8, **314**, 31.4]: circumference, πr. Ring [929.44, 50.24, **301.44**]: 929.44 = added, 50.24 = π × 4².
- **Issues:** working out 3.14 × 196 in the head is heavy, so learners may choose by elimination. Nothing prompts estimation. `w5big` and `w5small` have no clip.

## 16. laser: cut the L (cut.js:56)
- **Objective:** a composite can be split into simple shapes in more than one way.
- **Maths:** L of 15 × 6 + 6 × 6. Given 6 (top), 6 (left) and 15 (bottom). The 12 total height is not shown.
- **Narration and cues:** `lookShape` (*this*: the L is drawn). (3 lengths appear with no voice). `joinPoints` "Join two glowing points to cut the shape." (*glowing points*: 3 points pop in and become tappable). If no cut yet, `cutHint` (*another*: the hand demonstrates corner → right). After a cut: laser, the pieces part and take colours, then `cutRS` (*rectangle*, *square*: names appear inside) or `cutRR` (*two*, *rectangles*). Rejoin. `tryOther`.
- **Learner does:** drags between 2 points, or taps one and then another.
- **Wrong:** right ↔ bottom draws a red laser and Swifty says `badCut` "That cut doesn't make simple shapes. Start from the inner corner." Repeating the first cut gives "Not quite. Now try the other cut."
- **Idle hint:** the hand shows the needed cut.
- **Completion:** both cuts, then Continue.
- **Issues:** with 3 points, 2 of the 3 possible pairs are correct, so there is little to discover. The "square" claim needs the 12 cm height, which is not shown. The cut-point controls are explained only by voice.

## 17. twoWays: area by two cuts (cut.js:258)
- **Objective:** different decompositions give the same total area.
- **Maths:** cut across: 6 × 6 = **36** + 15 × 6 = **90** = 126. Cut down: 9 × 6 = **54** + 6 × 12 = **72** = 126. The right figure shows 9, 6 and 12 as given.
- **Narration and cues:** `twoWays` (*two*: "Cut across" slides in; *ways*: "Cut down" appears dimmed). `tapShape` (*shape*: the pieces become glowing tap targets). Tapping a piece lights its sides gold, focuses it, plays `qSquare`/`qRect`/`qRect1`/`qRect2` (the piece glows on its word), and brings in a row and dropdown, then "= l × w". Then `t126a` "36 + 90 = 126 cm²" is written piece by piece on its words. The right figure follows with `t126b`. `bothSame` (*Both ways*: totals glow; *same*: "=" and green; *area*: both shapes become whole again).
- **Q** square [24, **36**, 12]: perimeter, side + side. Rectangle [42, 21, **90**]. Rect 1 [30, 15, **54**]. Rect 2 [**72**, 36, 18]: 36 is the perimeter, and is also the square's answer on the left. Hints `hSquare` / `hRect`. No onWrong visuals.
- **Issues:** **the totals are told, not asked**, so the key insight (126 = 126) is passive. *Could add:* a total row for each way. Tapping any piece at any time pulses it, which is never explained. The 9 cm (15 − 6) is given rather than derived.

## 18. final: parallelogram + semicircle (cut.js:435)
- **Objective:** transfer the method: parallelogram area (b × h) + semicircle on the top side.
- **Maths:** base 14, height 10, so 140. The top side is 14 (opposite sides are equal), so r = 7 and the semicircle is ½ × 22/7 × 49 = 77. Total **217** cm².
- **Narration and cues:** `findArea` (*this*: the figure is drawn). (10 cm height and 14 cm base appear with no voice). `finalNote` "The top of the parallelogram is the diameter of the semicircle." The spoken version adds "Use pi equals 22 over 7" (*top*: the top edge is traced; *diameter*: it flashes; *semicircle*: glow; *Use*: the π note). The text "The area of the shape is" appears with **no voice**. Then 3 big buttons.
- **Q** [294, **217**, 147]. Distractors: 294 = 140 + 154 (whole circle), 147 = 70 + 77 (parallelogram as ½bh). Hints `hFinal1`, `hFinal2`. onWrong 1: the join line is drawn. onWrong 2: the parts take their colours.
- **After the right answer:** `excellent`. The semicircle lifts. `finalPar` (*Parallelogram*: focus; *14*: base traced; *times 10*: height pulses; *140*). `finalSemi` (*Half*, *times 22*, first *times 7*: the radius is drawn with "7 cm"; *77*). `finalTotal` (*140*: the semicircle settles; *217*: glow). Then Finish.
- **Issues:** **the top = 14 cm (opposite sides of a parallelogram are equal) and r = 7 are never stated or asked before the question.** The radius appears only in the working. The question is a single 3-way choice, guessable by elimination. *Could add:* ask for the radius first, then part rows.

## 19. complete (cut.js:546)
- **Purpose:** summary and celebration. **Objective:** state the rule: add the areas of joined shapes, subtract the areas of removed ones.
- **Narration:** `complete` (voice only) "Fusion complete! You can now find the area of composite shapes." (*You*: the subtitle appears). `takeaway` (voice only) "Remember. Add the areas of joined shapes. Subtract the area of removed shapes." (*Add*: takeaway 1 is lit and the house's join lines are drawn; *Subtract*: takeaway 2 is lit).
- **Animation:** platform, the house drawn, glow, confetti pop, Swifty celebrates. Then "Hear it again" (replays `takeaway`) and Play again.
- **Issues:** "Subtract" has no picture (no path or ring is shown). There is no record of performance in HEAD (the working tree adds Portal energy). "Hear it again" is the only replay in the whole lesson.

---

## Issues across all screens (summary)

| # | Issue | Where |
|---|---|---|
| 1 | 13 narration keys have no clip and no cue table, so the browser voice takes over mid-lesson and the cue timing is estimated. | 6, 7, 11, 12, 14, 15 |
| 2 | Formulas needed later are not taught before they are asked: the semicircle (½πr²) and "opposite sides of a parallelogram are equal". | 12, 18 |
| 3 | The hardest items are single questions with no part rows and no spoken prompt. The real method hint arrives only when the answer is already forced. | 13, 18 |
| 4 | 3 options with strike-out means the answer is forced after 2 wrong picks. Length answers are the 2nd option in 8 of 10 questions. | all questions |
| 5 | Silent openings (given lengths appear for 4 to 7 s with no voice), against the "nothing appears before it is spoken of" rule. | 5, 7, 9, 10, 11 to 16, 18 |
| 6 | Long passive stretches: the formulas showcase (about 45 s), the removal definition, the told totals on screen 17, and the area3 and final explanations. | 3, 8, 17, 13, 18 |
| 7 | No pause, no replay of the current line, no mute (HEAD). Next skips unanswered questions without warning. | global |
| 8 | Two forward controls (Next in the top bar and the icon-only Continue) shown and hinted together. | 3, every screen end |
| 9 | Area rows have no onWrong visual, only voice, unlike the length questions. | 11, 12, 14, 15, 17 |
| 10 | Layout to verify in a browser: the radius drawn on the seam (6), the crowded rectangle labels (7), the two lawn boxes (9), and the fixed-position ring boxes (10). | 6, 7, 9, 10 |
