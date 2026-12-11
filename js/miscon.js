/* What a wrong choice tells us, and what Swifty says back (js/ui.js, choiceLogic).
   scene id -> right answer -> { wrong choice: voice-line key (js/vo_lines.js) }.
   Each wrong choice in the lesson is a known mistake (tools/check_math.mjs names them all),
   so the reply speaks to that mistake ("That goes around the edge…") instead of a general
   hint. A wrong choice with no entry here gets the question's own hints, as before.
   The reply never gives the right answer away. */
window.MISCON = (function () {
  const perim = 'mPerim', sum = 'mSum';
  // the area of a square or rectangle: [the perimeter, the two lengths added]
  const rect = (p, s) => ({ [p]: perim, [s]: sum });
  return {
    len1: {
      '8 cm': { '6 cm': 'mRectSide', '10 cm': 'mRectSide' },
      '18 cm': { '10 cm': 'mOnePartLen', '16 cm': 'hl1b' },
    },
    len2: {
      '7 cm': { '14 cm': 'mDiam', '15 cm': 'mNotHeight' },
      '8 cm': { '15 cm': 'mTotalHUp', '1 cm': 'mNotWidth' },
    },
    len3: {
      '6 cm': { '16 cm': 'mTotalHDown', '10 cm': 'mSqSide' },
      '18 cm': { '10 cm': 'mOnePartLen', '24 cm': 'hl3b' },
    },
    len4: {
      '16 m': { '18 m': 'mOneSide', '22 m': 'mPathAdd' },
      '10 m': { '12 m': 'mOneSide', '14 m': 'mOuter' },
    },
    len5: {
      '14 cm': { '28 cm': 'mDiam', '56 cm': 'mDiamDouble' },
      '10 cm': { '18 cm': 'mRingAdd', '24 cm': 'mRingDiam' },
    },
    area1: {
      '64 cm²': rect('32 cm²', '16 cm²'),
      '60 cm²': rect('32 cm²', '16 cm²'),
      '124 cm²': { '144 cm²': 'mBound', '60 cm²': 'mOnePart' },
    },
    area2: {
      '77 cm²': { '154 cm²': 'mSemiHalf', '22 cm²': 'mCirc' },
      '112 cm²': rect('44 cm²', '22 cm²'),
      '189 cm²': { '266 cm²': 'mWholeCircle', '210 cm²': 'mBound' },
    },
    area3: {
      '30 cm²': { '60 cm²': 'mTriHalf', '16 cm²': sum },
      '100 cm²': rect('40 cm²', '20 cm²'),
      '40 cm²': rect('26 cm²', '13 cm²'),
      '170 cm²': { '200 cm²': 'mTriCheck', '288 cm²': 'mBound' },
    },
    area4: {
      '280 m²': rect('68 m²', '34 m²'),
      '160 m²': rect('52 m²', '26 m²'),
      '120 m²': { '440 m²': 'mAddRemoved', '160 m²': 'mLawnOnly' },
    },
    area5: {
      '615.44 cm²': { '87.92 cm²': 'mCirc', '2461.76 cm²': 'mDiam' },
      '314 cm²': { '62.8 cm²': 'mCirc', '31.4 cm²': 'mNoSquare' },
      '301.44 cm²': { '929.44 cm²': 'mAddRemoved', '50.24 cm²': 'mRingWidth' },
    },
    twoWays: {
      '36 cm²': rect('24 cm²', '12 cm²'),
      '90 cm²': rect('42 cm²', '21 cm²'),
      '54 cm²': rect('30 cm²', '15 cm²'),
      '72 cm²': rect('36 cm²', '18 cm²'),
    },
    final: {
      '7 cm': { '14 cm': 'mDiam', '10 cm': 'mParH' },
      '140 cm²': { '70 cm²': 'mParHalf', '24 cm²': sum },
      '77 cm²': { '154 cm²': 'mSemiHalf', '22 cm²': 'mCirc' },
      '217 cm²': { '294 cm²': 'mWholeCircle', '147 cm²': 'mParHalf' },
    },
  };
})();
