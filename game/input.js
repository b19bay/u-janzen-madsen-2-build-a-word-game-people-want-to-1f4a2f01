// input.js — keyboard and mouse input for LETTERFALL.
//
// One clear job: turn key presses and clicks into model calls. It holds no
// game state of its own; every action goes through round.js, so a scripted
// sequence of the same calls reproduces the same game.

import {
  PHASES, COLS, ROWS, typeLetter, backspace, submitWord, advanceAfterRound,
  restartGame, startRound, tileAt,
} from './round.js';
import { GRID_X, GRID_Y, CELL } from './render.js';

/**
 * Handle one key press. Returns true when the key did something.
 * Letters type, Backspace takes one back, Enter submits or advances.
 */
export function handleKey(state, key) {
  if (key === 'Enter') {
    if (state.phase === PHASES.HOWTO) {
      startRound(state, 1);
      return true;
    }
    if (state.phase === PHASES.PLAYING) {
      submitWord(state);
      return true;
    }
    if (state.phase === PHASES.ROUND_END) {
      advanceAfterRound(state);
      return true;
    }
    if (state.phase === PHASES.GAME_END) {
      restartGame(state);
      return true;
    }
    return false;
  }
  if (state.phase !== PHASES.PLAYING) return false;
  if (key === 'Backspace') return backspace(state);
  if (/^[a-zA-Z]$/.test(key)) return typeLetter(state, key);
  return false;
}

/**
 * Handle a click on the canvas: clicking a tile types its letter, the same
 * as pressing that key. Clicks elsewhere do nothing.
 */
export function handleClick(state, pixelX, pixelY) {
  if (state.phase !== PHASES.PLAYING) return false;
  const col = Math.floor((pixelX - GRID_X) / CELL);
  const row = Math.floor((pixelY - GRID_Y) / CELL);
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return false;
  const tile = tileAt(state, col, row);
  if (tile === undefined || tile.reserved) return false;
  return typeLetter(state, tile.ch);
}

/**
 * Wire the canvas and the keyboard to the model. The loop callback is
 * called after every input so the frame can be redrawn at once.
 */
export function attachInput(canvas, state, onInput) {
  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'ArrowDown') event.preventDefault();
    if (handleKey(state, event.key)) onInput();
  });
  canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    if (handleClick(state, x, y)) onInput();
  });
}
