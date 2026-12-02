// render.js — draws LETTERFALL on one canvas, from the model state alone.
//
// Nothing here keeps state of its own: the same model state always draws
// the same frame, which is what makes the screenshots reproducible. All
// text is drawn inside measured bounds so nothing clips at a panel edge.

import { COLS, ROWS, ROUND_TICKS, PHASES, typedWord, typedScore } from './round.js';
import { isRareLetter } from './letters.js';
import { mulberry32 } from './letters.js';

/** The canvas size every screenshot is taken at. */
export const VIEW_W = 1280;
export const VIEW_H = 720;

/** Playfield geometry: 9 columns by 12 rows of 50 px tiles. */
export const CELL = 50;
export const GRID_X = 48;
export const GRID_Y = 108;
export const GRID_W = COLS * CELL;
export const GRID_H = ROWS * CELL;

/** The right-hand panel, where the rack, the typed word and the rules live. */
export const PANEL_X = 560;
export const PANEL_W = 672;

const INK = '#f4f1e6';
const DIM = '#b9b4d6';
const GOLD = '#f2c14e';
const GREEN = '#5fd68a';
const RED = '#ff6b6b';
const TILE = '#f5eeda';
const TILE_INK = '#23203a';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  grad.addColorStop(0, '#17143a');
  grad.addColorStop(1, '#241b52');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Fixed decorative dots, drawn from a constant seed so they never move.
  const rng = mulberry32(7);
  ctx.fillStyle = 'rgba(244, 241, 230, 0.10)';
  for (let i = 0; i < 90; i++) {
    const x = rng() * VIEW_W;
    const y = rng() * VIEW_H;
    const r = 1 + rng() * 2;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTopBar(ctx, state) {
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = GOLD;
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText('LETTERFALL', 48, 52);
  ctx.fillStyle = INK;
  ctx.font = '600 20px system-ui, sans-serif';
  const roundLabel = state.round > 0 ? `Round ${state.round} of 3` : 'How to play';
  ctx.fillText(roundLabel, 330, 50);
  ctx.textAlign = 'right';
  ctx.fillStyle = INK;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText(`Score ${state.score}`, 1232, 52);
  ctx.font = '600 18px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  const best = state.bestWord === '' ? 'Best word: —' : `Best word: ${state.bestWord} (+${state.bestWordScore})`;
  ctx.fillText(best, 1232, 78);
  ctx.textAlign = 'left';
  // Timer bar under the title row.
  const frac = Math.max(0, state.ticksLeft / ROUND_TICKS);
  ctx.fillStyle = 'rgba(244, 241, 230, 0.18)';
  roundRect(ctx, 48, 66, 420, 12, 6);
  ctx.fill();
  ctx.fillStyle = frac > 0.25 ? GREEN : RED;
  if (frac > 0) {
    roundRect(ctx, 48, 66, Math.max(12, 420 * frac), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = DIM;
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.fillText(`${Math.ceil(state.ticksLeft / 10)}s left`, 478, 79);
}

function drawTile(ctx, tile, x, y, shakeX) {
  const cx = x + shakeX;
  const rare = isRareLetter(tile.ch);
  ctx.fillStyle = rare ? GOLD : TILE;
  roundRect(ctx, cx + 3, y + 3, CELL - 6, CELL - 6, 9);
  ctx.fill();
  if (tile.reserved) {
    ctx.strokeStyle = GREEN;
    ctx.lineWidth = 4;
    roundRect(ctx, cx + 3, y + 3, CELL - 6, CELL - 6, 9);
    ctx.stroke();
  } else if (rare) {
    ctx.strokeStyle = '#a67c00';
    ctx.lineWidth = 2;
    roundRect(ctx, cx + 3, y + 3, CELL - 6, CELL - 6, 9);
    ctx.stroke();
  }
  ctx.fillStyle = TILE_INK;
  ctx.font = '800 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tile.ch, cx + CELL / 2, y + CELL / 2 + 1);
  if (tile.falling) {
    ctx.fillStyle = 'rgba(35, 32, 58, 0.45)';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText('▼', cx + CELL / 2, y + CELL - 11);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function drawBoard(ctx, state) {
  // Board frame.
  ctx.fillStyle = 'rgba(244, 241, 230, 0.07)';
  roundRect(ctx, GRID_X - 8, GRID_Y - 8, GRID_W + 16, GRID_H + 16, 12);
  ctx.fill();
  // Grid lines.
  ctx.strokeStyle = 'rgba(244, 241, 230, 0.12)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= COLS; c++) {
    ctx.beginPath();
    ctx.moveTo(GRID_X + c * CELL, GRID_Y);
    ctx.lineTo(GRID_X + c * CELL, GRID_Y + GRID_H);
    ctx.stroke();
  }
  for (let r = 0; r <= ROWS; r++) {
    ctx.beginPath();
    ctx.moveTo(GRID_X, GRID_Y + r * CELL);
    ctx.lineTo(GRID_X + GRID_W, GRID_Y + r * CELL);
    ctx.stroke();
  }
  // The top line: the pile must never touch it.
  ctx.strokeStyle = RED;
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.moveTo(GRID_X - 8, GRID_Y - 2);
  ctx.lineTo(GRID_X + GRID_W + 8, GRID_Y - 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = RED;
  ctx.font = '700 14px system-ui, sans-serif';
  ctx.fillText('TOP LINE — do not let the pile touch it', GRID_X, GRID_Y - 12);
  // Bomb flash: the cleared row lights up.
  if (state.bombFlash !== null) {
    const y = GRID_Y + state.bombFlash.row * CELL;
    ctx.fillStyle = 'rgba(242, 193, 78, 0.45)';
    ctx.fillRect(GRID_X, y, GRID_W, CELL);
    ctx.fillStyle = GOLD;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WORD BOMB!', GRID_X + GRID_W / 2, y + CELL / 2 + 9);
    ctx.textAlign = 'left';
  }
  // A wrong word shakes the board: a deterministic 3 px offset that flips
  // with the tick, so the same state always draws the same frame.
  const shaking = state.tick < state.shakeUntilTick;
  const shakeX = shaking ? (state.tick % 2 === 0 ? 3 : -3) : 0;
  for (const tile of state.tiles) {
    const x = GRID_X + tile.col * CELL;
    const y = GRID_Y + tile.row * CELL;
    drawTile(ctx, tile, x, y, shakeX);
  }
}

function drawRack(ctx, state) {
  const y = 120;
  ctx.fillStyle = INK;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('YOUR RACK — falling letters come from these 7', PANEL_X, y);
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('A fresh rack is dealt every 15 seconds.', PANEL_X, y + 20);
  state.rack.forEach((ch, i) => {
    const x = PANEL_X + i * 56;
    ctx.fillStyle = isRareLetter(ch) ? GOLD : TILE;
    roundRect(ctx, x, y + 34, 46, 46, 9);
    ctx.fill();
    ctx.fillStyle = TILE_INK;
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, x + 23, y + 58);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  });
}

function drawTypedWord(ctx, state) {
  const y = 268;
  ctx.fillStyle = INK;
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.fillText('YOUR WORD — type letters, Enter to play it', PANEL_X, y);
  const word = typedWord(state);
  ctx.fillStyle = 'rgba(244, 241, 230, 0.10)';
  roundRect(ctx, PANEL_X, y + 14, PANEL_W, 62, 10);
  ctx.fill();
  ctx.fillStyle = word === '' ? DIM : INK;
  ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(word === '' ? 'type a word…' : word, PANEL_X + 16, y + 58);
  const score = typedScore(state);
  ctx.textAlign = 'right';
  ctx.fillStyle = score > 0 ? GREEN : DIM;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(score > 0 ? `+${score} pts` : '', PANEL_X + PANEL_W - 16, y + 56);
  ctx.textAlign = 'left';
}

function drawMessage(ctx, state) {
  const y = 392;
  ctx.font = '600 19px system-ui, sans-serif';
  ctx.fillStyle = state.messageKind === 'good' ? GREEN
    : state.messageKind === 'bad' ? RED : INK;
  const text = state.message;
  // Wrap the message to the panel width so it never runs off the edge.
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > PANEL_W && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, PANEL_X, y + i * 24);
  });
}

function drawRoundInfo(ctx, state) {
  const y = 500;
  ctx.fillStyle = DIM;
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('How a round works', PANEL_X, y);
  ctx.fillStyle = INK;
  ctx.font = '600 17px system-ui, sans-serif';
  const lines = [
    'Letters rain down and pile up. Type a word from',
    'the letters on screen, then press Enter.',
    'A valid word clears its letters — and a WORD',
    'BOMB clears the whole row it sat in.',
    'Rare letters (J Q X Z) glow gold and pay more.',
    '3 rounds, 90 seconds each. Faster every round.',
  ];
  lines.forEach((ln, i) => ctx.fillText(ln, PANEL_X, y + 26 + i * 23));
}

function drawHowTo(ctx, state) {
  ctx.fillStyle = 'rgba(20, 18, 51, 0.88)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = GOLD;
  ctx.font = '800 64px system-ui, sans-serif';
  ctx.fillText('LETTERFALL', VIEW_W / 2, 128);
  ctx.fillStyle = INK;
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText('Catch the falling letters. Spell words before the pile tops out.', VIEW_W / 2, 172);
  ctx.textAlign = 'left';
  const x = 300;
  ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('HOW TO PLAY', x, 240);
  ctx.font = '600 22px system-ui, sans-serif';
  const rules = [
    '•  Letters rain down and pile up at the bottom.',
    '•  Type a word from the letters on screen, then press Enter.',
    '•  Longer words score more. Rare letters (J Q X Z) glow gold.',
    '•  THE TWIST — every valid word drops a WORD BOMB that',
    '    clears the whole row it sat in. Bombs save you from the pile.',
    '•  New 7-letter rack every 15 seconds. 3 rounds, 90 seconds each.',
    '•  If the pile touches the TOP LINE, the round ends early.',
  ];
  rules.forEach((ln, i) => ctx.fillText(ln, x, 282 + i * 36));
  ctx.textAlign = 'center';
  ctx.fillStyle = GREEN;
  ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('Press Enter or click to start Round 1', VIEW_W / 2, 600);
  ctx.textAlign = 'left';
  // A few decorative letters at the bottom, dealt from the fixed seed.
  const rng = mulberry32(99);
  const letters = 'LETTERFALL';
  ctx.font = '800 30px system-ui, sans-serif';
  for (let i = 0; i < letters.length; i++) {
    const lx = 330 + i * 58;
    const ly = 660 + (rng() * 20 - 10);
    ctx.fillStyle = i % 3 === 0 ? GOLD : TILE;
    roundRect(ctx, lx, ly - 32, 44, 44, 9);
    ctx.fill();
    ctx.fillStyle = TILE_INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letters[i], lx + 22, ly - 9);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }
}

function drawEndScreen(ctx, state) {
  ctx.fillStyle = 'rgba(20, 18, 51, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  const isGameEnd = state.phase === PHASES.GAME_END;
  ctx.fillStyle = GOLD;
  ctx.font = '800 52px system-ui, sans-serif';
  ctx.fillText(isGameEnd ? 'GAME OVER' : `ROUND ${state.round} OVER`, VIEW_W / 2, 190);
  ctx.fillStyle = INK;
  ctx.font = '600 26px system-ui, sans-serif';
  ctx.fillText(state.message, VIEW_W / 2, 240);
  ctx.font = '800 44px system-ui, sans-serif';
  ctx.fillText(`Total score: ${state.score}`, VIEW_W / 2, 330);
  ctx.font = '600 26px system-ui, sans-serif';
  const best = state.bestWord === ''
    ? 'Best word: none yet — type a word next round!'
    : `Best word: ${state.bestWord} (+${state.bestWordScore} points)`;
  ctx.fillText(best, VIEW_W / 2, 380);
  if (!isGameEnd) {
    ctx.fillStyle = GREEN;
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.fillText('Press Enter for the next round — it falls faster!', VIEW_W / 2, 470);
  } else {
    ctx.fillStyle = GREEN;
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.fillText('Press Enter to play again', VIEW_W / 2, 470);
  }
  ctx.textAlign = 'left';
}

/**
 * Draw one frame of the game. The frame depends only on the model state,
 * so the same state always draws the same picture.
 */
export function renderGame(ctx, state) {
  drawBackground(ctx);
  if (state.phase === PHASES.HOWTO) {
    drawHowTo(ctx, state);
    return;
  }
  drawTopBar(ctx, state);
  drawBoard(ctx, state);
  drawRack(ctx, state);
  drawTypedWord(ctx, state);
  drawMessage(ctx, state);
  drawRoundInfo(ctx, state);
  if (state.phase === PHASES.ROUND_END || state.phase === PHASES.GAME_END) {
    drawEndScreen(ctx, state);
  }
}
