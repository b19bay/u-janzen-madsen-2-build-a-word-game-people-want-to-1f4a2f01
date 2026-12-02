// letters.js — the letter economy of LETTERFALL: seeded randomness, the
// frequency-weighted letter deal, letter values, and the 7-letter rack.
//
// Every random choice in the game flows from one mulberry32 stream, so a
// whole game is reproducible from its seed alone.

/** mulberry32: a small, fast, seeded PRNG. Returns floats in [0, 1). */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Letter values, in the spirit of tile games: common letters are worth 1,
 * rare letters (J, Q, X, Z) are worth 8–10 and glow gold on screen.
 */
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

/** A letter is rare when it is worth 8 or more: it glows gold. */
export function isRareLetter(ch) {
  return (LETTER_VALUES[ch] ?? 0) >= 8;
}

/**
 * Frequency weights for dealing letters, modelled on English usage:
 * vowels and RSTLNE dominate, J/Q/X/Z are scarce.
 */
export const LETTER_WEIGHTS = [
  ['E', 12], ['A', 9], ['I', 9], ['O', 8], ['N', 6], ['R', 6], ['T', 6],
  ['L', 4], ['S', 4], ['U', 4], ['D', 4], ['G', 3], ['B', 2], ['C', 2],
  ['M', 2], ['P', 2], ['F', 2], ['H', 2], ['V', 2], ['W', 2], ['Y', 2],
  ['K', 1], ['J', 1], ['X', 1], ['Q', 1], ['Z', 1],
];

const TOTAL_WEIGHT = LETTER_WEIGHTS.reduce((sum, pair) => sum + pair[1], 0);

/** Draw one letter from the frequency distribution using the given rng. */
export function drawLetter(rng) {
  let roll = rng() * TOTAL_WEIGHT;
  for (const [ch, weight] of LETTER_WEIGHTS) {
    roll -= weight;
    if (roll < 0) return ch;
  }
  return 'E';
}

/** The size of the rack the falling letters are dealt from. */
export const RACK_SIZE = 7;

/**
 * Deal a fresh 7-letter rack: seven independent frequency draws.
 * A rack always holds exactly seven letters.
 */
export function dealRack(rng) {
  const rack = [];
  for (let i = 0; i < RACK_SIZE; i++) rack.push(drawLetter(rng));
  return rack;
}

/** Deal one falling letter, drawn from the letters of the current rack. */
export function drawFromRack(rng, rack) {
  return rack[Math.floor(rng() * rack.length)];
}

/** The point value of one letter. Unknown letters are worth 0. */
export function letterValue(ch) {
  return LETTER_VALUES[ch] ?? 0;
}
