# Shape Fusion: independent maths check

**Command:** `node tools/check_math.mjs` (Node 18 or later, no dependencies). It exits with **0** when nothing FAILs and **1** otherwise.
**Result (2026-12-09, working tree):** **PASS 220, FAIL 0, WARN 1, INFO 4.** Exit code 0.

## What is checked, and how

The checker is independent: it never reads an answer string as the truth.

1. **Figure data.** `js/lesson.js` runs in a sandbox. Each part of each figure records its primitives (`rect`, `poly`, `semi`, `circle`, in cm or m). Paths are built by the same rules as `js/geo.js` (`Fig.X/Y/poly/rect/semi/circle`). Five source checks fail if geo.js stops drawing them that way: y flipped, rect corners, semicircle = upper half, circle = two half arcs, and fill-rule even-odd.
2. **Lengths.** Every given and missing length is derived from those primitives:
   - square 8 = 8, bottom 8 + 10 = 18;
   - radius 14 ÷ 2 = 7, total height 8 + 7 = 15, rectangle height 15 − 7 = 8;
   - triangle height 16 − 10 = 6, bottom 10 + 8 = 18;
   - path width 2 on all four sides, lawn 20 − 2 − 2 = 16 and 14 − 2 − 2 = 10;
   - ring R = 28 ÷ 2 = 14, ring width 4, r = 14 − 4 = 10;
   - parallelogram base 14, height 10, top 14 (opposite sides equal), semicircle centred on the top with r = 7.
3. **The L shape's two cuts.** The LCUT polygon is clipped at y = 6 (cut across) and at x = 9 (cut down), using Sutherland–Hodgman with the zero-width spikes removed. Each piece is a true rectangle:
   - **cut across:** 15 × 6 = 90 and 6 × 6 = 36, total **126**;
   - **cut down:** 9 × 6 = 54 and 6 × 12 = 72, total **126**;
   - both totals equal the polygon's own area, 126.

   The rectangles in `js/scenes/cut.js` (laser `PIECES` and twoWays) match the clipped pieces. The third pair of points (right ↔ bottom) is a diagonal.
4. **Tiling.** For each figure, the parts' exact areas (Green's theorem, arcs done analytically) add up to the outline's exact area. A grid of 14,000 to 78,000 sample points per figure finds **no overlap, no gap and no spill**. For PATH and RING, the removed part (lawn, small circle) lies inside the outer shape and outside the composite, and composite + removed = outer shape (280 = 120 + 160; π·196 = π·96 + π·100). So "add the parts" and "take a part away" are valid for every figure.
5. **Questions.** There are 28 in all: 10 lengths, 13 area rows, 4 twoWays, 1 final. Options and the marked answer are hard-coded from the scenes. Each question is then *found* in its scene source by a regex over the exact option list and answer, so the reported file:line is live and any change to a scene is caught. Each question checks:
   - the marked answer equals the independent value, with exact fractions (BigInt), under the screen's stated π;
   - the units (cm, m, cm², m²);
   - the answer is among the options, and exactly one option is correct;
   - the working shown or said evaluates to the answer;
   - each distractor equals a named misconception (WARN if none does).
6. **π conventions.** area2: 22/7. area5: 3.14. final: 22/7. Each is stated by an on-screen note and a voice line *before* the first π question. With r = 7, 22/7 gives whole numbers (77). The 3.14 answers are exact to 2 decimal places (615.44, 314, 301.44), so **no rounding is used anywhere**. True-π values are reported for reference.
7. **Dimension labels.** Every labelled `dimH` / `dimV` in the scenes spans exactly its label (42 arrows), and every radius, height or width label sits beside a mark of that length (10 marks).
8. **Narration maths.** All 53 equations in `js/vo_lines.js` were checked, in captions and in spoken text. Spoken text is converted back to symbols ("half", "times", "divided by", "22 over 7", "equals", "is"). For each line with a `say`, the caption and the voice use the same numbers and the same units.

## Results summary

| Area | Result |
|---|---|
| Missing lengths (10) | All correct. |
| Component areas (12 rows) | All correct. |
| Totals, add and subtract (6) | All correct: 124, 189, 170, 120, 301.44, 217. |
| Two cut methods | 36 + 90 = 126 = 54 + 72, confirmed from the figure data. |
| Answer among options, exactly one correct | 28 / 28 |
| Distractors explained by a misconception | 56 / 56 |
| Units | All consistent: cm / cm² everywhere except screens 9 and 14 (path), which use m / m². |
| Tiling, all 7 figures | No overlap or gap. Exact areas agree to 1e-6. |
| Dimension labels | 52 / 52 |
| Narration equations | 53 / 53. Caption and voice agree on numbers and units. |

**No mathematical discrepancy was found.** Every answer, working line, label, hint formula and spoken equation is correct.

## Questionable items (not wrong, worth a look)

| # | Item | Where |
|---|---|---|
| 1 | **Answer position.** In 8 of the 10 length questions the answer is the 2nd option (positions 2,2,2,2,2,2,2,3,2,1). Combined with strike-out (3 options, so the answer is forced after 2 misses), the pattern is guessable. | js/scenes/lengths.js:225–674 |
| 2 | **Weak distractor "1 cm"** for the rectangle's height (15 − 14: width taken from height). It mixes a vertical and a horizontal length, so few learners would choose it. "7 cm" (the radius itself) or "22 cm" (15 + 7) would test the actual idea. | js/scenes/lengths.js:333 |
| 3 | **Repeated value inside one screen.** "22 cm²" is a distractor for both the semicircle (πr) and the rectangle (l + b) on screen 12. "36 cm²" is the square's *answer* on the left of screen 17 and a distractor (perimeter) for rectangle 2 on the right. Neither is wrong, but a learner may pick from memory. | js/scenes/areas.js:174, 181; js/scenes/cut.js:339, 342 |
| 4 | **A needed length is never shown or asked.** On screen 18 the semicircle's diameter is the parallelogram's *top*, and the top is labelled nowhere. Only the base 14 cm is shown, and "opposite sides of a parallelogram are equal" is never said. r = 7 first appears in the working *after* the answer. | js/scenes/cut.js:440–470 |
| 5 | **A needed length is never shown.** On screen 16 the upper piece is called a "square", but its height (12 − 6) is not on the figure. Only the top 6, left 6 and bottom 15 are shown. Screen 17's left figure shows only the square's top 6 cm. | js/scenes/cut.js:61, 278 |
| 6 | **Hint timing.** On screen 13 the method hint `h3b` (½ × 10 × 6, 10 × 10, 8 × 5) arrives with the 2nd wrong pick, when one option is left. Screen 18 does the same with `hFinal2`. | js/scenes/areas.js:229; js/scenes/cut.js:470 |
| 7 | **Formula taught only by its hint.** ½ × π × r² (semicircle) is not in the formulas recap (screen 3). It is first met in the hint `hSemi` or in the working after the answer. | js/scenes/warmup.js:35–41; js/scenes/areas.js:174 |
| 8 | **True π vs the convention.** 77 vs 76.97; 615.44 vs 615.75; 314 vs 314.16; 301.44 vs 301.59; 189 vs 188.97; 217 vs 216.97. Fine, because each screen states its π, but no screen says that the answers are approximate. | areas.js:166, 423; cut.js:459 |

## Output

```
$ node tools/check_math.mjs
STATUS GROUP       CHECK — DETAIL
----------------------------------------------------------------------------------------------------
PASS   source      geo.js: Fig.Y flips y (oy - y*u)
PASS   source      geo.js: rect = poly of 4 corners from (x, y) up and right
PASS   source      geo.js: semi = upper half (arc sweep 1 from left end to right end)
PASS   source      geo.js: circle = two half arcs
PASS   source      geo.js: parts filled with fill-rule evenodd (holes are holes)
PASS   lengths     L1: the "square" part is a square (8 × 8) — 8 × 8
PASS   lengths     L1: rectangle sits flush on the square's right side — rect x = 8
PASS   lengths     L1: left side = square side = 8 cm — 8
PASS   lengths     L1: bottom = 8 + 10 = 18 cm — 18
PASS   lengths     SEMI: semicircle diameter = rectangle top (14 cm) — diameter 14, centre (7, 8)
PASS   lengths     SEMI: radius = 14 ÷ 2 = 7 cm
PASS   lengths     SEMI: total height = 8 + 7 = 15 cm (outline extent) — 15
PASS   lengths     SEMI: rectangle height = 15 − 7 = 8 cm
PASS   lengths     HOUSE: square is 10 × 10 and the triangle's base is its top (10 cm)
PASS   lengths     HOUSE: total height 16 cm; triangle height = 16 − 10 = 6 cm — total 16, h 6
PASS   lengths     HOUSE: rectangle is 8 × 5 on the square's right
PASS   lengths     HOUSE: bottom = 10 + 8 = 18 cm
PASS   lengths     PATH: path is 2 m wide on all four sides — {"left":2,"right":2,"bottom":2,"top":2}
PASS   lengths     PATH: lawn length = 20 − 2 − 2 = 16 m
PASS   lengths     PATH: lawn width = 14 − 2 − 2 = 10 m
PASS   lengths     PATH: the lawn part is exactly the hole in the path
PASS   lengths     RING: circles are concentric
PASS   lengths     RING: big radius = 28 ÷ 2 = 14 cm
PASS   lengths     RING: ring is 4 cm wide; small radius = 14 − 4 = 10 cm
PASS   lengths     FINAL: parallelogram base 14, height 10, top 14 (opposite sides equal) — {"base":14,"h":10,"top":14,"slant":4,"r":7}
PASS   lengths     FINAL: semicircle sits on the top side (diameter 14, radius 7, centred)
PASS   lengths     LCUT: outline area 15 × 6 + 6 × 6 = 126 cm² — 126
PASS   cuts        Cut across (inner corner → right side): rectangle 15 × 6 + square 6 × 6 — 15×6=90 + 6×6=36
PASS   cuts        Cut across total: 90 + 36 = 126 cm²
PASS   cuts        Cut down (inner corner → bottom): rectangles 9 × 6 + 6 × 12 — 9×6=54 + 6×12=72
PASS   cuts        Cut down total: 54 + 72 = 126 cm²
PASS   cuts        Right point (15,6) ↔ bottom point (9,0) is a diagonal (rejected as "badCut")
PASS   cuts        cut.js piece rectangles (laser PIECES and twoWays) match the clipped L — rc[0,0,15,6] sq[9,6,6,6] r1[0,0,9,6] r2[9,0,6,12] sq[9,6,6,6] rc[0,0,15,6] r1[0,0,9,6] r2[9,0,6,12]
PASS   tiling      L1: area(parts kept) = area(outline) — 124.0000 vs 124.0000
PASS   tiling      L1: parts do not overlap (14400 sample points) — overlap 0
PASS   tiling      L1: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   tiling      SEMI: area(parts kept) = area(outline) — 188.9690 vs 188.9690
PASS   tiling      SEMI: parts do not overlap (21000 sample points) — overlap 0
PASS   tiling      SEMI: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   tiling      HOUSE: area(parts kept) = area(outline) — 170.0000 vs 170.0000
PASS   tiling      HOUSE: parts do not overlap (28800 sample points) — overlap 0
PASS   tiling      HOUSE: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   tiling      PATH: area(parts kept) = area(outline) — 120.0000 vs 120.0000
PASS   tiling      PATH: area(composite) + area(removed part) = area(outer shape) — 280.0000 vs 280.0000
PASS   tiling      PATH: parts do not overlap (28000 sample points) — overlap 0
PASS   tiling      PATH: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   tiling      PATH: removed part lies inside the outer shape and outside the composite — overlap 0, outside 0
PASS   tiling      RING: area(parts kept) = area(outline) — 301.5929 vs 301.5929
PASS   tiling      RING: area(composite) + area(removed part) = area(outer shape) — 615.7522 vs 615.7522
PASS   tiling      RING: parts do not overlap (78400 sample points) — overlap 0
PASS   tiling      RING: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   tiling      RING: removed part lies inside the outer shape and outside the composite — overlap 0, outside 0
PASS   tiling      LCUT: area(parts kept) = area(outline) — 126.0000 vs 126.0000
PASS   tiling      LCUT: parts do not overlap (18000 sample points) — overlap 0
PASS   tiling      LCUT: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   tiling      FINAL: area(parts kept) = area(outline) — 216.9690 vs 216.9690
PASS   tiling      FINAL: parts do not overlap (30600 sample points) — overlap 0
PASS   tiling      FINAL: parts cover the outline, nothing spills outside — gap 0, spill 0
PASS   areas       L1 outline area = 64 + 60 = 124 — 124
PASS   areas       SEMI outline area = 112 + ½πr² (true π) — 188.9690
PASS   areas       HOUSE outline area = 30 + 100 + 40 = 170 — 170
PASS   areas       PATH outline area = 280 − 160 = 120 — 120
PASS   areas       RING outline area = π(14² − 10²) (true π) — 301.5929
PASS   areas       FINAL outline area = 140 + ½πr² (true π) — 216.9690
PASS   areas       LCUT outline area = 126 — 126
PASS   cuts        twoWays: 36 + 90 = 126 = 54 + 72 = area of the L (lesson.js)
PASS   questions   Q01 5 len1: left side (square) [6 cm | 8 cm | 10 cm] → 8 cm — js/scenes/lengths.js:225 | in source, answer = independent value 8 cm, units cm, answer among options, exactly one option correct (1 found)
PASS   distractors Q01 5 len1: left side (square) — 6 cm = rectangle height used, 10 cm = rectangle length used
PASS   questions   Q02 5 len1: bottom [10 cm | 18 cm | 16 cm] → 18 cm — js/scenes/lengths.js:247 | in source, answer = independent value 18 cm, units cm, answer among options, exactly one option correct (1 found), working 8 + 10 = 18
PASS   distractors Q02 5 len1: bottom — 10 cm = only the rectangle's 10 cm, 16 cm = rectangle length + height (10 + 6), or 8 + 8
PASS   questions   Q03 6 len2: radius of semicircle [14 cm | 7 cm | 15 cm] → 7 cm — js/scenes/lengths.js:306 | in source, answer = independent value 7 cm, units cm, answer among options, exactly one option correct (1 found), working 14 ÷ 2 = 7
PASS   distractors Q03 6 len2: radius of semicircle — 14 cm = diameter used as radius, 15 cm = total height used
PASS   questions   Q04 6 len2: height of rectangle [15 cm | 8 cm | 1 cm] → 8 cm — js/scenes/lengths.js:333 | in source, answer = independent value 8 cm, units cm, answer among options, exactly one option correct (1 found), working 15 − 7 = 8
PASS   distractors Q04 6 len2: height of rectangle — 15 cm = total height not reduced, 1 cm = width taken from height (15 − 14)
PASS   questions   Q05 7 len3: height of triangle [16 cm | 6 cm | 10 cm] → 6 cm — js/scenes/lengths.js:398 | in source, answer = independent value 6 cm, units cm, answer among options, exactly one option correct (1 found), working 16 − 10 = 6
PASS   distractors Q05 7 len3: height of triangle — 16 cm = total height used, 10 cm = square side used
PASS   questions   Q06 7 len3: bottom [10 cm | 18 cm | 24 cm] → 18 cm — js/scenes/lengths.js:469 | in source, answer = independent value 18 cm, units cm, answer among options, exactly one option correct (1 found), working 10 + 8 = 18
PASS   distractors Q06 7 len3: bottom — 10 cm = square's bottom only, 24 cm = total height + 8 (16 + 8)
PASS   questions   Q07 9 len4: lawn length [18 m | 16 m | 22 m] → 16 m — js/scenes/lengths.js:571 | in source, answer = independent value 16 m, units m, answer among options, exactly one option correct (1 found), working 20 − 2 − 2 = 16
PASS   distractors Q07 9 len4: lawn length — 18 m = path removed on one side only (20 − 2), 22 m = path added (20 + 2)
PASS   questions   Q08 9 len4: lawn width [12 m | 14 m | 10 m] → 10 m — js/scenes/lengths.js:595 | in source, answer = independent value 10 m, units m, answer among options, exactly one option correct (1 found), working 14 − 2 − 2 = 10
PASS   distractors Q08 9 len4: lawn width — 12 m = path removed once (14 − 2), 14 m = outer width used
PASS   questions   Q09 10 len5: big radius [28 cm | 14 cm | 56 cm] → 14 cm — js/scenes/lengths.js:650 | in source, answer = independent value 14 cm, units cm, answer among options, exactly one option correct (1 found), working 28 ÷ 2 = 14
PASS   distractors Q09 10 len5: big radius — 28 cm = diameter used as radius, 56 cm = diameter doubled
PASS   questions   Q10 10 len5: small radius [10 cm | 18 cm | 24 cm] → 10 cm — js/scenes/lengths.js:674 | in source, answer = independent value 10 cm, units cm, answer among options, exactly one option correct (1 found), working 14 − 4 = 10
PASS   distractors Q10 10 len5: small radius — 18 cm = ring width added (14 + 4), 24 cm = ring width taken from the diameter (28 − 4)
PASS   questions   Q11 11 area1: square [16 cm² | 64 cm² | 32 cm²] → 64 cm² — js/scenes/areas.js:117 | in source, answer = independent value 64 cm², units cm², answer among options, exactly one option correct (1 found), working 8 × 8 = 64
PASS   distractors Q11 11 area1: square — 16 cm² = side + side, 32 cm² = perimeter 4 × side
PASS   questions   Q12 11 area1: rectangle [60 cm² | 32 cm² | 16 cm²] → 60 cm² — js/scenes/areas.js:125 | in source, answer = independent value 60 cm², units cm², answer among options, exactly one option correct (1 found), working 10 × 6 = 60
PASS   distractors Q12 11 area1: rectangle — 32 cm² = perimeter 2(l + b), 16 cm² = l + b
PASS   questions   Q13 11 area1: whole shape [124 cm² | 144 cm² | 60 cm²] → 124 cm² — js/scenes/areas.js:132 | in source, answer = independent value 124 cm², units cm², answer among options, exactly one option correct (1 found), working 64 + 60 = 124
PASS   distractors Q13 11 area1: whole shape — 144 cm² = bounding rectangle 18 × 8, 60 cm² = one part only (the rectangle)
PASS   questions   Q14 12 area2: semicircle (π = 22/7) [154 cm² | 77 cm² | 22 cm²] → 77 cm² — js/scenes/areas.js:174 | in source, answer = independent value 77 cm² (π = 22/7), units cm², answer among options, exactly one option correct (1 found), working ½ × 22/7 × 7 × 7 = 77
PASS   distractors Q14 12 area2: semicircle (π = 22/7) — 154 cm² = whole circle (½ forgotten), 22 cm² = half the circumference, πr
PASS   questions   Q15 12 area2: rectangle [112 cm² | 44 cm² | 22 cm²] → 112 cm² — js/scenes/areas.js:181 | in source, answer = independent value 112 cm², units cm², answer among options, exactly one option correct (1 found), working 14 × 8 = 112
PASS   distractors Q15 12 area2: rectangle — 44 cm² = perimeter 2(l + b), 22 cm² = l + b
PASS   questions   Q16 12 area2: whole shape [189 cm² | 266 cm² | 210 cm²] → 189 cm² — js/scenes/areas.js:188 | in source, answer = independent value 189 cm² (π = 22/7), units cm², answer among options, exactly one option correct (1 found), working 77 + 112 = 189
PASS   distractors Q16 12 area2: whole shape — 266 cm² = whole circle + rectangle (154 + 112), 210 cm² = bounding rectangle 14 × 15
PASS   questions   Q17 13 area3: whole shape (triangle + square + rectangle) [170 cm² | 200 cm² | 288 cm²] → 170 cm² — js/scenes/areas.js:229 | in source, answer = independent value 170 cm², units cm², answer among options, exactly one option correct (1 found), working ½ × 10 × 6 + 10 × 10 + 8 × 5 = 170
PASS   distractors Q17 13 area3: whole shape (triangle + square + rectangle) — 200 cm² = triangle without ½ (60 + 100 + 40), 288 cm² = bounding rectangle 18 × 16
PASS   questions   Q18 14 area4: big rectangle [280 m² | 68 m² | 34 m²] → 280 m² — js/scenes/areas.js:338 | in source, answer = independent value 280 m², units m², answer among options, exactly one option correct (1 found), working 20 × 14 = 280
PASS   distractors Q18 14 area4: big rectangle — 68 m² = perimeter 2(l + b), 34 m² = l + b
PASS   questions   Q19 14 area4: smaller rectangle (lawn) [52 m² | 160 m² | 26 m²] → 160 m² — js/scenes/areas.js:347 | in source, answer = independent value 160 m², units m², answer among options, exactly one option correct (1 found), working 16 × 10 = 160
PASS   distractors Q19 14 area4: smaller rectangle (lawn) — 52 m² = perimeter 2(l + b), 26 m² = l + b
PASS   questions   Q20 14 area4: path [440 m² | 120 m² | 160 m²] → 120 m² — js/scenes/areas.js:384 | in source, answer = independent value 120 m², units m², answer among options, exactly one option correct (1 found), working 280 − 160 = 120
PASS   distractors Q20 14 area4: path — 440 m² = added instead of subtracted, 160 m² = the lawn's area given instead
PASS   questions   Q21 15 area5: big circle (π = 3.14) [615.44 cm² | 87.92 cm² | 2461.76 cm²] → 615.44 cm² — js/scenes/areas.js:437 | in source, answer = independent value 615.44 cm² (π = 3.14), units cm², answer among options, exactly one option correct (1 found), working 3.14 × 14 × 14 = 615.44
PASS   distractors Q21 15 area5: big circle (π = 3.14) — 87.92 cm² = circumference 2πR, 2461.76 cm² = diameter used as radius, π × 28²
PASS   questions   Q22 15 area5: small circle (π = 3.14) [62.8 cm² | 314 cm² | 31.4 cm²] → 314 cm² — js/scenes/areas.js:445 | in source, answer = independent value 314 cm² (π = 3.14), units cm², answer among options, exactly one option correct (1 found), working 3.14 × 10 × 10 = 314
PASS   distractors Q22 15 area5: small circle (π = 3.14) — 62.8 cm² = circumference 2πr, 31.4 cm² = πr (radius not squared)
PASS   questions   Q23 15 area5: ring (π = 3.14) [929.44 cm² | 50.24 cm² | 301.44 cm²] → 301.44 cm² — js/scenes/areas.js:473 | in source, answer = independent value 301.44 cm² (π = 3.14), units cm², answer among options, exactly one option correct (1 found), working 615.44 − 314 = 301.44
PASS   distractors Q23 15 area5: ring (π = 3.14) — 929.44 cm² = added instead of subtracted, 50.24 cm² = ring width used as a radius, π × 4²
PASS   questions   Q24 17 twoWays: cut across: square [24 cm² | 36 cm² | 12 cm²] → 36 cm² — js/scenes/cut.js:339 | in source, answer = independent value 36 cm², units cm², answer among options, exactly one option correct (1 found), working 6 × 6 = 36
PASS   distractors Q24 17 twoWays: cut across: square — 24 cm² = perimeter 4 × side, 12 cm² = side + side
PASS   questions   Q25 17 twoWays: cut across: rectangle [42 cm² | 21 cm² | 90 cm²] → 90 cm² — js/scenes/cut.js:340 | in source, answer = independent value 90 cm², units cm², answer among options, exactly one option correct (1 found), working 15 × 6 = 90
PASS   distractors Q25 17 twoWays: cut across: rectangle — 42 cm² = perimeter 2(l + b), 21 cm² = l + b
PASS   questions   Q26 17 twoWays: cut down: rectangle 1 [30 cm² | 15 cm² | 54 cm²] → 54 cm² — js/scenes/cut.js:341 | in source, answer = independent value 54 cm², units cm², answer among options, exactly one option correct (1 found), working 9 × 6 = 54
PASS   distractors Q26 17 twoWays: cut down: rectangle 1 — 30 cm² = perimeter 2(l + b), 15 cm² = l + b
PASS   questions   Q27 17 twoWays: cut down: rectangle 2 [72 cm² | 36 cm² | 18 cm²] → 72 cm² — js/scenes/cut.js:342 | in source, answer = independent value 72 cm², units cm², answer among options, exactly one option correct (1 found), working 6 × 12 = 72
PASS   distractors Q27 17 twoWays: cut down: rectangle 2 — 36 cm² = perimeter 2(l + b), 18 cm² = l + b
PASS   questions   Q28 18 final: whole shape (π = 22/7) [294 cm² | 217 cm² | 147 cm²] → 217 cm² — js/scenes/cut.js:470 | in source, answer = independent value 217 cm² (π = 22/7), units cm², answer among options, exactly one option correct (1 found), working 14 × 10 + ½ × 22/7 × 7 × 7 = 217
PASS   distractors Q28 18 final: whole shape (π = 22/7) — 294 cm² = whole circle (½ forgotten): 140 + 154, 147 cm² = parallelogram as ½ × b × h: 70 + 77
WARN   distractors Answer position varies across the 10 length questions — answer is the 2nd option in 8 of 10 (positions 2,2,2,2,2,2,2,3,2,1)
INFO   distractors Answer positions, all 28 questions (1 = first) — 2,2,2,2,2,2,2,3,2,1,2,1,1,2,1,1,1,1,2,2,1,2,3,2,3,3,1,2
PASS   pi          area2 states "Use π = 22/7" — js/scenes/areas.js:166
PASS   pi          area5 states "Use π = 3.14" — js/scenes/areas.js:423
PASS   pi          final states "Use π = 22/7" — js/scenes/cut.js:459
PASS   pi          22/7 with r = 7 gives a whole number: ½ × 22/7 × 49 = 77 (no rounding)
PASS   pi          3.14 answers are exact to 2 d.p. (no rounding): 615.44, 314, 301.44
PASS   pi          ring two ways agree: 3.14 × (14² − 10²) = 615.44 − 314
INFO   pi          true-π values (for reference) — semicircle r7 76.97 (lesson 77); big circle 615.75 (615.44); small 314.16 (314); ring 301.59 (301.44); area2 total 188.97 (189); final 216.97 (217)
INFO   pi          π conventions by screen — 3 formulas (π × radius², no value); 12 area2: 22/7; 15 area5: 3.14; 18 final: 22/7. Each is announced (note + voice line) before it is needed.
PASS   dims        lengths.js:203 dimH 't8' labelled "8 cm" — arrow spans 8
PASS   dims        lengths.js:204 dimH 't10' labelled "10 cm" — arrow spans 10
PASS   dims        lengths.js:205 dimV 'r6' labelled "6 cm" — arrow spans 6
PASS   dims        lengths.js:272 dimV 't15' labelled "15 cm" — arrow spans 15
PASS   dims        lengths.js:273 dimH 'b14' labelled "14 cm" — arrow spans 14
PASS   dims        lengths.js:363 dimV 'r16' labelled "16 cm" — arrow spans 16
PASS   dims        lengths.js:364 dimV 'l10' labelled "10 cm" — arrow spans 10
PASS   dims        lengths.js:365 dimH 't8' labelled "8 cm" — arrow spans 8
PASS   dims        lengths.js:376 dimH 'sq10' labelled "10 cm" — arrow spans 10
PASS   dims        lengths.js:377 dimH 'seg8' labelled "8 cm" — arrow spans 8
PASS   dims        lengths.js:547 dimH 't20' labelled "20 m" — arrow spans 20
PASS   dims        lengths.js:548 dimV 'r14' labelled "14 m" — arrow spans 14
PASS   dims        lengths.js:624 dimV 'd28' labelled "28 cm" — arrow spans 28
PASS   dims        areas.js:100 dimH 't8' labelled "8 cm" — arrow spans 8
PASS   dims        areas.js:100 dimH 't10' labelled "10 cm" — arrow spans 10
PASS   dims        areas.js:101 dimV 'r6' labelled "6 cm" — arrow spans 6
PASS   dims        areas.js:101 dimV 'l8' labelled "8 cm" — arrow spans 8
PASS   dims        areas.js:101 dimH 'b18' labelled "18 cm" — arrow spans 18
PASS   dims        areas.js:153 dimV 'l8' labelled "8 cm" — arrow spans 8
PASS   dims        areas.js:153 dimH 'b14' labelled "14 cm" — arrow spans 14
PASS   dims        areas.js:154 dimV 'r15' labelled "15 cm" — arrow spans 15
PASS   dims        areas.js:212 dimV 'l6' labelled "6 cm" — arrow spans 6
PASS   dims        areas.js:212 dimV 'l10' labelled "10 cm" — arrow spans 10
PASS   dims        areas.js:213 dimH 't8' labelled "8 cm" — arrow spans 8
PASS   dims        areas.js:213 dimV 'i5' labelled "5 cm" — arrow spans 5
PASS   dims        areas.js:214 dimV 'r16' labelled "16 cm" — arrow spans 16
PASS   dims        areas.js:214 dimH 'b18' labelled "18 cm" — arrow spans 18
PASS   dims        areas.js:311 dimH 't20' labelled "20 m" — arrow spans 20
PASS   dims        areas.js:311 dimV 'r14' labelled "14 m" — arrow spans 14
PASS   dims        areas.js:312 dimH 'il' labelled "16 m" — arrow spans 16
PASS   dims        areas.js:312 dimV 'iw' labelled "10 m" — arrow spans 10
PASS   dims        cut.js:61 dimH 't6' labelled "6 cm" — arrow spans 6
PASS   dims        cut.js:61 dimV 'l6' labelled "6 cm" — arrow spans 6
PASS   dims        cut.js:61 dimH 'b15' labelled "15 cm" — arrow spans 15
PASS   dims        cut.js:278 dimH 't6' labelled "6 cm" — arrow spans 6
PASS   dims        cut.js:278 dimV 'l6' labelled "6 cm" — arrow spans 6
PASS   dims        cut.js:278 dimH 'b15' labelled "15 cm" — arrow spans 15
PASS   dims        cut.js:279 dimV 'l6' labelled "6 cm" — arrow spans 6
PASS   dims        cut.js:279 dimH 'b9' labelled "9 cm" — arrow spans 9
PASS   dims        cut.js:279 dimH 'b6' labelled "6 cm" — arrow spans 6
PASS   dims        cut.js:279 dimV 'r12' labelled "12 cm" — arrow spans 12
PASS   dims        cut.js:442 dimH 'b14' labelled "14 cm" — arrow spans 14
PASS   dims        len2 radius label (after "14 ÷ 2"): mark and label present, mark measures 7 — js/scenes/lengths.js
PASS   dims        len5 ring width 4 cm: mark and label present, mark measures 4 — js/scenes/lengths.js
PASS   dims        len4 path width 2 m: mark and label present, mark measures 2 — js/scenes/lengths.js
PASS   dims        area2 radius 7 cm: mark and label present, mark measures 7 — js/scenes/areas.js
PASS   dims        area5 big radius 14 cm: mark and label present, mark measures 14 — js/scenes/areas.js
PASS   dims        area5 small radius 10 cm: mark and label present, mark measures 10 — js/scenes/areas.js
PASS   dims        area5 ring width 4 cm: mark and label present, mark measures 4 — js/scenes/areas.js
PASS   dims        area3 triangle height 6 cm (dimV l6 10..16): mark and label present, mark measures 6 — js/scenes/areas.js
PASS   dims        final parallelogram height 10 cm: mark and label present, mark measures 10 — js/scenes/cut.js
PASS   dims        final semicircle radius 7 cm: mark and label present, mark measures 7 — js/scenes/cut.js
PASS   narration   l1a — same numbers said as shown, same units said as shown (cm)
PASS   narration   l1b — caption 8 + 10 = 18, spoken 8 + 10 = 18, same numbers said as shown, same units said as shown (cm)
PASS   narration   l2a — caption 14 ÷ 2 = 7, spoken 14 ÷ 2 = 7, same numbers said as shown, same units said as shown (cm)
PASS   narration   l2b — caption 15 − 7 = 8, spoken 15 − 7 = 8, same numbers said as shown, same units said as shown (cm cm)
PASS   narration   l2width — same numbers said as shown, same units said as shown (cm)
PASS   narration   l2total — same numbers said as shown, same units said as shown (cm)
PASS   narration   l3a — caption 16 − 10 = 6, spoken 16 − 10 = 6, same numbers said as shown, same units said as shown (cm)
PASS   narration   l3sq — same numbers said as shown, same units said as shown (cm)
PASS   narration   l3rect — same numbers said as shown, same units said as shown (cm)
PASS   narration   l3b — caption 10 + 8 = 18, spoken 10 + 8 = 18, same numbers said as shown, same units said as shown (cm)
PASS   narration   hl3a — same numbers said as shown, same units said as shown (cm)
PASS   narration   hl3b — same numbers said as shown, same units said as shown (cm)
PASS   narration   l4a — caption 20 − 2 − 2 = 16, spoken 20 − 2 − 2 = 16, same numbers said as shown, same units said as shown (m m)
PASS   narration   l4b — caption 14 − 2 − 2 = 10, spoken 14 − 2 − 2 = 10, same numbers said as shown, same units said as shown (m)
PASS   narration   hl4a — same numbers said as shown, same units said as shown (m)
PASS   narration   l5a — caption 28 ÷ 2 = 14, spoken 28 ÷ 2 = 14, same numbers said as shown, same units said as shown (cm)
PASS   narration   l5b — caption 14 − 4 = 10, spoken 14 − 4 = 10, same numbers said as shown, same units said as shown (cm cm)
PASS   narration   hl5b — same numbers said as shown, same units said as shown (cm)
PASS   narration   a1done — caption 64 + 60 = 124, spoken 64 + 60 = 124, same numbers said as shown, same units said as shown (cm²)
PASS   narration   usePi227 — same numbers said as shown
PASS   narration   a2done — caption 77 + 112 = 189, spoken 77 + 112 = 189, same numbers said as shown, same units said as shown (cm²)
PASS   narration   a3done — caption 30 + 100 + 40 = 170, same numbers said as shown, same units said as shown (cm²)
PASS   narration   a4done — caption 280 − 160 = 120, spoken 280 − 160 = 120, same numbers said as shown, same units said as shown (m²)
PASS   narration   usePi314 — same numbers said as shown
PASS   narration   a5done — caption 615.44 − 314 = 301.44, spoken 615.44 − 314 = 301.44, same numbers said as shown, same units said as shown (cm²)
PASS   narration   w1sq — caption 8 × 8 = 64, spoken 8 × 8 = 64, same numbers said as shown, same units said as shown (cm²)
PASS   narration   w1rc — caption 10 × 6 = 60, spoken 10 × 6 = 60, same numbers said as shown, same units said as shown (cm²)
PASS   narration   w2semi — caption ½ × 22/7 × 7 × 7 = 77, spoken ½ × 22/7 × 7 × 7 = 77, same numbers said as shown, same units said as shown (cm²)
PASS   narration   w2rc — caption 14 × 8 = 112, spoken 14 × 8 = 112, same numbers said as shown, same units said as shown (cm²)
PASS   narration   w4big — caption 20 × 14 = 280, spoken 20 × 14 = 280, same numbers said as shown, same units said as shown (m²)
PASS   narration   w4small — caption 16 × 10 = 160, spoken 16 × 10 = 160, same numbers said as shown, same units said as shown (m²)
PASS   narration   w5big — caption 3.14 × 14 × 14 = 615.44, spoken 3.14 × 14 × 14 = 615.44, same numbers said as shown, same units said as shown (cm²)
PASS   narration   w5small — caption 3.14 × 10 × 10 = 314, spoken 3.14 × 10 × 10 = 314, same numbers said as shown, same units said as shown (cm²)
PASS   narration   h3b — same numbers said as shown
PASS   narration   t126a — caption 36 + 90 = 126, spoken 36 + 90 = 126, same numbers said as shown, same units said as shown (cm²)
PASS   narration   t126b — caption 54 + 72 = 126, spoken 54 + 72 = 126, same numbers said as shown, same units said as shown (cm²)
PASS   narration   finalPar — caption 14 × 10 = 140, spoken 14 × 10 = 140, same numbers said as shown, same units said as shown (cm²)
PASS   narration   finalSemi — caption ½ × 22/7 × 7 × 7 = 77, spoken ½ × 22/7 × 7 × 7 = 77, same numbers said as shown, same units said as shown (cm²)
PASS   narration   finalTotal — caption 140 + 77 = 217, spoken 140 + 77 = 217, same numbers said as shown, same units said as shown (cm²)
PASS   narration   hFinal2 — same numbers said as shown
INFO   narration   equations checked in vo_lines.js (captions + spoken) — 53
----------------------------------------------------------------------------------------------------
PASS 220   FAIL 0   WARN 1   INFO 4   (225 rows)

Needs attention:
  WARN  Answer position varies across the 10 length questions — answer is the 2nd option in 8 of 10 (positions 2,2,2,2,2,2,2,3,2,1)
```
