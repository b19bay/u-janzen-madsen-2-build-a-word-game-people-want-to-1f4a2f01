// main.js — LETTERFALL's bootstrap: the game loop and the screenshot shots.
//
// Two modes, one code path. Interactive play runs the model on a fixed
// 10-tick-a-second clock and redraws after every tick and input. A shot
// (index.html?shot=howto|play|bomb|end) builds the same state by calling
// the model's own functions with the fixed seed, then draws one frame:
// the screenshots are real renders of the game's own code, not mock-ups.

import {
  createGame, startRound, runTicks, tick, submitWord, typeLetter,
  endRound, PHASES, GAME_SEED,
} from './round.js';
import { renderGame } from './render.js';
import { attachInput } from './input.js';
import { findSpellableWord } from './words.js';

/** One model tick every 100 ms of wall-clock play. */
const TICK_MS = 100;

/**
 * Build a deterministic shot state from the model alone:
 * - howto: the how-to-play screen, untouched.
 * - play: round 1, 26 seconds in, the first three letters of a real word
 *   typed, so the tray shows a live score and the board shows a pile.
 * - bomb: round 1, a full word typed and submitted, drawn on the tick the
 *   word bomb fires, so the cleared row lights up.
 * - end: round 1 played to its end, showing the score and best word.
 */
export function buildShotState(kind) {
  const state = createGame(GAME_SEED);
  if (kind === 'howto') return state;
  startRound(state, 1);
  if (kind === 'play') {
    runTicks(state, 260);
    const word = findSpellableWord(state.tiles);
    if (word !== null) {
      for (const ch of word.slice(0, 3)) typeLetter(state, ch);
    }
    return state;
  }
  if (kind === 'bomb') {
    runTicks(state, 300);
    let word = findSpellableWord(state.tiles);
    let guard = 0;
    while (word === null && guard < 40) {
      runTicks(state, 10);
      word = findSpellableWord(state.tiles);
      guard += 1;
    }
    if (word !== null) {
      for (const ch of word) typeLetter(state, ch);
      submitWord(state);
    }
    return state;
  }
  if (kind === 'end') {
    runTicks(state, 320);
    const word = findSpellableWord(state.tiles);
    if (word !== null) {
      for (const ch of word) typeLetter(state, ch);
      submitWord(state);
    }
    runTicks(state, 900);
    if (state.phase === PHASES.PLAYING) endRound(state, 'time');
    return state;
  }
  return state;
}

/** Start interactive play: fixed-timestep loop, redraw on tick and input. */
function startInteractive(canvas, ctx) {
  const state = createGame(GAME_SEED);
  renderGame(ctx, state);
  attachInput(canvas, state, () => renderGame(ctx, state));
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    acc += now - last;
    last = now;
    let advanced = false;
    while (acc >= TICK_MS) {
      acc -= TICK_MS;
      if (state.phase === PHASES.PLAYING) {
        tick(state);
        advanced = true;
      }
    }
    if (advanced) renderGame(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/** Boot: a shot renders once; otherwise the game plays. */
function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot !== null) {
    const state = buildShotState(shot);
    renderGame(ctx, state);
    document.title = `LETTERFALL — shot ${shot}`;
    return;
  }
  startInteractive(canvas, ctx);
}

boot();
