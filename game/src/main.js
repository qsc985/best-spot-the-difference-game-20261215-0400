// Twinlight Tales — a spot-the-difference game in three hand-drawn pictures.
//
// Two near-identical pictures sit side by side. Click a difference in either
// one (or steer the mirrored magnifier with the arrow keys and press Enter)
// to ring it on both panels. Find them all to move to the next picture:
// Harbor Dawn (7), The Wren Café Garden (9), Lantern Night Market (11).
// Mistakes cost points, hints are limited, and the clock is always running.
//
// Everything is drawn with canvas vector art (src/scenes.js) and every sound
// is synthesised (src/audio.js). No assets, no libraries, no network.
//
// Screenshot staging: ?shot=title|play|cafe|win&seed=<n> freezes a composed
// moment (found rings, remaining counter, message) for screenshots/.

import { LEVELS, SCENE_W, SCENE_H } from './scenes.js';
import { sound } from './audio.js';

const W = 1280;
const H = 720;
const PANEL_Y = 112;
const PANEL_X = [28, W - 28 - SCENE_W]; // 28 and 668; a 56px gutter between
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') ?? 7) || 7;

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// ---------- state ----------

const game = {
  state: 'title', // title | play | paused | help | levelDone | gameDone
  level: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  hintsLeft: 3,
  elapsed: 0, // seconds in the current picture
  totalTime: 0,
  message: '',
  messageKind: 'info',
  cursor: { x: SCENE_W / 2, y: SCENE_H / 2, panel: 0, visible: false },
  hint: null, // { index, ttl }
  bursts: [], // particle bursts on finds
  crosses: [], // mistake X marks
  floaters: [], // "+100" texts
  confetti: [],
  shake: 0,
  animT: 0,
  best: 0,
};
try {
  game.best = Number(localStorage.getItem('twinlight-best') ?? 0) || 0;
} catch { /* private mode: no best score, no problem */ }

const level = () => LEVELS[game.level];
const remaining = () => level().diffs.length - game.found.size;

function announce(text) {
  statusEl.textContent = text;
}
function say(text, kind = 'info') {
  game.message = text;
  game.messageKind = kind;
  announce(text);
}

function startLevel(index, keepScore = true) {
  game.level = index;
  game.found = new Set();
  game.hintsLeft = 3;
  game.elapsed = 0;
  game.hint = null;
  game.bursts = [];
  game.crosses = [];
  game.floaters = [];
  game.confetti = [];
  if (!keepScore) {
    game.score = 0;
    game.mistakes = 0;
    game.totalTime = 0;
  }
  game.state = 'play';
  say(`${level().name} — find ${level().diffs.length} differences. Click either picture.`);
}

function finishLevel() {
  const bonus = 250 + game.hintsLeft * 50 + Math.max(0, 240 - Math.floor(game.elapsed));
  game.score += bonus;
  game.totalTime += game.elapsed;
  spawnConfetti();
  if (game.level >= LEVELS.length - 1) {
    game.state = 'gameDone';
    sound.gameComplete();
    if (game.score > game.best) {
      game.best = game.score;
      try { localStorage.setItem('twinlight-best', String(game.best)); } catch { /* ignore */ }
    }
    say(`All three pictures solved! Final score ${game.score}.`);
  } else {
    game.state = 'levelDone';
    sound.levelComplete();
    say(`${level().name} complete! Time bonus and spare hints: +${bonus}.`);
  }
}

// ---------- guessing ----------

function burst(x, y, panel) {
  const parts = [];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + (i % 5) * 0.13;
    const speed = 46 + (i % 7) * 17;
    parts.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 26, life: 0.85, hue: i % 4 });
  }
  game.bursts.push({ panel, parts });
}
function spawnConfetti() {
  const cols = ['#e8543f', '#f2a03c', '#5fb8a6', '#f7d154', '#e86a8a', '#7d9db8'];
  game.confetti = [];
  let a = SEED * 7919 + game.level * 104729;
  const rnd = () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
  for (let i = 0; i < 130; i++) {
    game.confetti.push({
      x: rnd() * W,
      y: -20 - rnd() * 320,
      vx: (rnd() - 0.5) * 46,
      vy: 62 + rnd() * 96,
      rot: rnd() * Math.PI,
      vr: (rnd() - 0.5) * 7,
      w: 6 + rnd() * 7,
      col: cols[i % cols.length],
    });
  }
}

function guess(x, y, panel) {
  if (game.state !== 'play') return;
  const diffs = level().diffs;
  // Already ringed? Say so, no penalty.
  for (const i of game.found) {
    const d = diffs[i];
    if (Math.hypot(x - d.x, y - d.y) <= d.r + 8) {
      say(`Already found: ${d.label.toLowerCase()}. ${remaining()} to go.`);
      sound.click();
      return;
    }
  }
  let bestIndex = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 12 && dist < bestDist) {
      bestDist = dist;
      bestIndex = i;
    }
  });
  if (bestIndex >= 0) {
    const d = diffs[bestIndex];
    game.found.add(bestIndex);
    if (game.hint && game.hint.index === bestIndex) game.hint = null;
    game.score += 100;
    burst(d.x, d.y, panel);
    burst(d.x, d.y, 1 - panel);
    game.floaters.push({ x: d.x, y: d.y - d.r - 8, panel, text: '+100', life: 1.15 });
    sound.found(game.found.size);
    if (remaining() === 0) {
      say(`${d.label}! That was the last one.`);
      finishLevel();
    } else {
      say(`${d.label}! ${remaining()} difference${remaining() === 1 ? '' : 's'} to go.`, 'good');
    }
  } else {
    game.mistakes += 1;
    game.score = Math.max(0, game.score - 25);
    game.elapsed += 5;
    game.shake = 0.28;
    game.crosses.push({ x, y, panel, life: 0.9 });
    game.floaters.push({ x, y: y - 22, panel, text: '−25', life: 1 });
    sound.mistake();
    say('No difference there — the twins agree. −25 points, +5 seconds.', 'bad');
  }
}

function useHint() {
  if (game.state !== 'play') return;
  if (game.hintsLeft <= 0) {
    say('No hints left in this picture. Trust your eyes.', 'bad');
    sound.mistake();
    return;
  }
  const open = level().diffs.map((d, i) => i).filter((i) => !game.found.has(i));
  if (!open.length) return;
  const index = open[(game.mistakes + game.found.size + SEED) % open.length];
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hint = { index, ttl: 2.6 };
  sound.hint();
  say(`Hint: one difference glows in both pictures. ${game.hintsLeft} hint${game.hintsLeft === 1 ? '' : 's'} left.`);
}

// ---------- layout helpers ----------

function rr(x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function circ(x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
}
function text(str, x, y, size, color, weight = 700, align = 'center', font = 'Georgia, serif') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
const UI_FONT = '"Trebuchet MS", "Segoe UI", sans-serif';

const buttons = [
  { id: 'hint', label: () => `Hint  (H)  ·  ${game.hintsLeft} left`, x: 28, w: 196 },
  { id: 'pause', label: () => (game.state === 'paused' ? 'Resume  (P)' : 'Pause  (P)'), x: 238, w: 150 },
  { id: 'help', label: () => 'How to play  (?)', x: 402, w: 176 },
  { id: 'sound', label: () => (sound.muted ? 'Sound off  (M)' : 'Sound on  (M)'), x: 592, w: 164 },
  { id: 'restart', label: () => 'Restart picture  (R)', x: 770, w: 202 },
];
const BUTTON_Y = 652;
const BUTTON_H = 46;

function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- drawing ----------

function drawBackground() {
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#1b2342');
  grad.addColorStop(0.55, '#232c52');
  grad.addColorStop(1, '#2c2a4e');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  // Faint twin-dot pattern.
  g.fillStyle = 'rgba(255,246,214,.05)';
  for (let y = 18; y < H; y += 44) {
    for (let x = 18 + ((y / 44) % 2) * 22; x < W; x += 44) {
      circ(x, y, 2.2);
      g.fill();
      circ(x + 9, y, 2.2);
      g.fill();
    }
  }
}

function drawHud() {
  // Title block (left).
  text('TWINLIGHT TALES', 30, 34, 27, '#f7efdb', 800, 'left');
  text('a spot-the-difference storybook', 31, 62, 15, '#b9c2e0', 400, 'left', UI_FONT);
  // Level name under the title.
  text(`Picture ${game.level + 1} of ${LEVELS.length} · ${level().name}`, 31, 88, 16, '#e8c86a', 700, 'left', UI_FONT);

  // Remaining counter — the biggest number on screen, dead centre.
  const pillW = 252;
  const pillX = W / 2 - pillW / 2;
  rr(pillX, 14, pillW, 78, 20);
  g.fillStyle = 'rgba(16,20,42,.72)';
  g.fill();
  // The pill glows green when the last two secrets are all that remain.
  const nearlyDone = remaining() > 0 && remaining() <= 2 && game.state === 'play';
  g.strokeStyle = nearlyDone
    ? `rgba(120,230,150,${0.65 + Math.sin(game.animT * 5) * 0.35})`
    : '#e8c86a';
  g.lineWidth = 2.4;
  g.stroke();
  const left = remaining();
  text(String(left), W / 2 - 52, 54, 52, '#ffd76a', 800, 'center', UI_FONT);
  text(left === 1 ? 'DIFFERENCE' : 'DIFFERENCES', W / 2 + 34, 40, 17, '#f7efdb', 800, 'center', UI_FONT);
  text('STILL TO FIND', W / 2 + 34, 64, 14, '#b9c2e0', 700, 'center', UI_FONT);

  // Found / time / score (right).
  const rx = W - 30;
  text(`Found  ${game.found.size} / ${level().diffs.length}`, rx, 30, 19, '#f7efdb', 700, 'right', UI_FONT);
  text(`Time  ${fmtTime(game.elapsed)}`, rx, 57, 17, '#b9c2e0', 600, 'right', UI_FONT);
  text(`Score  ${game.score}`, rx, 83, 17, '#b9c2e0', 600, 'right', UI_FONT);

  // Progress dots in the gutter between the panels.
  const diffs = level().diffs;
  const dotGap = Math.min(34, (SCENE_H - 90) / Math.max(1, diffs.length - 1));
  const startY = PANEL_Y + SCENE_H / 2 - (dotGap * (diffs.length - 1)) / 2;
  diffs.forEach((d, i) => {
    const y = startY + i * dotGap;
    circ(W / 2, y, 8.5);
    g.fillStyle = game.found.has(i) ? '#ffd76a' : 'rgba(247,239,219,.16)';
    g.fill();
    g.strokeStyle = game.found.has(i) ? '#e8a13c' : 'rgba(247,239,219,.4)';
    g.lineWidth = 1.8;
    g.stroke();
    if (game.found.has(i)) {
      g.strokeStyle = '#7a4a1a';
      g.lineWidth = 2.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(W / 2 - 4, y);
      g.lineTo(W / 2 - 1, y + 3.4);
      g.lineTo(W / 2 + 4.4, y - 3.6);
      g.stroke();
    }
  });
  // Magnifier badge at the top of the gutter.
  circ(W / 2, PANEL_Y + 26, 19);
  g.fillStyle = '#e8543f';
  g.fill();
  g.strokeStyle = '#f7efdb';
  g.lineWidth = 2.4;
  g.stroke();
  circ(W / 2 - 2, PANEL_Y + 24, 7.5);
  g.strokeStyle = '#fff6d6';
  g.lineWidth = 3;
  g.stroke();
  g.beginPath();
  g.moveTo(W / 2 + 3.4, PANEL_Y + 29.4);
  g.lineTo(W / 2 + 9, PANEL_Y + 35);
  g.stroke();
}

function drawPanel(panel) {
  const x = PANEL_X[panel];
  const y = PANEL_Y;
  // Frame.
  g.save();
  g.shadowColor = 'rgba(0,0,0,.45)';
  g.shadowBlur = 22;
  g.shadowOffsetY = 8;
  rr(x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 16);
  g.fillStyle = '#6b4e34';
  g.fill();
  g.restore();
  rr(x - 7, y - 7, SCENE_W + 14, SCENE_H + 14, 16);
  g.strokeStyle = '#8c6a44';
  g.lineWidth = 2;
  g.stroke();
  rr(x - 2, y - 2, SCENE_W + 4, SCENE_H + 4, 12);
  g.strokeStyle = '#e8c86a';
  g.lineWidth = 1.6;
  g.stroke();

  // The picture itself.
  g.save();
  rr(x, y, SCENE_W, SCENE_H, 10);
  g.clip();
  g.translate(x, y);
  if (game.shake > 0 && panel === game.cursor.panel) {
    g.translate(Math.sin(game.animT * 70) * 3 * game.shake * 3, 0);
  }
  level().draw(g, panel === 1, game.animT);

  // Hint glow (both panels).
  if (game.hint) {
    const d = level().diffs[game.hint.index];
    const pulse = 1 + Math.sin(game.animT * 6) * 0.1;
    circ(d.x, d.y, (d.r + 13) * pulse);
    g.strokeStyle = 'rgba(255,215,106,.95)';
    g.lineWidth = 4;
    g.setLineDash([10, 8]);
    g.stroke();
    g.setLineDash([]);
    circ(d.x, d.y, (d.r + 23) * pulse);
    g.strokeStyle = 'rgba(255,215,106,.35)';
    g.lineWidth = 10;
    g.stroke();
  }

  // Found rings (both panels, animated).
  for (const i of game.found) {
    const d = level().diffs[i];
    const pulse = 1 + Math.sin(game.animT * 3 + i * 1.3) * 0.03;
    circ(d.x, d.y, d.r * pulse);
    g.strokeStyle = 'rgba(20,16,40,.45)';
    g.lineWidth = 7;
    g.stroke();
    circ(d.x, d.y, d.r * pulse);
    g.strokeStyle = '#ffd76a';
    g.lineWidth = 4.4;
    g.stroke();
    // Tick badge on the ring.
    const bx = d.x + d.r * 0.72;
    const by = d.y - d.r * 0.72;
    circ(bx, by, 11);
    g.fillStyle = '#e8543f';
    g.fill();
    g.strokeStyle = '#fff6d6';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(bx - 5, by);
    g.lineTo(bx - 1.4, by + 4);
    g.lineTo(bx + 5.4, by - 4.4);
    g.strokeStyle = '#fff6d6';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.stroke();
  }

  // Mistake crosses (clicked panel only).
  for (const c of game.crosses) {
    if (c.panel !== panel) continue;
    const a = Math.min(1, c.life * 1.6);
    g.strokeStyle = `rgba(232,84,63,${a})`;
    g.lineWidth = 5;
    g.lineCap = 'round';
    const s = 13;
    g.beginPath();
    g.moveTo(c.x - s, c.y - s);
    g.lineTo(c.x + s, c.y + s);
    g.moveTo(c.x + s, c.y - s);
    g.lineTo(c.x - s, c.y + s);
    g.stroke();
  }

  // Particles.
  const burstCols = ['#ffd76a', '#e8543f', '#5fb8a6', '#fff6d6'];
  for (const b of game.bursts) {
    if (b.panel !== panel) continue;
    for (const p of b.parts) {
      g.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
      circ(p.x, p.y, 3.4);
      g.fillStyle = burstCols[p.hue];
      g.fill();
    }
    g.globalAlpha = 1;
  }

  // Floating score texts.
  for (const f of game.floaters) {
    if (f.panel !== panel) continue;
    g.globalAlpha = Math.min(1, f.life * 1.4);
    text(f.text, f.x, f.y, 21, f.text.startsWith('+') ? '#ffd76a' : '#ff9a86', 800, 'center', UI_FONT);
    g.globalAlpha = 1;
  }

  // Mirrored magnifier cursor.
  if (game.cursor.visible && (game.state === 'play' || game.state === 'title')) {
    const { x: cx, y: cy } = game.cursor;
    const active = panel === game.cursor.panel;
    circ(cx, cy, 21);
    g.fillStyle = active ? 'rgba(255,246,214,.14)' : 'rgba(255,246,214,.07)';
    g.fill();
    g.strokeStyle = active ? '#fff6d6' : 'rgba(255,246,214,.55)';
    g.lineWidth = active ? 3 : 2.2;
    g.stroke();
    g.beginPath();
    g.moveTo(cx + 15, cy + 15);
    g.lineTo(cx + 27, cy + 27);
    g.lineCap = 'round';
    g.stroke();
    circ(cx, cy, 2.4);
    g.fillStyle = active ? '#fff6d6' : 'rgba(255,246,214,.6)';
    g.fill();
  }
  g.restore();

  // Panel tag.
  const tag = panel === 0 ? 'ORIGINAL' : 'THE TWIN';
  rr(x + 14, y + 12, 104, 26, 13);
  g.fillStyle = 'rgba(16,20,42,.66)';
  g.fill();
  text(tag, x + 66, y + 26, 13, '#f7efdb', 800, 'center', UI_FONT);
}

function drawBottom() {
  // Message line.
  rr(28, 596, 972, 42, 12);
  g.fillStyle = 'rgba(16,20,42,.66)';
  g.fill();
  g.strokeStyle = 'rgba(247,239,219,.18)';
  g.lineWidth = 1.4;
  g.stroke();
  const col = game.messageKind === 'good' ? '#a8e6b0' : game.messageKind === 'bad' ? '#ff9a86' : '#f7efdb';
  text(game.message, 48, 618, 18, col, 600, 'left', UI_FONT);
  // Level pips.
  LEVELS.forEach((lv, i) => {
    const x = 1052 + i * 66;
    rr(x, 596, 56, 42, 12);
    g.fillStyle = i === game.level ? '#e8543f' : i < game.level ? '#2f8f86' : 'rgba(16,20,42,.66)';
    g.fill();
    g.strokeStyle = 'rgba(247,239,219,.25)';
    g.stroke();
    text(String(i + 1), x + 28, 612, 17, '#fff6d6', 800, 'center', UI_FONT);
    text(`${lv.diffs.length} diffs`, x + 28, 629, 10.5, 'rgba(255,246,214,.85)', 700, 'center', UI_FONT);
  });

  // Buttons.
  for (const b of buttons) {
    const hover = mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= BUTTON_Y && mouse.y <= BUTTON_Y + BUTTON_H;
    rr(b.x, BUTTON_Y, b.w, BUTTON_H, 13);
    g.fillStyle = hover ? '#3a4470' : 'rgba(16,20,42,.72)';
    g.fill();
    g.strokeStyle = hover ? '#e8c86a' : 'rgba(247,239,219,.28)';
    g.lineWidth = 1.8;
    g.stroke();
    text(b.label(), b.x + b.w / 2, BUTTON_Y + BUTTON_H / 2 + 1, 16.5, '#f7efdb', 700, 'center', UI_FONT);
  }
  text(game.best > 0 ? `Best score ${game.best}` : 'Find them all — good eyes win',
    W - 30, BUTTON_Y + BUTTON_H / 2 + 1, 15, '#b9c2e0', 600, 'right', UI_FONT);
}

function drawCard(w, h) {
  const x = W / 2 - w / 2;
  const y = H / 2 - h / 2;
  g.fillStyle = 'rgba(10,13,30,.55)';
  g.fillRect(0, 0, W, H);
  g.save();
  g.shadowColor = 'rgba(0,0,0,.5)';
  g.shadowBlur = 30;
  g.shadowOffsetY = 10;
  rr(x, y, w, h, 22);
  g.fillStyle = '#fdf6e0';
  g.fill();
  g.restore();
  rr(x, y, w, h, 22);
  g.strokeStyle = '#e8c86a';
  g.lineWidth = 3;
  g.stroke();
  return { x, y };
}

function bigButton(label, cx, cy, w = 280) {
  const hover = mouse.x >= cx - w / 2 && mouse.x <= cx + w / 2 && mouse.y >= cy - 28 && mouse.y <= cy + 28;
  rr(cx - w / 2, cy - 28, w, 56, 28);
  g.fillStyle = hover ? '#f0644a' : '#e8543f';
  g.fill();
  g.strokeStyle = '#fff6d6';
  g.lineWidth = 2.4;
  g.stroke();
  text(label, cx, cy + 1, 22, '#fff6d6', 800, 'center', UI_FONT);
  return { x: cx - w / 2, y: cy - 28, w, h: 56 };
}
let primaryButton = null;

function drawOverlays() {
  primaryButton = null;
  if (game.state === 'title') {
    // Bottom sheet over the controls; the twin pictures stay fully visible.
    rr(240, 588, 800, 118, 20);
    g.fillStyle = 'rgba(253,246,224,.97)';
    g.fill();
    g.strokeStyle = '#e8c86a';
    g.lineWidth = 3;
    g.stroke();
    text('Two pictures. A handful of secrets. Sharp eyes win.', W / 2, 618, 21, '#37424e', 700);
    primaryButton = bigButton('▶  Start picture 1 — Harbor Dawn', W / 2, 668, 420);
    text('or press 1 · 2 · 3 to jump to a picture', W / 2 + 318, 668, 14, '#7a6a52', 600, 'left', UI_FONT);
  } else if (game.state === 'levelDone' || game.state === 'gameDone') {
    rr(240, 588, 800, 118, 20);
    g.fillStyle = 'rgba(253,246,224,.97)';
    g.fill();
    g.strokeStyle = '#e8c86a';
    g.lineWidth = 3;
    g.stroke();
    if (game.state === 'levelDone') {
      text(`★  ${level().name} solved in ${fmtTime(game.elapsed)}  ·  Score ${game.score}`, W / 2, 618, 22, '#37424e', 800);
      primaryButton = bigButton(`Next picture — ${LEVELS[game.level + 1].name}  ▶`, W / 2, 668, 460);
    } else {
      text(`★  All three pictures solved!  Score ${game.score}  ·  Mistakes ${game.mistakes}`, W / 2, 618, 22, '#37424e', 800);
      primaryButton = bigButton('Play again  ▶', W / 2, 668, 300);
    }
  } else if (game.state === 'paused') {
    const { x, y } = drawCard(440, 250);
    text('Paused', W / 2, y + 62, 40, '#37424e', 800);
    text('The twins are holding still for you.', W / 2, y + 106, 17, '#7a6a52', 400, 'center', UI_FONT);
    primaryButton = bigButton('Resume  (P)', W / 2, y + 176, 260);
    void x;
  } else if (game.state === 'help') {
    const { y } = drawCard(640, 462);
    text('How to play', W / 2, y + 52, 36, '#37424e', 800);
    const lines = [
      'Two pictures, side by side — nearly twins.',
      'Somewhere between them, a few details changed:',
      'a colour, a missing gull, a number, a cat.',
      '',
      'Click a difference in EITHER picture to ring it on both.',
      'Arrow keys steer the mirrored magnifier; Enter guesses.',
      'The counter at the top says how many are still hiding.',
      '',
      'Find: +100   ·   Mistake: −25 and +5 seconds',
      'Hint (H): −50, three per picture, glows on both twins',
      'P pause   ·   M sound   ·   R restart picture',
    ];
    lines.forEach((ln, i) => {
      text(ln, W / 2, y + 104 + i * 27, 17.5, '#4a4250', i === 4 || i === 8 ? 700 : 400, 'center', UI_FONT);
    });
    primaryButton = bigButton('Back to the pictures', W / 2, y + 418, 320);
  }
}

function drawConfetti(dt) {
  for (const c of game.confetti) {
    if (dt > 0) {
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
      if (c.y > H + 24) {
        c.y = -24;
        c.x = Math.random() * W;
      }
    }
    g.save();
    g.translate(c.x, c.y);
    g.rotate(c.rot);
    g.fillStyle = c.col;
    g.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2);
    g.restore();
  }
}

function render(dt) {
  drawBackground();
  drawHud();
  drawPanel(0);
  drawPanel(1);
  if (game.state === 'play' || game.state === 'paused' || game.state === 'help') drawBottom();
  drawOverlays();
  if (game.confetti.length) drawConfetti(SHOT ? 0 : dt);
}

// ---------- update ----------

function update(dt) {
  game.animT += dt;
  if (game.state === 'play') game.elapsed += dt;
  if (game.hint) {
    game.hint.ttl -= dt;
    if (game.hint.ttl <= 0) game.hint = null;
  }
  if (game.shake > 0) game.shake = Math.max(0, game.shake - dt);
  for (const b of game.bursts) {
    for (const p of b.parts) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      p.life -= dt;
    }
  }
  game.bursts = game.bursts.filter((b) => b.parts.some((p) => p.life > 0));
  for (const c of game.crosses) c.life -= dt;
  game.crosses = game.crosses.filter((c) => c.life > 0);
  for (const f of game.floaters) {
    f.y -= 34 * dt;
    f.life -= dt;
  }
  game.floaters = game.floaters.filter((f) => f.life > 0);
}

// ---------- input ----------

const mouse = { x: -100, y: -100 };
let view = { scale: 1, ox: 0, oy: 0 };

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / W, canvas.height / H);
  view = { scale, ox: (canvas.width - W * scale) / 2, oy: (canvas.height - H * scale) / 2 };
}
window.addEventListener('resize', resize);
resize();

function toGame(ev) {
  const rect = canvas.getBoundingClientRect();
  const px = (ev.clientX - rect.left) * (canvas.width / rect.width);
  const py = (ev.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}
function panelAt(p) {
  for (let panel = 0; panel < 2; panel++) {
    const x = p.x - PANEL_X[panel];
    const y = p.y - PANEL_Y;
    if (x >= 0 && x <= SCENE_W && y >= 0 && y <= SCENE_H) return { panel, x, y };
  }
  return null;
}

canvas.addEventListener('pointermove', (ev) => {
  const p = toGame(ev);
  mouse.x = p.x;
  mouse.y = p.y;
  const hit = panelAt(p);
  if (hit) {
    game.cursor = { x: hit.x, y: hit.y, panel: hit.panel, visible: true };
  } else if (game.state === 'play') {
    game.cursor.visible = false;
  }
});

canvas.addEventListener('pointerdown', (ev) => {
  sound.unlock();
  const p = toGame(ev);
  mouse.x = p.x;
  mouse.y = p.y;
  // Primary overlay button first.
  if (primaryButton && p.x >= primaryButton.x && p.x <= primaryButton.x + primaryButton.w
      && p.y >= primaryButton.y && p.y <= primaryButton.y + primaryButton.h) {
    sound.click();
    if (game.state === 'title') startLevel(0, false);
    else if (game.state === 'levelDone') startLevel(game.level + 1);
    else if (game.state === 'gameDone') startLevel(0, false);
    else if (game.state === 'paused' || game.state === 'help') game.state = 'play';
    return;
  }
  if (game.state === 'title' || game.state === 'levelDone' || game.state === 'gameDone'
      || game.state === 'paused' || game.state === 'help') return;
  // Bottom buttons.
  if (p.y >= BUTTON_Y && p.y <= BUTTON_Y + BUTTON_H) {
    const b = buttons.find((btn) => p.x >= btn.x && p.x <= btn.x + btn.w);
    if (b) {
      pressButton(b.id);
      return;
    }
  }
  const hit = panelAt(p);
  if (hit) {
    game.cursor = { x: hit.x, y: hit.y, panel: hit.panel, visible: true };
    guess(hit.x, hit.y, hit.panel);
  }
});

function pressButton(id) {
  if (id === 'hint') useHint();
  else if (id === 'pause') {
    game.state = game.state === 'paused' ? 'play' : 'paused';
    sound.click();
  } else if (id === 'help') {
    game.state = game.state === 'help' ? 'play' : 'help';
    sound.click();
  } else if (id === 'sound') {
    const muted = sound.toggleMute();
    say(muted ? 'Sound off.' : 'Sound on.');
  } else if (id === 'restart') {
    sound.click();
    startLevel(game.level);
  }
}

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  sound.unlock();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  if (game.state === 'title') {
    if (key === 'enter' || key === ' ') startLevel(0, false);
    else if (key === '1' || key === '2' || key === '3') startLevel(Number(key) - 1, false);
    return;
  }
  if (game.state === 'levelDone' && (key === 'enter' || key === ' ')) {
    startLevel(game.level + 1);
    return;
  }
  if (game.state === 'gameDone' && (key === 'enter' || key === ' ')) {
    startLevel(0, false);
    return;
  }
  if (key === 'p' || key === 'escape') {
    if (game.state === 'play') game.state = 'paused';
    else if (game.state === 'paused' || game.state === 'help') game.state = 'play';
    return;
  }
  if (key === '?') {
    game.state = game.state === 'help' ? 'play' : 'help';
    return;
  }
  if (key === 'm') {
    pressButton('sound');
    return;
  }
  if (game.state !== 'play') return;
  if (key === 'h') useHint();
  else if (key === 'r') startLevel(game.level);
  else if (key.startsWith('arrow')) {
    const step = ev.shiftKey ? 42 : 14;
    game.cursor.visible = true;
    if (key === 'arrowleft') game.cursor.x = Math.max(8, game.cursor.x - step);
    if (key === 'arrowright') game.cursor.x = Math.min(SCENE_W - 8, game.cursor.x + step);
    if (key === 'arrowup') game.cursor.y = Math.max(8, game.cursor.y - step);
    if (key === 'arrowdown') game.cursor.y = Math.min(SCENE_H - 8, game.cursor.y + step);
  } else if (key === 'enter' || key === ' ') {
    game.cursor.visible = true;
    guess(game.cursor.x, game.cursor.y, game.cursor.panel);
  } else if (key === 'tab') {
    ev.preventDefault();
    game.cursor.panel = 1 - game.cursor.panel;
    game.cursor.visible = true;
  }
});

// ---------- screenshot staging ----------

function stageShot(name) {
  game.animT = 2.35;
  if (name === 'title') {
    game.level = 0;
    game.state = 'title';
    game.found = new Set([3, 6]); // demo rings: the sail and the pier sign
    game.score = 200;
    game.elapsed = 47;
    game.hintsLeft = 3;
    game.cursor = { x: 80, y: 372, panel: 0, visible: true }; // hovering the cat
    say('Find 7 differences between the twins.');
  } else if (name === 'play') {
    game.level = 0;
    game.state = 'play';
    game.found = new Set([1, 3, 6]);
    game.score = 275;
    game.elapsed = 84;
    game.hintsLeft = 2;
    game.mistakes = 1;
    game.cursor = { x: 454, y: 414, panel: 1, visible: true }; // hovering the apples
    burst(530, 368, 0);
    burst(530, 368, 1);
    for (const b of game.bursts) {
      for (const p of b.parts) {
        p.x += p.vx * 0.32;
        p.y += p.vy * 0.32 + 9;
        p.life = 0.55;
      }
    }
    game.floaters.push({ x: 530, y: 322, panel: 1, text: '+100', life: 1 });
    say('The pier number changed! 4 differences to go.', 'good');
  } else if (name === 'cafe') {
    game.level = 1;
    game.state = 'play';
    game.found = new Set([0, 2, 5, 8]);
    game.score = 640;
    game.elapsed = 127;
    game.hintsLeft = 1;
    game.mistakes = 2;
    game.hint = { index: 4, ttl: 2.6 }; // the menu board glows
    game.cursor = { x: 247, y: 252, panel: 0, visible: true }; // hovering the window cat
    say('Hint: one difference glows in both pictures. 1 hint left.');
  } else if (name === 'win') {
    game.level = 2;
    game.state = 'gameDone';
    game.found = new Set(LEVELS[2].diffs.map((d, i) => i));
    game.score = 2840;
    game.elapsed = 196;
    game.hintsLeft = 1;
    game.mistakes = 3;
    game.cursor = { x: -100, y: -100, panel: 0, visible: false };
    spawnConfetti();
    for (const c of game.confetti) c.y = (c.y + 430) % (H + 40) - 20;
    say('All three pictures solved!');
  }
}

// ---------- main loop ----------

if (SHOT) stageShot(SHOT);
else say('Find 7 differences between the twins.');

let last = performance.now();
let shotFrames = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#141a2e';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  if (!SHOT) update(dt);
  render(dt);
  if (SHOT) {
    shotFrames += 1;
    if (shotFrames >= 2) window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
