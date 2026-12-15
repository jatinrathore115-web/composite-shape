# Shape Fusion: narration script

The full voice-over in screen order. The source is `js/vo_lines.js`: **text** is the caption (shown in Swifty's pill), **say** is what is spoken. If there is no `say`, the text is spoken. Recorded clips are in `assets/vo/<key>.m4a`, and the word-cue tables are in `js/vo_cues.js`. A line with no clip is read by the browser's own `speechSynthesis` voice, and its beats are timed by estimate (see AUDIT.md, Systems).

These lines are not rewritten here. The last column only suggests spoken wording where the current text could be read badly.

Legend: rows marked `*` are feedback lines, said only after a wrong answer. A hint is always said after `notQuite` ("Not quite."), as `notQuite` + hint. `lookAgain` and `closer` are said on their own. They are listed where they can occur. Keys repeat where the scene says them again. The spoken column is blank when it is the same as the caption apart from curly versus straight apostrophes.

## Flags at a glance

**28 lines have no recorded clip (and no cue table)**, plus the 29 wrong-choice replies listed after this table. 13 are older lines; 8 came with the square units and the reasoning question in twoWays; the last 7 are new in the full-project review round (taking a shape out, area3 part by part, the final challenge step by step). All of them play with the browser voice, which differs from the recorded "Samantha" voice:

| key | screen | caption |
|---|---|---|
| `l2width` | 6 len2 | The bottom is 14 cm wide. |
| `l2height` | 6 len2 | This line shows the total height, from the bottom to the highest point. |
| `l2total` | 6 len2 | The total height is 15 cm. |
| `l2ask` | 6 len2 | This dashed line is the radius. Choose its length. |
| `l3rect` | 7 len3 | The rectangle's top and bottom are the same length: 8 cm. |
| `w1sq` | 11 area1 | 8 × 8 = 64 cm² |
| `w1rc` | 11 area1 | 10 × 6 = 60 cm² |
| `w2semi` | 12 area2 | ½ × 22/7 × 7 × 7 = 77 cm² |
| `w2rc` | 12 area2 | 14 × 8 = 112 cm² |
| `w4big` | 14 area4 | 20 × 14 = 280 m² |
| `w4small` | 14 area4 | 16 × 10 = 160 m² |
| `w5big` | 15 area5 | 3.14 × 14 × 14 = 615.44 cm² |
| `w5small` | 15 area5 | 3.14 × 10 × 10 = 314 cm² |
| `sqSides` | 17 twoWays | Each side of this square is 6 cm. |
| `sqCover` | 17 twoWays | Area measures how much surface the square covers. |
| `sqRows` | 17 twoWays | There are 6 rows, with 6 square units in each row. |
| `sqTimes` | 17 twoWays | 6 × 6 = 36 cm² |
| `whySame` | 17 twoWays | Why do both methods give the same total area? |
| `whyRight` | 17 twoWays | Yes! Each way covers the same L-shape exactly once. |
| `whyHint1` | 17 twoWays | Do both sets of pieces fill the same L-shape? |
| `whyHint2` | 17 twoWays | The pieces differ, but each way fills the whole L-shape. |
| `pullOut` | 8 remove | Take the inner rectangle out. |
| `pullFurther` | 8 remove, 14 area4, 15 area5 | Pull it a little further out. (shape let go too soon) |
| `qTri` | 13 area3 | What is the area of the triangle? |
| `hAdd3` | 13 area3 | Add the areas of the three parts. |
| `parTop` | 18 final | Opposite sides of a parallelogram are equal, so the top is also 14 cm. |
| `qRadius` | 18 final | What is the radius of the semicircle? |
| `qPar` | 18 final | What is the area of the parallelogram? |

**29 more lines without a clip: the replies to a wrong choice** (`js/miscon.js` picks the one that fits the mistake; each follows the recorded "Not quite."):

| Key | Caption | Spoken (if different) |
|---|---|---|
| `mPerim` | That goes around the edge. Area is the space inside. |  |
| `mSum` | That adds the lengths. For area, multiply them. |  |
| `mRectSide` | That is the rectangle’s side. Look at the square. | That is the rectangle's side. Look at the square. |
| `mOnePartLen` | That is only one part. Add both parts of this side. |  |
| `mDiam` | That is the diameter. The radius is half of it. |  |
| `mDiamDouble` | The radius is shorter than the diameter, not longer. |  |
| `mNotHeight` | That is the total height. The radius is half the diameter. |  |
| `mTotalHUp` | That is the total height. Take away the semicircle on top. |  |
| `mTotalHDown` | That is the total height. Take away the square below. |  |
| `mNotWidth` | Take away the semicircle’s height, the radius, not the width. | Take away the semicircle's height, the radius, not the width. |
| `mSqSide` | That is the square’s side. The roof sits above it. | That is the square's side. The roof sits above it. |
| `mOneSide` | The path is on both sides. Take its width off twice. |  |
| `mPathAdd` | The lawn is inside the path, so it is shorter. |  |
| `mOuter` | That is the outer width. The path is at the top and bottom too. |  |
| `mRingAdd` | The small circle is inside, so its radius is shorter. |  |
| `mRingDiam` | Start from the big radius, not the diameter. |  |
| `mBound` | That counts empty space too. Add only the shape’s parts. | That counts empty space too. Add only the shape's parts. |
| `mOnePart` | That is only one part. Add both parts. |  |
| `mSemiHalf` | That is a whole circle. A semicircle is half of it. |  |
| `mCirc` | That is the distance around. Area uses π × radius × radius. | That is the distance around. Area uses pi times radius times radius. |
| `mWholeCircle` | That uses a whole circle. Only half a circle is there. |  |
| `mTriHalf` | That is a whole rectangle. A triangle is half of it. |  |
| `mTriCheck` | Check the triangle. It is half of base × height. | Check the triangle. It is half of base times height. |
| `mAddRemoved` | That adds the part that was taken out. Subtract it. |  |
| `mLawnOnly` | That is the lawn. The path is the part around it. |  |
| `mNoSquare` | Use the radius twice: π × radius × radius. | Use the radius twice. Pi times radius times radius. |
| `mRingWidth` | 4 cm is the ring’s width, not a radius. | 4 centimeters is the ring's width, not a radius. |
| `mParH` | That is the parallelogram’s height. The radius is half the top. | That is the parallelogram's height. The radius is half the top. |
| `mParHalf` | A parallelogram is not halved. Use base × height. | A parallelogram is not halved. Use base times height. |

They are all missing from `assets/vo/manifest.json` too. `tools/make_vo.py` and then `tools/make_cues.py` would create them. For every other line, the clip and cue table match the current spoken text: the SHA-1 in the manifest and `vo_cues.js` equals the one `make_vo.py` / `make_cues.py` would compute, so no clip is out of date.

**Symbols in spoken text:** none. No `say` field, and no caption that is spoken as-is, contains `½ π ² × − ÷ /` or "cm²". Every caption with symbols has a `say` that spells them out ("half", "pi", "times", "minus", "divided by", "22 over 7", "square centimeters"). The only spoken-number risk is **decimals** (`3.14`, `615.44`, `301.44`, in `usePi314`, `a5done`, `w5big`, `w5small`). Browser voices differ: some say "six hundred fifteen point four four", others say "…point forty-four". Two of these four (`w5big`, `w5small`) have no clip, so the browser voice will read them. Suggested rewrites are in the tables.

**Caption and voice differ in wording** (on purpose, but worth knowing because the pill lights the caption's words in time with the voice):
- `joinHint`: the voice adds "purple".
- `closer`: the voice adds "a little".
- `shapeAreas`: the voice is "Here is each shape, and its area."
- `finalNote`: only the voice has "Use pi equals 22 over 7". The note on screen shows it.
- `a3done`: the voice is "Triangle, 30. Square, 100. …" while the caption is "30 + 100 + 40 = 170 cm²".
- `complete` and `takeaway`: voice only. The voice adds "You can now…" and "Remember.".

**Spelling:** spoken lines say "centimeters" and "meters" (US). This makes no difference to the sound. Captions use the symbols cm and m.

**Unused keys:** `correct`, `wellDone`, `allMatched` (`UI.praise` is never called), and `tryAgain`. `tryAgain` is only used when a question has no hints, and every question has hints.

**Gaps (no line exists):** area3 (screen 13) and the final question (screen 18) have no spoken question. Only the on-screen text "The area of the shape is" appears.

## Script by screen

**Openings (final QA round):** no screen opens in silence any more where a new figure appears. area1–area5 say their task first (`findArea`, `findPath`, `findRing`) and the figure is drawn from "Find"; its lengths come in after. len3 and len5 open with `lookShape`. len1 and len4 continue the figure of the screen before, and their given lengths come in without a line (about 2 s).

### 1. intro

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `heyThere` | Hey there! |  | yes |  |
| `warmUp` | Let’s have a quick warm-up. |  | yes |  |

### 2. warmup

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `lookShapes` | Look at these shapes. |  | yes |  |
| `eachName` | Each shape has a name. |  | yes |  |
| `dragNames` | Drag each name to its shape. |  | yes |  |
| `great` | Great job! |  | yes |  |
| `dragFormulas` | Drag each area formula to its shape. |  | yes |  |
| `excellent` | Excellent! |  | yes |  |
| *`lookAgain` | Not quite. Look at the shape again. |  | yes |  |

### 3. formulas

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `shapeAreas` | Each shape and its area | Here is each shape, and its area. | yes |  |
| `sumPar` | Parallelogram: base × height | Parallelogram. Base times height. | yes |  |
| `sumCircle` | Circle: π × radius² | Circle. Pi times radius squared. | yes |  |
| `sumTri` | Triangle: ½ × base × height | Triangle. Half times base times height. | yes |  |
| `sumSquare` | Square: side × side | Square. Side times side. | yes |  |
| `sumRect` | Rectangle: length × breadth | Rectangle. Length times breadth. | yes |  |
| `recalled` | We have recalled the names and areas of different shapes. |  | yes |  |

### 4. compose

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `learnComposite` | Let’s learn about composite shapes. |  | yes |  |
| `takeSqRect` | Let’s take a square and a rectangle. |  | yes |  |
| `joinThem` | Join them together. |  | yes |  |
| `joinHint` | Drag the rectangle to the square. | Drag the purple rectangle to the square. | yes |  |
| *`closer` | Bring it closer to the square. | Bring it a little closer to the square. | yes |  |
| `thisComposite` | This is a composite shape. |  | yes |  |
| `defJoin` | A composite shape is a shape made by joining two or more simple shapes. |  | yes |  |

### 5. len1

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findLengths` | Find the missing lengths. |  | yes |  |
| `chooseLen` | Choose the correct missing length. |  | no (browser voice) |  |
| *`hl1a` | Look at the square. All its sides are equal. |  | yes |  |
| `l1a` | A square has equal sides, so this side is also 8 cm. | A square has equal sides. So this side is also 8 centimeters. | yes |  |
| `nextLen` | Now find this length. |  | yes |  |
| *`hl1b` | Add the two lengths along the top. |  | yes |  |
| `l1b` | 8 + 10 = 18 cm | 8 plus 10 equals 18 centimeters. | yes |  |

### 6. len2

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `l2width` | The bottom is 14 cm wide. | The bottom is 14 centimeters wide. | **NO** (browser voice) |  |
| `l2height` | This line shows the total height, from the bottom to the highest point. | This line shows the total height, from the bottom, to the highest point. | **NO** (browser voice) |  |
| `l2total` | The total height is 15 cm. | The total height is 15 centimeters. | **NO** (browser voice) |  |
| `findLengths` | Find the missing lengths. |  | yes |  |
| `l2ask` | This dashed line is the radius. Choose its length. |  | **NO** (browser voice) |  |
| *`hl2a` | The radius is half of the diameter. |  | yes |  |
| `l2a` | The radius is half the diameter. 14 ÷ 2 = 7 cm | The radius is half the diameter. 14 divided by 2 is 7 centimeters. | yes |  |
| `nextLen` | Now find this length. |  | yes |  |
| *`hl2b` | Take the radius away from the total height. |  | yes |  |
| `l2b` | The semicircle is 7 cm tall. 15 − 7 = 8 cm | The semicircle is 7 centimeters tall. 15 minus 7 equals 8 centimeters. | yes |  |

### 7. len3

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `lookShape` | Look at this composite shape. |  | yes | (the figure is drawn from "this"; len5 opens the same way) |
| `findLengths` | Find the missing lengths. |  | yes |  |
| `chooseLen` | Choose the correct missing length. |  | no (browser voice) |  |
| *`hl3a` | Take the 10 cm away from the total height. | Take the 10 centimeters away from the total height. | yes |  |
| `l3a` | 16 − 10 = 6 cm | 16 minus 10 equals 6 centimeters. | yes |  |
| `l3sq` | The lower-left part is a square, so its bottom side is also 10 cm. | The lower left part is a square. So its bottom side is also 10 centimeters. | yes |  |
| `l3rect` | The rectangle's top and bottom are the same length: 8 cm. | The rectangle's top and bottom are the same length. 8 centimeters. | **NO** (browser voice) |  |
| `nextLen` | Now find this length. |  | yes |  |
| *`hl3b` | Add the bottom of the square and the 8 cm. | Add the bottom of the square and the 8 centimeters. | yes |  |
| `l3b` | 10 + 8 = 18 cm | 10 plus 8 equals 18 centimeters. | yes |  |

### 8. remove

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `pullOut` | Take the inner rectangle out. |  | **no** |  |
| *`pullFurther` | Pull it a little further out. |  | **no** |  |
| `alsoComposite` | This is also a composite shape. |  | yes |  |
| `defRemove` | A composite shape can also be made by removing one shape from another. |  | yes |  |

The learner takes the inner rectangle out (drag, tap or Enter) before the definition, as they joined the shapes before `defJoin` on screen 4.

### 9. len4

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findLengths` | Find the missing lengths. |  | yes |  |
| `chooseLen` | Choose the correct missing length. |  | no (browser voice) |  |
| *`hl4a` | The path is 2 m wide on the left and on the right. | The path is 2 meters wide on the left, and on the right. | yes |  |
| `l4a` | The path is 2 m wide on both sides. 20 − 2 − 2 = 16 m | The path is 2 meters wide on both sides. 20 minus 2 minus 2 equals 16 meters. | yes |  |
| `nextLen` | Now find this length. |  | yes |  |
| *`hl4b` | The path is also at the top and the bottom. |  | yes |  |
| `l4b` | Remove the path at the top and bottom. 14 − 2 − 2 = 10 m | Remove the path at the top and the bottom. 14 minus 2 minus 2 equals 10 meters. | yes |  |

### 10. len5

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findLengths` | Find the missing lengths. |  | yes |  |
| `chooseLen` | Choose the correct missing length. |  | no (browser voice) |  |
| *`hl5a` | The radius is half of the diameter. |  | yes |  |
| `l5a` | The radius is half the diameter. 28 ÷ 2 = 14 cm | The radius is half the diameter. 28 divided by 2 is 14 centimeters. | yes |  |
| `nextLen` | Now find this length. |  | yes |  |
| *`hl5b` | The ring is 4 cm thick. Take it away from the big radius. | The ring is 4 centimeters thick. Take it away from the big radius. | yes |  |
| `l5b` | Take away the 4 cm ring. 14 − 4 = 10 cm | Take away the 4 centimeter ring. 14 minus 4 equals 10 centimeters. | yes |  |

### 11. area1

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `learntComposite` | We have learnt about composite shapes. |  | yes |  |
| `nowArea` | Now, let’s find the area of these composite shapes. |  | yes |  |
| `findArea` | Find the area of this composite shape. |  | yes |  |
| `qSquare` | What is the area of the square? |  | yes |  |
| *`hSquare` | Area of a square = side × side | The area of a square is side times side. | yes |  |
| `w1sq` | 8 × 8 = 64 cm² | 8 times 8 equals 64 square centimeters. | **NO** (browser voice) |  |
| `qRect` | What is the area of the rectangle? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `w1rc` | 10 × 6 = 60 cm² | 10 times 6 equals 60 square centimeters. | **NO** (browser voice) |  |
| `qWhole` | Now find the area of the whole shape. |  | yes |  |
| *`hAdd` | Add the areas of the two parts. |  | yes |  |
| `a1done` | 64 + 60 = 124 cm² | 64 plus 60 equals 124 square centimeters. | yes |  |

### 12. area2

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findArea` | Find the area of this composite shape. |  | yes |  |
| `usePi227` | Use π = 22/7 | Use pi equals 22 over 7. | yes |  |
| `qSemi` | What is the area of the semicircle? |  | yes |  |
| *`hSemi` | A semicircle is half a circle: ½ × π × radius² | A semicircle is half a circle. Use half, times pi, times radius squared. | yes |  |
| `w2semi` | ½ × 22/7 × 7 × 7 = 77 cm² | Half, times 22 over 7, times 7, times 7, equals 77 square centimeters. | **NO** (browser voice) |  |
| `qRect` | What is the area of the rectangle? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `w2rc` | 14 × 8 = 112 cm² | 14 times 8 equals 112 square centimeters. | **NO** (browser voice) |  |
| `qWhole` | Now find the area of the whole shape. |  | yes |  |
| *`hAdd` | Add the areas of the two parts. |  | yes |  |
| `a2done` | 77 + 112 = 189 cm² | 77 plus 112 equals 189 square centimeters. | yes |  |

### 13. area3

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findArea` | Find the area of this composite shape. |  | yes |  |
| `qTri` | What is the area of the triangle? |  | **no** |  |
| *`sumTri` | Triangle: ½ × base × height | Triangle. Half times base times height. | yes |  |
| `qSquare` | What is the area of the square? |  | yes |  |
| *`hSquare` | Area of a square = side × side | The area of a square is side times side. | yes |  |
| `qRect` | What is the area of the rectangle? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `qWhole` | Now find the area of the whole shape. |  | yes |  |
| *`hAdd3` | Add the areas of the three parts. |  | **no** |  |
| *`h3b` | ½ × 10 × 6,  10 × 10,  8 × 5 — now add them. | Half times 10 times 6. 10 times 10. And 8 times 5. Now add them. | yes |  |
| `a3done` | 30 + 100 + 40 = 170 cm² | Triangle, 30. Square, 100. Rectangle, 40. Together, 170 square centimeters. | yes |  |

### 14. area4

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findPath` | Find the area of the path. |  | yes |  |
| `qBigRect` | What is the area of the big rectangle? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `w4big` | 20 × 14 = 280 m² | 20 times 14 equals 280 square meters. | **NO** (browser voice) |  |
| `qSmallRect` | What is the area of the smaller rectangle? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `w4small` | 16 × 10 = 160 m² | 16 times 10 equals 160 square meters. | **NO** (browser voice) |  |
| `liftLawn` | The smaller rectangle is the lawn. Take it away to leave the path. | The smaller rectangle is the lawn. Take it away, to leave the path. | yes |  |
| `qPath` | What is the area of the path? |  | yes |  |
| *`hSub` | Subtract the inner area from the outer area. |  | yes |  |
| `a4done` | 280 − 160 = 120 m² | 280 minus 160 equals 120 square meters. | yes |  |

### 15. area5

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findRing` | Find the area of the ring. |  | yes |  |
| `usePi314` | Use π = 3.14 | Use pi equals 3.14. | yes | Use pi equals 3 point 1 4. |
| `qBigCircle` | What is the area of the big circle? |  | yes |  |
| *`hCircle` | Area of a circle = π × radius² | The area of a circle is pi times radius squared. | yes |  |
| `w5big` | 3.14 × 14 × 14 = 615.44 cm² | 3.14 times 14 times 14 equals 615.44 square centimeters. | **NO** (browser voice) | 3 point 1 4, times 14, times 14, equals 615 point 4 4 square centimeters. |
| `qSmallCircle` | What is the area of the small circle? |  | yes |  |
| *`hCircle` | Area of a circle = π × radius² | The area of a circle is pi times radius squared. | yes |  |
| `w5small` | 3.14 × 10 × 10 = 314 cm² | 3.14 times 10 times 10 equals 314 square centimeters. | **NO** (browser voice) | 3 point 1 4, times 10, times 10, equals 314 square centimeters. |
| `liftDisc` | Take the small circle away to leave the ring. | Take the small circle away, to leave the ring. | yes |  |
| `qRing` | What is the area of the ring? |  | yes |  |
| *`hSub` | Subtract the inner area from the outer area. |  | yes |  |
| `a5done` | 615.44 − 314 = 301.44 cm² | 615.44 minus 314 equals 301.44 square centimeters. | yes | 615 point 4 4 minus 314 equals 301 point 4 4 square centimeters. |

### 16. laser

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `lookShape` | Look at this composite shape. |  | yes |  |
| `joinPoints` | Join two glowing points to cut the shape. |  | yes |  |
| `cutHint` | Drag from one glowing point to another. |  | yes |  |
| *`badCut` | That cut doesn’t make simple shapes. Start from the inner corner. |  | yes |  |
| `cutRS` | Now we have a rectangle and a square. |  | yes |  |
| `cutRR` | Now we have two rectangles. |  | yes |  |
| `tryOther` | Now try the other cut. |  | yes |  |
| *`tryOther` | Now try the other cut. |  | yes |  |

### 17. twoWays

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `twoWays` | Find the area in two ways. |  | yes |  |
| `tapShape` | Tap a shape to find its area. |  | yes |  |
| `qSquare` | What is the area of the square? |  | yes |  |
| *`hSquare` | Area of a square = side × side | The area of a square is side times side. | yes |  |
| `sqSides` | Each side of this square is 6 cm. | Each side of this square is 6 centimeters. | **no** |  |
| `sqCover` | Area measures how much surface the square covers. |  | **no** |  |
| `sqRows` | There are 6 rows, with 6 square units in each row. |  | **no** |  |
| `sqTimes` | 6 × 6 = 36 cm² | 6 multiplied by 6 gives 36 square centimeters. | **no** |  |
| `qRect` | What is the area of the rectangle? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `t126a` | 36 + 90 = 126 cm² | 36 plus 90 equals 126 square centimeters. | yes |  |
| `tapShape` | Tap a shape to find its area. |  | yes |  |
| `qRect1` | What is the area of rectangle 1? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `qRect2` | What is the area of rectangle 2? |  | yes |  |
| *`hRect` | Area of a rectangle = length × breadth | The area of a rectangle is length times breadth. | yes |  |
| `t126b` | 54 + 72 = 126 cm² | 54 plus 72 equals 126 square centimeters. | yes |  |
| `bothSame` | Both ways give the same area! |  | yes |  |
| `whySame` | Why do both methods give the same total area? |  | **no** |  |
| *`whyHint1` | Do both sets of pieces fill the same L-shape? | Look at what the pieces cover. Do they fill the same L-shape? | **no** |  |
| *`whyHint2` | The pieces differ, but each way fills the whole L-shape. | The pieces are different, but together they cover the whole L-shape with no gaps or overlaps. | **no** |  |
| `whyRight` | Yes! Each way covers the same L-shape exactly once. | Yes! Each way covers the same L-shape exactly once, so the total area stays the same. | **no** |  |

### 18. final

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `findArea` | Find the area of this composite shape. |  | yes |  |
| `finalNote` | The top of the parallelogram is the diameter of the semicircle. | The top of the parallelogram is the diameter of the semicircle. Use pi equals 22 over 7. | yes |  |
| `parTop` | Opposite sides of a parallelogram are equal, so the top is also 14 cm. | Opposite sides of a parallelogram are equal. So the top is also 14 centimeters. | **no** |  |
| `qRadius` | What is the radius of the semicircle? |  | **no** |  |
| *`hl2a` | The radius is half of the diameter. |  | yes |  |
| `qPar` | What is the area of the parallelogram? |  | **no** |  |
| *`sumPar` | Parallelogram: base × height | Parallelogram. Base times height. | yes |  |
| `finalPar` | Parallelogram = 14 × 10 = 140 cm² | Parallelogram. 14 times 10 equals 140 square centimeters. | yes |  |
| `qSemi` | What is the area of the semicircle? |  | yes |  |
| *`hSemi` | A semicircle is half a circle: ½ × π × radius² | A semicircle is half a circle. Use half, times pi, times radius squared. | yes |  |
| `finalSemi` | Semicircle = ½ × 22/7 × 7 × 7 = 77 cm² | Semicircle. Half, times 22 over 7, times 7, times 7, equals 77 square centimeters. | yes |  |
| `qWhole` | Now find the area of the whole shape. |  | yes |  |
| *`hFinal1` | Add the area of the parallelogram and the area of the semicircle. | Add the area of the parallelogram, and the area of the semicircle. | yes |  |
| *`hFinal2` | Parallelogram = base × height.  Semicircle = ½ × π × 7 × 7 | Parallelogram is base times height. Semicircle is half, times pi, times 7, times 7. | yes |  |
| `finalTotal` | 140 + 77 = 217 cm² | 140 plus 77 equals 217 square centimeters. | yes |  |

### 19. complete

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `complete` | Fusion Complete! | Fusion complete! You can now find the area of composite shapes. | yes |  |
| `takeaway` | Add the areas of joined shapes. Subtract the areas of removed shapes. | Remember. Add the areas of joined shapes. Subtract the area of removed shapes. | yes |  |

### Shared feedback (any screen)

| key | caption (text) | spoken (say, if different) | clip | suggested spoken rewrite |
|---|---|---|---|---|
| `notQuite` | Not quite. |  | yes |  |
| `tryAgain` | Not quite. Try again. |  | yes |  |
| `correct` | Correct! |  | yes |  |
| `wellDone` | Well done! |  | yes |  |
| `allMatched` | All matched. Great job! |  | yes |  |
