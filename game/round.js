// round.js — the LETTERFALL model: board, rounds, timer, pile, word bombs.
//
// The model is pure logic: no DOM, no wall clock, no unseeded randomness.
// Given a seed and a script of inputs, two runs produce byte-identical
// states, which is what makes the screenshots reproducible and the game
// testable in plain Node.
//
// The board is a grid: COLS columns, ROWS rows. Letters spawn at the top
// row and fall one row per fall step until the cell below is taken. The
// player types a word from the letters on screen; a valid word clears its
// letters and drops a word bomb that clears the whole row of the lowest
// cleared letter. If the pile reaches the top, the round ends early.

import { mulberry32, dealRack, drawFromRack } from './letters.js';
import { isWord, scoreWord } from './words.js';

/** The playfield: 9 columns, 12 rows. Row 0 is the top line. */
export const COLS = 9;
export const ROWS = 12;

/** A round lasts 90 seconds; the model runs at 10 ticks a second. */
export const TICKS_PER_SECOND = 10;
export const ROUND_TICKS = 90 * TICKS_PER_SECOND;

/** The rack refreshes every 15 seconds. */
export const RACK_REFRESH_TICKS = 15 * TICKS_PER_SECOND;

/** Fall steps and spawn gaps per round: each round falls and spawns faster. */
export const FALL_EVERY_TICKS = [6, 4, 3];
export const SPAWN_EVERY_TICKS = [9, 7, 5];

/** A word bomb pays 5 points per extra tile it clears. */
export const BOMB_BONUS_PER_TILE = 5;

/** How long the bomb flash shows, in ticks. */
export const BOMB_FLASH_TICKS = 8;

/** The fixed seed every game and every screenshot starts from. */
export const GAME_SEED = 20261207;

export const PHASES = {
  HOWTO: 'howto',
  PLAYING: 'playing',
  ROUND_END: 'roundEnd',
  GAME_END: 'gameEnd',
};

/**
 * Create a fresh game. The rng lives on the state so every deal, spawn and
 * fall is reproducible from the seed.
 */
export function createGame(seed = GAME_SEED) {
  const rng = mulberry32(seed);
  const state = {
    seed,
    rng,
    phase: PHASES.HOWTO,
    round: 0,
    tick: 0,
    roundTick: 0,
    ticksLeft: ROUND_TICKS,
    score: 0,
    bestWord: '',
    bestWordScore: 0,
    tiles: [],
    nextTileId: 1,
    rack: dealRack(rng),
    rackTick: 0,
    spawnTick: 0,
    fallTick: 0,
    typed: [],
    message: '',
    messageKind: '',
    shakeUntilTick: -1,
    bombFlash: null,
    endReason: '',
    roundsPlayed: 0,
  };
  return state;
}

/** Start a round: empty board, fresh rack, full timer, typed word cleared. */
export function startRound(state, roundNumber) {
  state.phase = PHASES.PLAYING;
  state.round = roundNumber;
  state.tick = 0;
  state.roundTick = 0;
  state.ticksLeft = ROUND_TICKS;
  state.tiles = [];
  state.rack = dealRack(state.rng);
  state.rackTick = 0;
  state.spawnTick = 0;
  state.fallTick = 0;
  state.typed = [];
  state.message = `Round ${roundNumber} — type words from the falling letters!`;
  state.messageKind = 'info';
  state.bombFlash = null;
  state.endReason = '';
}

/** The tile at a grid cell, or undefined. */
export function tileAt(state, col, row) {
  return state.tiles.find((tile) => tile.col === col && tile.row === row);
}

/** Is a grid cell free for a letter to occupy? */
export function cellFree(state, col, row) {
  return row >= 0 && row < ROWS && col >= 0 && col < COLS && tileAt(state, col, row) === undefined;
}

/** Spawn one letter at the top of a random column. A blocked top ends the round. */
export function spawnLetter(state) {
  const col = Math.floor(state.rng() * COLS);
  if (!cellFree(state, col, 0)) {
    endRound(state, 'pile');
    return false;
  }
  const tile = {
    id: state.nextTileId++,
    col,
    row: 0,
    ch: drawFromRack(state.rng, state.rack),
    falling: true,
    reserved: false,
  };
  state.tiles.push(tile);
  return true;
}

/**
 * One fall step: every falling letter drops one row where the cell below
 * is free, lowest first so letters never pass through each other. A letter
 * that cannot drop has landed and joins the pile.
 */
export function fallStep(state) {
  const falling = state.tiles
    .filter((tile) => tile.falling)
    .sort((a, b) => b.row - a.row);
  for (const tile of falling) {
    if (tile.row + 1 < ROWS && cellFree(state, tile.col, tile.row + 1)) {
      tile.row += 1;
    } else {
      tile.falling = false;
    }
  }
}

/** Advance the model one tick: timer, rack refresh, spawns, falls, flashes. */
export function tick(state) {
  if (state.phase !== PHASES.PLAYING) return;
  state.tick += 1;
  state.roundTick += 1;
  state.ticksLeft -= 1;

  if (state.bombFlash !== null && state.tick >= state.bombFlash.untilTick) {
    state.bombFlash = null;
  }

  state.rackTick += 1;
  if (state.rackTick >= RACK_REFRESH_TICKS) {
    state.rackTick = 0;
    state.rack = dealRack(state.rng);
    state.message = 'New rack dealt — fresh letters to spell with!';
    state.messageKind = 'info';
  }

  state.spawnTick += 1;
  if (state.spawnTick >= SPAWN_EVERY_TICKS[state.round - 1]) {
    state.spawnTick = 0;
    spawnLetter(state);
    if (state.phase !== PHASES.PLAYING) return;
  }

  state.fallTick += 1;
  if (state.fallTick >= FALL_EVERY_TICKS[state.round - 1]) {
    state.fallTick = 0;
    fallStep(state);
  }

  if (state.ticksLeft <= 0) {
    endRound(state, 'time');
  }
}

/** Run the model forward n ticks. */
export function runTicks(state, n) {
  for (let i = 0; i < n; i++) {
    tick(state);
    if (state.phase !== PHASES.PLAYING) break;
  }
}

/** The word the player has typed so far, as a string. */
export function typedWord(state) {
  return state.typed.map((entry) => entry.ch).join('');
}

/** The live score of the word typed so far (0 when nothing is typed). */
export function typedScore(state) {
  const word = typedWord(state);
  return word.length === 0 ? 0 : scoreWord(word);
}

/**
 * Type one letter: it must match a free tile on screen, and the lowest such
 * tile is reserved for the word. Returns true when the letter was taken.
 */
export function typeLetter(state, ch) {
  if (state.phase !== PHASES.PLAYING) return false;
  const upper = ch.toUpperCase();
  const candidates = state.tiles
    .filter((tile) => tile.ch === upper && !tile.reserved)
    .sort((a, b) => b.row - a.row || a.col - b.col);
  if (candidates.length === 0) return false;
  const tile = candidates[0];
  tile.reserved = true;
  state.typed.push({ ch: upper, tileId: tile.id });
  return true;
}

/** Take back the last typed letter and free its tile. */
export function backspace(state) {
  const entry = state.typed.pop();
  if (entry === undefined) return false;
  const tile = state.tiles.find((t) => t.id === entry.tileId);
  if (tile !== undefined) tile.reserved = false;
  return true;
}

/** Free every reserved tile and clear the typed word. */
export function clearTyped(state) {
  for (const entry of state.typed) {
    const tile = state.tiles.find((t) => t.id === entry.tileId);
    if (tile !== undefined) tile.reserved = false;
  }
  state.typed = [];
}

/**
 * Submit the typed word. A valid word clears its letters, drops a word bomb
 * that clears the whole row of the lowest cleared letter, and scores the
 * word plus a bonus for every extra tile the bomb takes. An invalid word
 * shakes, costs nothing but time, and the letters stay put.
 */
export function submitWord(state) {
  if (state.phase !== PHASES.PLAYING) return null;
  const word = typedWord(state);
  if (word.length < 3) {
    state.message = 'Too short — words need at least 3 letters.';
    state.messageKind = 'bad';
    state.shakeUntilTick = state.tick + 4;
    clearTyped(state);
    return { ok: false, reason: 'short', word };
  }
  if (!isWord(word)) {
    state.message = `"${word}" is not a word — try another.`;
    state.messageKind = 'bad';
    state.shakeUntilTick = state.tick + 4;
    clearTyped(state);
    return { ok: false, reason: 'not-a-word', word };
  }
  const clearedIds = new Set(state.typed.map((entry) => entry.tileId));
  const clearedTiles = state.tiles.filter((tile) => clearedIds.has(tile.id));
  const bombRow = Math.max(...clearedTiles.map((tile) => tile.row));
  const bombTiles = state.tiles.filter(
    (tile) => tile.row === bombRow && !clearedIds.has(tile.id),
  );
  const wordScore = scoreWord(word);
  const bombBonus = bombTiles.length * BOMB_BONUS_PER_TILE;
  const gained = wordScore + bombBonus;
  state.tiles = state.tiles.filter(
    (tile) => !clearedIds.has(tile.id) && tile.row !== bombRow,
  );
  state.typed = [];
  state.score += gained;
  if (gained > state.bestWordScore) {
    state.bestWord = word;
    state.bestWordScore = gained;
  }
  state.bombFlash = { row: bombRow, untilTick: state.tick + BOMB_FLASH_TICKS };
  state.message = bombTiles.length > 0
    ? `WORD BOMB! "${word}" +${wordScore}, bomb cleared ${bombTiles.length} more for +${bombBonus} — ${gained} points!`
    : `"${word}" scores ${gained} points!`;
  state.messageKind = 'good';
  return { ok: true, word, wordScore, bombBonus, gained, bombRow, bombCleared: bombTiles.length };
}

/** End the current round: record why, and move to the round-end screen. */
export function endRound(state, reason) {
  if (state.phase !== PHASES.PLAYING) return;
  state.phase = PHASES.ROUND_END;
  state.endReason = reason;
  state.roundsPlayed += 1;
  state.message = reason === 'pile'
    ? 'The pile touched the top line — round over!'
    : 'Time! Round over.';
  state.messageKind = 'info';
}

/** Move on after a round: next round, or the game-end screen after round 3. */
export function advanceAfterRound(state) {
  if (state.phase !== PHASES.ROUND_END) return;
  if (state.round >= 3) {
    state.phase = PHASES.GAME_END;
  } else {
    startRound(state, state.round + 1);
  }
}

/** Start over from round 1 with the score kept at zero. */
export function restartGame(state) {
  state.score = 0;
  state.bestWord = '';
  state.bestWordScore = 0;
  state.roundsPlayed = 0;
  startRound(state, 1);
}

/** A JSON snapshot of the model state (no functions), for determinism tests. */
export function serializeState(state) {
  return JSON.stringify({
    phase: state.phase,
    round: state.round,
    tick: state.tick,
    ticksLeft: state.ticksLeft,
    score: state.score,
    bestWord: state.bestWord,
    bestWordScore: state.bestWordScore,
    rack: state.rack,
    tiles: state.tiles.map((t) => [t.col, t.row, t.ch, t.falling ? 1 : 0]),
    typed: typedWord(state),
    message: state.message,
  });
}
