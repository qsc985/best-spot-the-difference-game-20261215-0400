// Twinlight Tales — the three twin pictures.
//
// Every scene is drawn twice from the same code: once with `alt === false`
// (left panel) and once with `alt === true` (right panel). The only places
// the two renders may disagree are the handful of spots that branch on
// `alt`, and each of those spots is listed in the level's `diffs` with the
// click target that rings it. Everything else — clouds, waves, twinkles,
// swaying lanterns — is a pure function of the shared clock `t` and a fixed
// per-scene seed, so the panels stay identical frame for frame.
//
// Scene space is 584 x 468 for every level; main.js scales it into place.

export const SCENE_W = 584;
export const SCENE_H = 468;

// ---------- tiny drawing helpers ----------

function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
function circ(g, x, y, r) {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
}
function ell(g, x, y, rx, ry, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}
function poly(g, pts) {
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.closePath();
}
function line(g, x1, y1, x2, y2, w = 2) {
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
}
function fill(g, color) {
  g.fillStyle = color;
  g.fill();
}
function grad(g, x0, y0, x1, y1, stops) {
  const gr = g.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) gr.addColorStop(at, color);
  return gr;
}
function text(g, str, x, y, size, color, weight = 700, align = 'center', font = 'Georgia, serif') {
  g.fillStyle = color;
  g.font = `${weight} ${size}px ${font}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.fillText(str, x, y);
}
// Deterministic scatter (stars, flowers, sparkles): same sequence every call,
// so both panels sprinkle identically.
function scatter(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function cloud(g, x, y, s, color) {
  g.fillStyle = color;
  ell(g, x, y, 34 * s, 13 * s); g.fill();
  ell(g, x - 22 * s, y + 4 * s, 22 * s, 10 * s); g.fill();
  ell(g, x + 24 * s, y + 4 * s, 24 * s, 11 * s); g.fill();
  ell(g, x + 2 * s, y - 8 * s, 22 * s, 12 * s); g.fill();
}
function bird(g, x, y, s, color) {
  g.strokeStyle = color;
  g.lineWidth = 2.2 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95);
  g.stroke();
  g.beginPath();
  g.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85);
  g.stroke();
}
function cat(g, x, y, s, body, patch) {
  // Sitting cat, side-on: haunch, chest, head, ears, curled tail.
  g.fillStyle = body;
  ell(g, x, y, 16 * s, 13 * s); g.fill();
  ell(g, x + 9 * s, y - 12 * s, 10 * s, 14 * s); g.fill();
  circ(g, x + 13 * s, y - 27 * s, 9 * s); g.fill();
  poly(g, [[x + 6 * s, y - 33 * s], [x + 8 * s, y - 42 * s], [x + 13 * s, y - 35 * s]]); g.fill();
  poly(g, [[x + 15 * s, y - 35 * s], [x + 20 * s, y - 42 * s], [x + 21 * s, y - 32 * s]]); g.fill();
  g.strokeStyle = body;
  g.lineWidth = 5 * s;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(x - 14 * s, y + 2 * s, 11 * s, Math.PI * 0.4, Math.PI * 1.5);
  g.stroke();
  if (patch) {
    g.fillStyle = patch;
    ell(g, x - 4 * s, y - 4 * s, 8 * s, 6 * s, -0.4); g.fill();
    circ(g, x + 17 * s, y - 30 * s, 4.5 * s); g.fill();
  }
  g.fillStyle = '#2b2430';
  circ(g, x + 17 * s, y - 28 * s, 1.6 * s); g.fill();
  g.strokeStyle = 'rgba(43,36,48,.55)';
  line(g, x + 20 * s, y - 24 * s, x + 27 * s, y - 25 * s, 1);
  line(g, x + 20 * s, y - 22 * s, x + 27 * s, y - 20 * s, 1);
}

// =====================================================================
// Level 1 — Harbor Dawn (7 differences)
// =====================================================================

function drawHarbor(g, alt, t) {
  // Sky and sun.
  g.fillStyle = grad(g, 0, 0, 0, 262, [[0, '#6fa8cf'], [0.55, '#a8c8dd'], [1, '#f6d9a4']]);
  g.fillRect(0, 0, SCENE_W, 262);
  const sunGlow = g.createRadialGradient(472, 92, 6, 472, 92, 96);
  sunGlow.addColorStop(0, 'rgba(255,236,170,.95)');
  sunGlow.addColorStop(0.35, 'rgba(255,214,130,.45)');
  sunGlow.addColorStop(1, 'rgba(255,214,130,0)');
  g.fillStyle = sunGlow;
  g.fillRect(360, 0, 224, 200);
  circ(g, 472, 92, 27); fill(g, '#ffdf8e');
  circ(g, 472, 92, 22); fill(g, '#ffeeb8');

  const drift = Math.sin(t * 0.05) * 6;
  cloud(g, 150 + drift, 52, 1.05, 'rgba(255,251,242,.92)');
  cloud(g, 330 - drift, 38, 0.8, 'rgba(255,251,242,.85)');
  cloud(g, 528 + drift * 0.6, 150, 0.72, 'rgba(255,244,224,.8)');
  cloud(g, 66 - drift * 0.5, 118, 0.62, 'rgba(255,251,242,.75)');

  // Gulls. DIFFERENCE: one gull of the trio is missing on the right.
  bird(g, 392, 74, 1, '#33506b');
  bird(g, 428, 96, 0.8, '#33506b');
  if (!alt) bird(g, 462, 58, 0.9, '#33506b');
  bird(g, 238, 88, 0.7, '#46647f');

  // Far headland.
  g.fillStyle = '#7d9db0';
  poly(g, [[0, 262], [0, 226], [90, 204], [190, 224], [300, 210], [430, 232], [584, 218], [584, 262]]);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.18)';
  poly(g, [[0, 262], [0, 240], [160, 228], [340, 240], [584, 232], [584, 262]]);
  g.fill();

  // Lighthouse on its rock (left).
  g.fillStyle = '#5d6d7a';
  poly(g, [[18, 268], [40, 238], [96, 236], [118, 268]]);
  g.fill();
  g.fillStyle = '#4c5b68';
  poly(g, [[18, 268], [52, 246], [86, 268]]);
  g.fill();
  // Tower with stripes.
  for (let i = 0; i < 5; i++) {
    g.fillStyle = i % 2 ? '#f3ead8' : '#c8503f';
    const y0 = 128 + i * 22;
    poly(g, [[56 + i * 1.6, y0], [84 - i * 1.6, y0], [85.6 - i * 1.6, y0 + 22], [54.4 + i * 1.6, y0 + 22]]);
    g.fill();
  }
  rr(g, 50, 116, 40, 13, 3); fill(g, '#37424e'); // gallery
  rr(g, 57, 92, 26, 25, 3); fill(g, '#2e3944'); // lamp room frame
  // DIFFERENCE: the lamp is lit on the left, dark on the right.
  rr(g, 61, 96, 18, 17, 2); fill(g, alt ? '#54626e' : '#ffd76a');
  if (!alt) {
    const beam = g.createRadialGradient(70, 104, 2, 70, 104, 44);
    beam.addColorStop(0, 'rgba(255,215,106,.55)');
    beam.addColorStop(1, 'rgba(255,215,106,0)');
    g.fillStyle = beam;
    g.fillRect(24, 58, 92, 92);
  }
  poly(g, [[52, 92], [70, 74], [88, 92]]); fill(g, '#8c3a2f'); // cap
  circ(g, 70, 72, 3.4); fill(g, '#37424e');
  rr(g, 64, 196, 12, 20, 5); fill(g, '#37424e'); // door
  rr(g, 65, 152, 10, 13, 4); fill(g, '#ffe9b0'); // window

  // Harbourside houses.
  const houses = [
    [128, 168, 62, 92, '#e8b04b', '#a34a38'],
    [194, 182, 54, 78, '#d97b5f', '#7c4a3a'],
    [400, 176, 58, 84, '#7fa6a0', '#5d4a3a'],
    [462, 164, 64, 96, '#e3d3ae', '#96503c'],
    [530, 186, 50, 74, '#b7c9d6', '#6b4a3f'],
  ];
  for (const [x, y, w, h, wall, roof] of houses) {
    rr(g, x, y, w, h, 2); fill(g, wall);
    poly(g, [[x - 5, y + 2], [x + w / 2, y - 26], [x + w + 5, y + 2]]); fill(g, roof);
    rr(g, x + w - 16, y - 22, 9, 18, 1); fill(g, '#8a6a58'); // chimney
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = x + 10 + c * (w - 30);
        const wy = y + 14 + r * 34;
        rr(g, wx, wy, 15, 19, 2); fill(g, '#fdf6e0');
        rr(g, wx + 2, wy + 2, 11, 15, 1); fill(g, '#7d9db8');
        line(g, wx + 7.5, wy + 2, wx + 7.5, wy + 17, 1.4);
        g.strokeStyle = '#fdf6e0';
        g.stroke();
      }
    }
    rr(g, x + w / 2 - 8, y + h - 30, 16, 30, 6); fill(g, '#5d4636');
    circ(g, x + w / 2 + 4, y + h - 15, 2); fill(g, '#e8c86a');
  }
  // Bunting strung between the rooftops.
  const flagCols = ['#c8503f', '#e8b04b', '#4f8f86', '#e3d3ae', '#7d9db8'];
  g.strokeStyle = 'rgba(70,55,45,.7)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(132, 150);
  g.quadraticCurveTo(292, 196, 452, 148);
  g.stroke();
  for (let i = 0; i < 11; i++) {
    const u = (i + 0.5) / 11;
    const x = (1 - u) * (1 - u) * 132 + 2 * (1 - u) * u * 292 + u * u * 452;
    const y = (1 - u) * (1 - u) * 150 + 2 * (1 - u) * u * 196 + u * u * 148;
    // DIFFERENCE: the middle flag is coral on the left, violet on the right.
    const col = i === 5 ? (alt ? '#7a5fa8' : '#c8503f') : flagCols[i % flagCols.length];
    poly(g, [[x - 8, y], [x + 8, y], [x, y + 17]]);
    fill(g, col);
  }

  // Water.
  g.fillStyle = grad(g, 0, 258, 0, 404, [[0, '#5d9db5'], [0.5, '#3f7f9c'], [1, '#2f6582']]);
  g.fillRect(0, 258, SCENE_W, 146);
  const rnd = scatter(41);
  g.strokeStyle = 'rgba(255,255,255,.35)';
  for (let i = 0; i < 46; i++) {
    const x = rnd() * SCENE_W;
    const y = 268 + rnd() * 126;
    const len = 10 + rnd() * 26;
    const wob = Math.sin(t * 1.4 + i * 1.7) * 2;
    line(g, x + wob, y, x + len + wob, y, 1.6);
  }
  // Sun glitter path.
  g.strokeStyle = 'rgba(255,223,142,.5)';
  for (let i = 0; i < 16; i++) {
    const y = 266 + i * 8.4;
    const spread = 8 + i * 2.6;
    const x = 472 + Math.sin(i * 12.9898) * spread;
    line(g, x - 9, y, x + 9, y, 2.2);
  }
  // Reflections of the houses.
  g.fillStyle = 'rgba(255,240,210,.13)';
  for (const [x, , w] of houses) g.fillRect(x + 4, 262, w - 8, 26);

  // Small rowing boat (left).
  g.fillStyle = '#8c5a3c';
  poly(g, [[132, 338], [196, 338], [184, 356], [144, 356]]);
  g.fill();
  g.fillStyle = '#a86f47';
  g.fillRect(132, 334, 64, 6);
  line(g, 164, 334, 164, 300, 3); g.strokeStyle = '#6b4630'; g.stroke();
  poly(g, [[167, 302], [167, 332], [190, 332]]); fill(g, '#f3ead8');
  circ(g, 150, 326, 7); fill(g, '#e8b04b'); // buoy in the boat
  ell(g, 164, 360, 40, 5); fill(g, 'rgba(20,50,70,.25)');

  // The big sailboat (centre).
  ell(g, 302, 362, 78, 7); fill(g, 'rgba(20,50,70,.28)');
  line(g, 302, 336, 302, 196, 4); g.strokeStyle = '#5d4636'; g.stroke();
  // DIFFERENCE: the mainsail is coral on the left, teal on the right.
  poly(g, [[306, 202], [306, 330], [362, 330]]);
  fill(g, alt ? '#2f8f86' : '#d95f43');
  poly(g, [[306, 202], [306, 330], [330, 330]]);
  fill(g, 'rgba(255,255,255,.16)');
  poly(g, [[298, 214], [298, 330], [252, 330]]); fill(g, '#f7efdb');
  poly(g, [[298, 214], [298, 330], [278, 330]]); fill(g, 'rgba(120,90,60,.12)');
  // Pennant.
  const flap = Math.sin(t * 5) * 3;
  poly(g, [[302, 196], [326, 201 + flap], [302, 207]]); fill(g, '#e8b04b');
  // Hull.
  g.fillStyle = '#37424e';
  poly(g, [[238, 334], [368, 334], [348, 360], [258, 360]]);
  g.fill();
  g.fillStyle = '#c8503f';
  g.fillRect(238, 334, 130, 7);
  for (let i = 0; i < 4; i++) {
    circ(g, 272 + i * 22, 349, 4.6); fill(g, '#fdf6e0');
    circ(g, 272 + i * 22, 349, 3); fill(g, '#7d9db8');
  }
  // Sailor silhouette at the tiller.
  circ(g, 348, 316, 7); fill(g, '#e8b48c');
  poly(g, [[340, 310], [356, 310], [352, 302], [344, 302]]); fill(g, '#e8b04b');
  rr(g, 341, 322, 14, 14, 4); fill(g, '#4f6f8f');

  // Fishing boat (right).
  ell(g, 478, 358, 56, 6); fill(g, 'rgba(20,50,70,.25)');
  g.fillStyle = '#4f7a5e';
  poly(g, [[428, 332], [530, 332], [516, 354], [442, 354]]);
  g.fill();
  g.fillStyle = '#3c5f49';
  g.fillRect(428, 328, 102, 6);
  rr(g, 462, 300, 40, 30, 3); fill(g, '#f3ead8'); // cabin
  poly(g, [[458, 302], [482, 286], [506, 302]]); fill(g, '#8c3a2f');
  rr(g, 470, 307, 11, 11, 2); fill(g, '#7d9db8');
  rr(g, 487, 307, 11, 11, 2); fill(g, '#7d9db8');
  line(g, 440, 330, 440, 292, 3); g.strokeStyle = '#5d4636'; g.stroke();
  circ(g, 440, 288, 5); fill(g, '#ffd76a');
  // Crates of fish on deck.
  rr(g, 432, 314, 24, 15, 2); fill(g, '#a86f47');
  ell(g, 440, 316, 7, 3.4, -0.3); fill(g, '#b7c9d6');
  ell(g, 450, 315, 7, 3.4, 0.2); fill(g, '#93aebf');

  // Dock foreground.
  g.fillStyle = grad(g, 0, 398, 0, 468, [[0, '#9a7350'], [1, '#75553a']]);
  g.fillRect(0, 398, SCENE_W, 70);
  g.strokeStyle = 'rgba(70,45,28,.5)';
  for (let x = 8; x < SCENE_W; x += 42) line(g, x, 400, x - 10, 468, 2);
  line(g, 0, 399, SCENE_W, 399, 3); g.strokeStyle = '#5d4636'; g.stroke();
  for (const x of [26, 210, 392, 556]) {
    rr(g, x, 386, 13, 34, 3); fill(g, '#6b4e34');
    rr(g, x - 2, 382, 17, 8, 3); fill(g, '#7d5c3e');
  }
  // Gull on a post.
  ell(g, 218, 374, 13, 8, -0.15); fill(g, '#fdfaf2');
  circ(g, 229, 366, 6); fill(g, '#fdfaf2');
  poly(g, [[234, 365], [243, 368], [234, 370]]); fill(g, '#e8a13c');
  circ(g, 230, 365, 1.7); fill(g, '#2b2430');
  poly(g, [[206, 370], [192, 364], [204, 378]]); fill(g, '#c9d4dc');

  // Crates and the harbour cat (left foreground).
  rr(g, 52, 404, 58, 40, 3); fill(g, '#a86f47');
  g.strokeStyle = 'rgba(90,58,34,.65)';
  g.lineWidth = 2.4;
  g.strokeRect(56, 408, 50, 32);
  line(g, 56, 408, 106, 440, 2.4);
  line(g, 106, 408, 56, 440, 2.4);
  rr(g, 116, 416, 44, 30, 3); fill(g, '#96683f');
  g.strokeRect(120, 420, 36, 22);
  // DIFFERENCE: the cat is ginger on the left, grey on the right.
  cat(g, 76, 398, 1.05, alt ? '#8d929c' : '#e08a3c', alt ? '#6d727c' : '#c96f2a');
  // Bucket and rope coil.
  poly(g, [[176, 424], [200, 424], [196, 448], [180, 448]]); fill(g, '#4f8f86');
  ell(g, 188, 424, 12, 3.6); fill(g, '#7fb5ad');
  g.strokeStyle = '#c9a86a';
  g.lineWidth = 3.4;
  ell(g, 238, 442, 20, 7); g.stroke();
  ell(g, 238, 442, 12, 4.4); g.stroke();

  // Barrels and a crate of apples (right foreground).
  for (const [x, col] of [[352, '#8c5a3c'], [388, '#7d5136']]) {
    rr(g, x, 406, 32, 44, 7); fill(g, col);
    g.fillStyle = 'rgba(50,35,25,.55)';
    g.fillRect(x, 414, 32, 4);
    g.fillRect(x, 436, 32, 4);
    ell(g, x + 16, 406, 16, 4.6); fill(g, '#a8764f');
  }
  rr(g, 428, 418, 52, 32, 3); fill(g, '#a86f47');
  g.strokeStyle = 'rgba(90,58,34,.65)';
  g.strokeRect(432, 422, 44, 24);
  // DIFFERENCE: the apples are red on the left, green on the right.
  const apple = alt ? '#7fae4c' : '#c8402f';
  for (const [ax, ay] of [[440, 416], [454, 412], [468, 416], [447, 420], [461, 420]]) {
    circ(g, ax, ay, 7); fill(g, apple);
    circ(g, ax - 2, ay - 2.4, 2); fill(g, 'rgba(255,255,255,.5)');
    line(g, ax, ay - 6, ax + 2, ay - 10, 1.6); g.strokeStyle = '#5d4636'; g.stroke();
  }

  // Lamp post with the pier sign.
  line(g, 530, 452, 530, 330, 5); g.strokeStyle = '#37424e'; g.stroke();
  circ(g, 530, 322, 11); fill(g, '#ffe9b0');
  circ(g, 530, 322, 11);
  g.strokeStyle = '#37424e'; g.lineWidth = 2.4; g.stroke();
  poly(g, [[516, 314], [530, 302], [544, 314]]); fill(g, '#37424e');
  const sway = Math.sin(t * 1.1) * 0.03;
  g.save();
  g.translate(530, 344);
  g.rotate(sway);
  line(g, -16, 0, -16, 10, 2); g.strokeStyle = '#37424e'; g.stroke();
  line(g, 16, 0, 16, 10, 2); g.stroke();
  rr(g, -34, 10, 68, 34, 5); fill(g, '#fdf6e0');
  g.strokeStyle = '#8c5a3c'; g.lineWidth = 2.6; g.stroke();
  text(g, 'PIER', 0, 21, 12, '#6b4e34', 700, 'center', 'Georgia, serif');
  // DIFFERENCE: the pier number reads 9 on the left, 6 on the right.
  text(g, alt ? '6' : '9', 0, 37, 17, '#c8503f', 800, 'center', 'Georgia, serif');
  g.restore();
}

// =====================================================================
// Level 2 — The Wren Café Garden (9 differences)
// =====================================================================

function drawCafe(g, alt, t) {
  g.fillStyle = grad(g, 0, 0, 0, 300, [[0, '#8fc3e0'], [0.7, '#c4e2ea'], [1, '#eef3d8']]);
  g.fillRect(0, 0, SCENE_W, 468);
  const drift = Math.sin(t * 0.04) * 5;
  cloud(g, 96 + drift, 44, 0.9, 'rgba(255,255,255,.92)');
  cloud(g, 470 - drift, 36, 1, 'rgba(255,255,255,.88)');
  circ(g, 540, 58, 24); fill(g, '#ffe9a8');
  circ(g, 540, 58, 18); fill(g, '#fff3c4');
  bird(g, 300, 60, 0.8, '#4a6b7d');
  bird(g, 336, 78, 0.65, '#4a6b7d');

  // Distant rooftops and hedge.
  g.fillStyle = '#a8c4b2';
  poly(g, [[0, 150], [70, 118], [150, 140], [260, 112], [380, 138], [500, 116], [584, 140], [584, 210], [0, 210]]);
  g.fill();
  g.fillStyle = '#7fae7d';
  g.fillRect(0, 330, SCENE_W, 138);
  g.fillStyle = grad(g, 0, 330, 0, 468, [[0, '#8fbc82'], [1, '#67995c']]);
  g.fillRect(0, 330, SCENE_W, 138);

  // Café building.
  rr(g, 44, 128, 300, 224, 4); fill(g, '#f2e3c2');
  g.fillStyle = 'rgba(180,140,90,.25)';
  for (let y = 150; y < 348; y += 26) g.fillRect(44, y, 300, 2);
  poly(g, [[30, 132], [194, 76], [358, 132]]); fill(g, '#b05a41'); // roof
  poly(g, [[30, 132], [194, 76], [358, 132], [344, 132], [194, 88], [44, 132]]);
  fill(g, 'rgba(255,255,255,.14)');
  rr(g, 288, 84, 20, 36, 2); fill(g, '#9a6a52'); // chimney
  ell(g, 298, 74, 9, 6); fill(g, 'rgba(255,255,255,.75)');
  ell(g, 306, 62, 12, 8); fill(g, 'rgba(255,255,255,.55)');
  // Sign board.
  rr(g, 104, 138, 180, 34, 8); fill(g, '#3f5a4c');
  g.strokeStyle = '#e8c86a'; g.lineWidth = 2; g.stroke();
  text(g, 'THE WREN CAFÉ', 194, 156, 19, '#f7efdb', 700, 'center', 'Georgia, serif');
  // Little wren perched on the sign's top edge.
  ell(g, 128, 128, 9, 7, -0.3); fill(g, '#e8b04b');
  circ(g, 135, 122, 5); fill(g, '#e8b04b');
  poly(g, [[139, 121], [146, 123], [139, 125]]); fill(g, '#8c5a3c');
  poly(g, [[120, 124], [110, 116], [118, 132]]); fill(g, '#c98f2e');
  circ(g, 136, 121, 1.5); fill(g, '#2b2430');

  // Clock on the wall. DIFFERENCE: the hands tell a different time.
  circ(g, 76, 204, 21); fill(g, '#fdf6e0');
  circ(g, 76, 204, 21); g.strokeStyle = '#6b4e34'; g.lineWidth = 3.4; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(g, 76 + Math.sin(a) * 16.5, 204 - Math.cos(a) * 16.5, i % 3 ? 1.2 : 2);
    fill(g, '#6b4e34');
  }
  const hourA = (alt ? 4.25 : 10.1) / 12 * Math.PI * 2;
  const minA = (alt ? 15 : 5) / 60 * Math.PI * 2;
  line(g, 76, 204, 76 + Math.sin(hourA) * 10, 204 - Math.cos(hourA) * 10, 3.4);
  g.strokeStyle = '#37424e'; g.stroke();
  line(g, 76, 204, 76 + Math.sin(minA) * 15, 204 - Math.cos(minA) * 15, 2.4); g.stroke();
  circ(g, 76, 204, 2.6); fill(g, '#c8503f');

  // Windows with flower boxes; a cat naps in one.
  for (const wx of [118, 216]) {
    rr(g, wx, 192, 62, 78, 4); fill(g, '#fdf6e0');
    rr(g, wx + 5, 197, 52, 68, 3); fill(g, '#a8c8d8');
    g.fillStyle = 'rgba(255,255,255,.35)';
    poly(g, [[wx + 10, 265], [wx + 30, 197], [wx + 44, 197], [wx + 24, 265]]);
    g.fill();
    line(g, wx + 31, 197, wx + 31, 265, 3); g.strokeStyle = '#fdf6e0'; g.stroke();
    line(g, wx + 5, 231, wx + 57, 231, 3); g.stroke();
    rr(g, wx - 3, 270, 68, 13, 3); fill(g, '#8c5a3c');
    const rnd = scatter(wx);
    for (let i = 0; i < 9; i++) {
      const fx = wx + 4 + rnd() * 54;
      circ(g, fx, 268 - rnd() * 5, 4.6);
      fill(g, ['#d95f6e', '#e8b04b', '#f2e3c2'][i % 3]);
      circ(g, fx, 268, 1.8); fill(g, '#7a4a2a');
    }
  }
  // DIFFERENCE: a cat sleeps in the right window only on the left panel.
  if (!alt) {
    ell(g, 247, 258, 17, 8); fill(g, '#4a4250');
    circ(g, 261, 252, 7); fill(g, '#4a4250');
    poly(g, [[256, 247], [258, 240], [262, 246]]); fill(g, '#4a4250');
    poly(g, [[263, 246], [267, 240], [268, 248]]); fill(g, '#4a4250');
    g.strokeStyle = '#4a4250'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(232, 254, 8, Math.PI * 0.3, Math.PI * 1.3); g.stroke();
  }
  // Door, open with a wreath.
  rr(g, 300, 216, 40, 136, 16); fill(g, '#3f5a4c');
  rr(g, 306, 226, 28, 44, 12); fill(g, '#a8c8d8');
  circ(g, 320, 296, 13); g.strokeStyle = '#5d8a4c'; g.lineWidth = 6; g.stroke();
  const wreath = scatter(9);
  for (let i = 0; i < 8; i++) {
    const a = wreath() * Math.PI * 2;
    circ(g, 320 + Math.cos(a) * 13, 296 + Math.sin(a) * 13, 3.2);
    fill(g, i % 2 ? '#d95f6e' : '#e8b04b');
  }
  circ(g, 332, 322, 3); fill(g, '#e8c86a');
  rr(g, 294, 350, 52, 8, 3); fill(g, '#c9b896');

  // Awning over the terrace. DIFFERENCE: its stripes change colour.
  const stripeA = alt ? '#d97b5f' : '#2f8f86';
  for (let i = 0; i < 10; i++) {
    const x = 56 + i * 28;
    poly(g, [[x, 300], [x + 28, 300], [x + 34, 330], [x - 6, 330]]);
    fill(g, i % 2 ? '#fdf6e0' : stripeA);
  }
  g.fillStyle = 'rgba(90,60,30,.18)';
  g.fillRect(50, 330, 288, 7);

  // Menu board. DIFFERENCE: today's special changes.
  g.save();
  g.translate(372, 330);
  poly(g, [[-26, 62], [26, 62], [20, -38], [-20, -38]]); fill(g, '#5d4636');
  rr(g, -19, -34, 38, 78, 3); fill(g, '#37424e');
  text(g, 'TODAY', 0, -22, 11, '#e8c86a', 700, 'center', 'Georgia, serif');
  text(g, alt ? 'TART' : 'CAKE', 0, -4, 15, '#fdf6e0', 800, 'center', 'Georgia, serif');
  text(g, '& TEA', 0, 14, 11, '#fdf6e0', 700, 'center', 'Georgia, serif');
  line(g, -12, 26, 12, 26, 1.6); g.strokeStyle = 'rgba(253,246,224,.6)'; g.stroke();
  circ(g, 0, 36, 5); g.strokeStyle = '#e8c86a'; g.lineWidth = 1.8; g.stroke();
  g.restore();

  // Big garden tree (right).
  g.fillStyle = '#7a5638';
  poly(g, [[500, 356], [512, 356], [508, 262], [503, 262]]);
  g.fill();
  line(g, 505, 286, 462, 244, 7); g.strokeStyle = '#7a5638'; g.stroke();
  line(g, 506, 272, 544, 232, 6); g.stroke();
  const leafCols = ['#5d9a52', '#6fae5e', '#4c8a46', '#82bd6e'];
  const leaves = scatter(77);
  for (let i = 0; i < 42; i++) {
    const a = leaves() * Math.PI * 2;
    const d = Math.sqrt(leaves()) * 78;
    const x = 505 + Math.cos(a) * d * 1.08;
    const y = 196 + Math.sin(a) * d * 0.82;
    circ(g, x, y, 17 + leaves() * 15);
    fill(g, leafCols[i % leafCols.length]);
  }
  // Apples in the tree.
  const apples = scatter(31);
  for (let i = 0; i < 12; i++) {
    const a = apples() * Math.PI * 2;
    const d = 26 + apples() * 58;
    circ(g, 505 + Math.cos(a) * d * 1.05, 198 + Math.sin(a) * d * 0.8, 4.6);
    fill(g, '#c8402f');
  }
  // Swing hanging from a branch.
  const swingA = Math.sin(t * 0.9) * 0.06;
  g.save();
  g.translate(462, 246);
  g.rotate(swingA);
  line(g, -13, 0, -13, 74, 2); g.strokeStyle = '#8a6a4a'; g.stroke();
  line(g, 13, 0, 13, 74, 2); g.stroke();
  rr(g, -19, 74, 38, 7, 3); fill(g, '#a86f47');
  g.restore();

  // String lights from café roof to tree.
  g.strokeStyle = 'rgba(70,55,45,.65)';
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(340, 120);
  g.quadraticCurveTo(430, 176, 492, 138);
  g.stroke();
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const x = (1 - u) * (1 - u) * 340 + 2 * (1 - u) * u * 430 + u * u * 492;
    const y = (1 - u) * (1 - u) * 120 + 2 * (1 - u) * u * 176 + u * u * 138;
    line(g, x, y, x, y + 7, 1.6); g.strokeStyle = 'rgba(70,55,45,.8)'; g.stroke();
    // DIFFERENCE: one bulb in the string is violet on the right.
    const col = i === 4 && alt ? '#9a6fd0' : '#ffd76a';
    circ(g, x, y + 12, 5.4); fill(g, col);
    circ(g, x - 1.6, y + 10.4, 1.7); fill(g, 'rgba(255,255,255,.8)');
  }

  // Terrace tables with umbrellas.
  const tables = [
    [104, 392, '#d95f43'],
    [216, 404, null], // middle umbrella: DIFFERENCE colour
    [420, 398, '#4f8f86'],
  ];
  for (const [x, y, col] of tables) {
    ell(g, x, y + 34, 44, 8); fill(g, 'rgba(40,80,40,.25)');
    line(g, x, y - 52, x, y + 22, 3.4); g.strokeStyle = '#6b4e34'; g.stroke();
    const umbrella = col ?? (alt ? '#e8b04b' : '#7a5fa8');
    for (let i = 0; i < 6; i++) {
      const a0 = Math.PI + (i / 6) * Math.PI;
      const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
      poly(g, [[x, y - 58], [x + Math.cos(a0) * 52, y - 58 + Math.sin(a0) * -30 + 30], [x + Math.cos(a1) * 52, y - 58 + Math.sin(a1) * -30 + 30]]);
      fill(g, i % 2 ? '#fdf6e0' : umbrella);
    }
    circ(g, x, y - 62, 3.6); fill(g, '#6b4e34');
    ell(g, x, y + 12, 30, 8); fill(g, '#fdf6e0'); // tabletop
    ell(g, x, y + 10, 30, 8); fill(g, '#fffdf4');
    line(g, x, y + 14, x, y + 32, 3); g.strokeStyle = '#8a6a4a'; g.stroke();
    // Cups and a little vase.
    rr(g, x - 16, y + 2, 9, 7, 2); fill(g, '#d95f6e');
    rr(g, x + 9, y + 2, 9, 7, 2); fill(g, '#4f8f86');
    circ(g, x, y, 4); fill(g, '#e8b04b');
    // Chairs.
    for (const s of [-1, 1]) {
      rr(g, x + s * 40 - 3, y + 2, 6, 26, 2); fill(g, '#8c5a3c');
      rr(g, x + s * 40 - 11, y + 16, 22, 5, 2); fill(g, '#a86f47');
      line(g, x + s * 40 - 8, y + 21, x + s * 40 - 8, y + 34, 2.6);
      g.strokeStyle = '#8c5a3c'; g.stroke();
      line(g, x + s * 40 + 8, y + 21, x + s * 40 + 8, y + 34, 2.6); g.stroke();
    }
  }

  // Bicycle leaning by the hedge. DIFFERENCE: basket holds flowers / bread.
  const bx = 486;
  const by = 424;
  for (const wx of [bx - 34, bx + 34]) {
    circ(g, wx, by, 21); g.strokeStyle = '#37424e'; g.lineWidth = 3.4; g.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI;
      line(g, wx - Math.cos(a) * 19, by - Math.sin(a) * 19, wx + Math.cos(a) * 19, by + Math.sin(a) * 19, 1.2);
      g.strokeStyle = 'rgba(55,66,78,.5)'; g.stroke();
    }
    circ(g, wx, by, 3); fill(g, '#37424e');
  }
  g.strokeStyle = '#b03a4a';
  line(g, bx - 34, by, bx - 6, by - 30, 4); g.stroke();
  line(g, bx - 6, by - 30, bx + 26, by - 32, 4); g.stroke();
  line(g, bx + 26, by - 32, bx + 34, by, 4); g.stroke();
  line(g, bx - 6, by - 30, bx + 2, by, 4); g.stroke();
  line(g, bx + 2, by, bx + 34, by, 4); g.stroke();
  line(g, bx - 12, by - 34, bx - 6, by - 30, 4); g.strokeStyle = '#37424e'; g.stroke();
  rr(g, bx - 22, by - 40, 20, 6, 3); fill(g, '#6b4e34'); // saddle
  line(g, bx + 26, by - 32, bx + 30, by - 44, 3.4); g.strokeStyle = '#37424e'; g.stroke();
  line(g, bx + 20, by - 46, bx + 40, by - 46, 3.4); g.stroke();
  // Basket.
  poly(g, [[bx + 34, by - 42], [bx + 58, by - 42], [bx + 54, by - 22], [bx + 38, by - 22]]);
  fill(g, '#c9a86a');
  g.strokeStyle = 'rgba(120,90,50,.6)';
  line(g, bx + 36, by - 34, bx + 56, by - 34, 2); g.stroke();
  line(g, bx + 37, by - 28, bx + 55, by - 28, 2); g.stroke();
  if (alt) {
    // A baguette pokes out.
    g.save();
    g.translate(bx + 46, by - 46);
    g.rotate(-0.5);
    rr(g, -6, -26, 12, 30, 6); fill(g, '#e0aa5e');
    g.strokeStyle = 'rgba(150,100,50,.7)';
    line(g, -4, -18, 4, -14, 2); g.stroke();
    line(g, -4, -10, 4, -6, 2); g.stroke();
    g.restore();
  } else {
    for (const [fx, fy, col] of [[bx + 40, by - 48, '#d95f6e'], [bx + 48, by - 52, '#e8b04b'], [bx + 55, by - 47, '#f2e3c2']]) {
      circ(g, fx, fy, 6); fill(g, col);
      circ(g, fx, fy, 2.2); fill(g, '#7a4a2a');
    }
  }

  // The café dog. DIFFERENCE: its bandana changes colour.
  const dx = 330;
  const dy = 438;
  ell(g, dx, dy + 14, 34, 6); fill(g, 'rgba(40,80,40,.25)');
  ell(g, dx, dy, 26, 14); fill(g, '#e8dcc4');
  circ(g, dx + 26, dy - 12, 12); fill(g, '#e8dcc4');
  ell(g, dx + 20, dy - 16, 6, 11, 0.4); fill(g, '#b08954'); // ear
  ell(g, dx + 36, dy - 8, 8, 6); fill(g, '#f4ecd8'); // muzzle
  circ(g, dx + 43, dy - 10, 3); fill(g, '#2b2430');
  circ(g, dx + 29, dy - 15, 2.2); fill(g, '#2b2430');
  ell(g, dx - 8, dy - 4, 11, 8, -0.3); fill(g, '#b08954'); // patch
  for (const lx of [dx - 18, dx - 6, dx + 14, dx + 24]) {
    rr(g, lx - 3.4, dy + 8, 7, 15, 3); fill(g, '#e8dcc4');
  }
  g.strokeStyle = '#e8dcc4';
  g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(dx - 25, dy - 4);
  g.quadraticCurveTo(dx - 40, dy - 16 + Math.sin(t * 6) * 3, dx - 36, dy - 26);
  g.stroke();
  poly(g, [[dx + 14, dy - 6], [dx + 30, dy - 2], [dx + 20, dy + 8]]);
  fill(g, alt ? '#2f8f86' : '#c8402f');

  // Flower beds along the bottom. DIFFERENCE: one bed's blooms change colour.
  const beds = [
    [30, 448, '#d95f6e'],
    [150, 456, null],
    [452, 452, '#e8b04b'],
  ];
  for (const [x, y, col] of beds) {
    ell(g, x + 45, y + 8, 52, 12); fill(g, '#5d4636');
    const rnd = scatter(x);
    for (let i = 0; i < 16; i++) {
      const fx = x + rnd() * 90;
      const fy = y - 2 - rnd() * 12;
      line(g, fx, y + 8, fx, fy, 2); g.strokeStyle = '#4c8a46'; g.stroke();
      const bloom = col ?? (alt ? '#9a6fd0' : '#f2e3c2');
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        circ(g, fx + Math.cos(a) * 4, fy + Math.sin(a) * 4, 3.6);
        fill(g, bloom);
      }
      circ(g, fx, fy, 2.6); fill(g, '#e8a13c');
    }
  }
  // Stepping-stone path.
  for (let i = 0; i < 4; i++) {
    ell(g, 322 - i * 6, 366 + i * 26, 26 - i * 2, 8);
    fill(g, '#d8cbb0');
  }
  // Butterflies.
  for (const [fx, fy, ph] of [[150, 330, 0], [430, 300, 2.1]]) {
    const x = fx + Math.sin(t * 0.7 + ph) * 16;
    const y = fy + Math.cos(t * 1.1 + ph) * 9;
    const flap = Math.abs(Math.sin(t * 9 + ph)) * 0.8 + 0.2;
    ell(g, x - 6 * flap, y, 7 * flap, 5, -0.5); fill(g, '#e8a13c');
    ell(g, x + 6 * flap, y, 7 * flap, 5, 0.5); fill(g, '#e8a13c');
    ell(g, x, y + 1, 2, 6); fill(g, '#4a4250');
  }
}

// =====================================================================
// Level 3 — Lantern Night Market (11 differences)
// =====================================================================

function lantern(g, x, y, r, color, glow = true) {
  if (glow) {
    const gr = g.createRadialGradient(x, y, 2, x, y, r * 2.6);
    gr.addColorStop(0, 'rgba(255,190,90,.4)');
    gr.addColorStop(1, 'rgba(255,190,90,0)');
    g.fillStyle = gr;
    g.fillRect(x - r * 2.6, y - r * 2.6, r * 5.2, r * 5.2);
  }
  ell(g, x, y, r, r * 0.86); fill(g, color);
  g.strokeStyle = 'rgba(120,50,30,.35)';
  g.lineWidth = 1.2;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    g.beginPath();
    g.ellipse(x, y, Math.abs(r * Math.cos(k * 1.4)) + 0.1, r * 0.86, 0, 0, Math.PI * 2);
    g.stroke();
  }
  rr(g, x - r * 0.34, y - r * 0.98, r * 0.68, r * 0.22, 2); fill(g, '#8c3a2f');
  rr(g, x - r * 0.34, y + r * 0.78, r * 0.68, r * 0.22, 2); fill(g, '#8c3a2f');
  line(g, x, y + r, x, y + r * 1.5, 2);
  g.strokeStyle = '#e8c86a'; g.stroke();
}

function drawNight(g, alt, t) {
  g.fillStyle = grad(g, 0, 0, 0, 468, [[0, '#141b38'], [0.55, '#26305c'], [1, '#3a3a66']]);
  g.fillRect(0, 0, SCENE_W, SCENE_H);
  // Stars.
  const stars = scatter(1234);
  for (let i = 0; i < 110; i++) {
    const x = stars() * SCENE_W;
    const y = stars() * 240;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.3 + i * 2.39));
    g.fillStyle = `rgba(255,246,214,${(0.35 + stars() * 0.6) * tw})`;
    circ(g, x, y, 0.8 + stars() * 1.5);
    g.fill();
  }
  // Moon. DIFFERENCE: crescent on the left, full on the right.
  const moonGlow = g.createRadialGradient(508, 66, 8, 508, 66, 84);
  moonGlow.addColorStop(0, 'rgba(250,240,200,.5)');
  moonGlow.addColorStop(1, 'rgba(250,240,200,0)');
  g.fillStyle = moonGlow;
  g.fillRect(416, 0, 168, 158);
  circ(g, 508, 66, 27); fill(g, '#f7ecc4');
  if (!alt) {
    circ(g, 522, 58, 23); fill(g, '#1a2145');
  } else {
    circ(g, 498, 58, 5); fill(g, 'rgba(210,190,140,.6)');
    circ(g, 516, 76, 4); fill(g, 'rgba(210,190,140,.6)');
    circ(g, 512, 52, 3); fill(g, 'rgba(210,190,140,.5)');
  }
  // Firework. DIFFERENCE: gold burst on the left, teal on the right.
  const fw = alt ? '#5fd0c4' : '#ffd76a';
  const fx = 128;
  const fy = 78;
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const r0 = 9 + Math.sin(t * 2 + i) * 2;
    const r1 = 25 + (i % 3) * 5;
    line(g, fx + Math.cos(a) * r0, fy + Math.sin(a) * r0, fx + Math.cos(a) * r1, fy + Math.sin(a) * r1, 2.4);
    g.strokeStyle = fw; g.stroke();
    circ(g, fx + Math.cos(a) * (r1 + 5), fy + Math.sin(a) * (r1 + 5), 2.4);
    fill(g, fw);
  }
  circ(g, fx, fy, 3.4); fill(g, '#fff6d6');
  // DIFFERENCE: a second, smaller burst appears only on the right.
  for (let i = 0; alt && i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.3;
    line(g, 300 + Math.cos(a) * 7, 52 + Math.sin(a) * 7, 300 + Math.cos(a) * 20, 52 + Math.sin(a) * 20, 2);
    g.strokeStyle = '#e88bb0'; g.stroke();
  }

  // Rooftop skyline.
  g.fillStyle = '#1d2447';
  poly(g, [[0, 250], [0, 196], [64, 176], [128, 196], [128, 250]]);
  g.fill();
  poly(g, [[120, 250], [120, 206], [196, 182], [272, 206], [272, 250]]);
  g.fill();
  poly(g, [[400, 250], [400, 192], [478, 168], [556, 192], [556, 250]]);
  g.fill();
  poly(g, [[548, 250], [548, 210], [584, 196], [584, 250]]);
  g.fill();
  // Pagoda tower (centre-left).
  g.fillStyle = '#2e3866';
  rr(g, 300, 150, 52, 100, 2); g.fill();
  for (let i = 0; i < 3; i++) {
    const y = 148 - i * 34;
    const w = 84 - i * 16;
    poly(g, [[326 - w / 2, y], [326, y - 22], [326 + w / 2, y], [326 + w / 2 - 8, y + 8], [326 - w / 2 + 8, y + 8]]);
    fill(g, '#3a4678');
    if (i < 2) {
      rr(g, 308 + i * 6, y - 30, 36 - i * 12, 24, 2);
      fill(g, '#2e3866');
    }
  }
  line(g, 326, 52, 326, 34, 3); g.strokeStyle = '#e8c86a'; g.stroke();
  circ(g, 326, 31, 4); fill(g, '#ffd76a');
  // Lit windows across the skyline. DIFFERENCE: one window goes dark.
  const winRnd = scatter(55);
  const windows = [];
  for (let i = 0; i < 26; i++) {
    windows.push([18 + winRnd() * 548, 196 + winRnd() * 44]);
  }
  windows.forEach(([x, y], i) => {
    rr(g, x, y, 9, 12, 1.5);
    fill(g, i % 4 ? '#ffd76a' : '#ffb45e');
  });
  // DIFFERENCE: this one skyline window is lit on the left, dark on the right.
  rr(g, 518, 202, 14, 18, 2);
  fill(g, alt ? '#2a3260' : '#ffd76a');
  line(g, 525, 202, 525, 220, 1.6);
  g.strokeStyle = 'rgba(20,26,51,.6)';
  g.stroke();
  // Pagoda windows.
  for (const y of [168, 196, 224]) {
    rr(g, 318, y, 16, 18, 6); fill(g, '#ffd76a');
  }
  // (The market cat is drawn later, sitting on the left stall's awning.)

  // Lantern strings sweeping over the market.
  const strings = [
    [[-6, 150], [150, 216], [300, 158]],
    [[300, 158], [450, 222], [590, 146]],
    [[40, 238], [292, 292], [544, 232]],
  ];
  const lanternCols = ['#e8543f', '#f2a03c', '#e86a8a', '#f7d154', '#5fb8a6'];
  strings.forEach(([p0, p1, p2], si) => {
    g.strokeStyle = 'rgba(230,220,255,.35)';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(p0[0], p0[1]);
    g.quadraticCurveTo(p1[0], p1[1], p2[0], p2[1]);
    g.stroke();
    const n = si === 2 ? 11 : 8;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n;
      const x = (1 - u) * (1 - u) * p0[0] + 2 * (1 - u) * u * p1[0] + u * u * p2[0];
      const y = (1 - u) * (1 - u) * p0[1] + 2 * (1 - u) * u * p1[1] + u * u * p2[1];
      const sway = Math.sin(t * 1.2 + i * 1.3 + si * 2) * 2;
      // DIFFERENCE: one big lantern on the front string changes colour.
      const isBig = si === 2 && i === 8;
      const col = isBig ? (alt ? '#f7d154' : '#e8543f') : lanternCols[(i + si * 2) % lanternCols.length];
      lantern(g, x + sway, y + 16, isBig ? 16 : 11.5, col);
    }
  });

  // Market stalls.
  const stalls = [
    [26, '#b03a4a', '#f2e3c2'],
    [196, null, '#f2e3c2'], // middle awning: DIFFERENCE stripes
    [366, '#2f8f86', '#f2e3c2'],
  ];
  stalls.forEach(([x, colA, colB], si) => {
    const y = 300;
    // Counter and body.
    rr(g, x, y + 44, 150, 62, 3); fill(g, '#4a3a52');
    rr(g, x - 4, y + 40, 158, 10, 3); fill(g, '#6b4e5e');
    // Posts.
    rr(g, x + 4, y - 6, 7, 52, 2); fill(g, '#3a2e42');
    rr(g, x + 139, y - 6, 7, 52, 2); fill(g, '#3a2e42');
    // Awning with scalloped edge.
    const a = colA ?? (alt ? '#7a5fa8' : '#e8a13c');
    for (let i = 0; i < 6; i++) {
      const sx = x - 8 + i * 28;
      poly(g, [[sx, y - 34], [sx + 28, y - 34], [sx + 32, y - 2], [sx - 4, y - 2]]);
      fill(g, i % 2 ? colB : a);
      circ(g, sx + 14, y - 2, 13);
      fill(g, i % 2 ? colB : a);
    }
    g.fillStyle = 'rgba(20,16,40,.25)';
    g.fillRect(x - 8, y + 8, 166, 8);
    // Goods on the counter.
    const goods = scatter(200 + si);
    for (let i = 0; i < 7; i++) {
      const gx = x + 14 + i * 20;
      if (si === 0) {
        // Fruit pyramids.
        circ(g, gx, y + 34, 7); fill(g, ['#e8543f', '#f2a03c', '#a8c256'][i % 3]);
        circ(g, gx + 8, y + 34, 7); fill(g, ['#f2a03c', '#a8c256', '#e8543f'][i % 3]);
        circ(g, gx + 4, y + 24, 7); fill(g, ['#a8c256', '#e8543f', '#f2a03c'][i % 3]);
      } else if (si === 1) {
        // Jars and bottles.
        rr(g, gx, y + 16, 12, 24, 4);
        fill(g, ['#5fb8a6', '#e86a8a', '#f7d154', '#7d9db8'][i % 4]);
        rr(g, gx + 3, y + 10, 6, 7, 2); fill(g, '#e8c86a');
      } else {
        // Paper fans / masks on sticks.
        line(g, gx + 6, y + 40, gx + 6, y + 22, 2.4);
        g.strokeStyle = '#c9a86a'; g.stroke();
        circ(g, gx + 6, y + 14, 10);
        fill(g, ['#f2e3c2', '#e86a8a', '#5fb8a6'][i % 3]);
        circ(g, gx + 3, y + 12, 1.8); fill(g, '#37424e');
        circ(g, gx + 9, y + 12, 1.8); fill(g, '#37424e');
      }
    }
    void goods;
    // Hanging sign. DIFFERENCE: the middle stall's number changes.
    if (si === 1) {
      rr(g, x + 52, y + 56, 46, 34, 5); fill(g, '#f2e3c2');
      g.strokeStyle = '#8c3a2f'; g.lineWidth = 2.4; g.stroke();
      text(g, alt ? '3' : '8', x + 75, y + 74, 24, '#b03a4a', 800, 'center', 'Georgia, serif');
    } else {
      rr(g, x + 56, y + 56, 38, 34, 5); fill(g, '#f2e3c2');
      g.strokeStyle = '#8c3a2f'; g.lineWidth = 2.4; g.stroke();
      // A painted star / moon motif.
      if (si === 0) {
        g.fillStyle = '#e8a13c';
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;
          const rad = i % 2 ? 6 : 13;
          const px = x + 75 + Math.cos(ang) * rad;
          const py = y + 73 + Math.sin(ang) * rad;
          if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath();
        g.fill();
      } else {
        circ(g, x + 75, y + 73, 11); fill(g, '#e8c86a');
        circ(g, x + 81, y + 69, 9); fill(g, '#f2e3c2');
      }
    }
  });

  // The market cat, sitting on the left stall's awning.
  // DIFFERENCE: present on the left, gone on the right.
  if (!alt) cat(g, 66, 256, 0.85, '#10142c', null);

  // People browsing (silhouettes with coloured hats).
  const people = [
    [112, 428, '#e8543f', 1],
    [306, 436, null, 1.08], // middle hat: DIFFERENCE colour
    [176, 438, '#5fb8a6', 0.94],
    [500, 434, '#f7d154', 1.02],
  ];
  for (const [x, y, hat, s] of people) {
    ell(g, x, y + 26 * s, 17 * s, 4.4); fill(g, 'rgba(10,10,30,.4)');
    // Coat.
    poly(g, [[x - 13 * s, y + 26 * s], [x - 9 * s, y - 16 * s], [x + 9 * s, y - 16 * s], [x + 13 * s, y + 26 * s]]);
    fill(g, '#2c3358');
    circ(g, x, y - 24 * s, 9 * s); fill(g, '#e8b48c');
    // Hat.
    const hatCol = hat ?? (alt ? '#5fb8a6' : '#e86a8a');
    ell(g, x, y - 30 * s, 14 * s, 4 * s); fill(g, hatCol);
    rr(g, x - 8 * s, y - 42 * s, 16 * s, 12 * s, 4); fill(g, hatCol);
    // Shopping bag.
    rr(g, x + 13 * s, y + 2 * s, 13 * s, 16 * s, 2); fill(g, '#e8c86a');
    g.strokeStyle = '#b08954'; g.lineWidth = 2;
    g.beginPath(); g.arc(x + 19.5 * s, y + 2 * s, 5 * s, Math.PI, 0); g.stroke();
  }
  // Child with a balloon. DIFFERENCE: the balloon is missing on the right.
  const cx = 404;
  const cy = 442;
  poly(g, [[cx - 9, cy + 20], [cx - 6, cy - 8], [cx + 6, cy - 8], [cx + 9, cy + 20]]);
  fill(g, '#7a4a6e');
  circ(g, cx, cy - 15, 7.4); fill(g, '#e8b48c');
  ell(g, cx, cy - 20, 10, 3.4); fill(g, '#f2a03c');
  line(g, cx + 7, cy - 4, cx + 18, cy - 20, 3.4);
  g.strokeStyle = '#7a4a6e'; g.stroke();
  if (!alt) {
    const bob = Math.sin(t * 1.6) * 3;
    g.strokeStyle = 'rgba(240,235,255,.7)';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(cx + 18, cy - 20);
    g.quadraticCurveTo(cx + 26, cy - 44 + bob, cx + 22, cy - 66 + bob);
    g.stroke();
    ell(g, cx + 22, cy - 84 + bob, 15, 18); fill(g, '#e8543f');
    ell(g, cx + 16, cy - 92 + bob, 5, 8, -0.4); fill(g, 'rgba(255,255,255,.45)');
    poly(g, [[cx + 18, cy - 67 + bob], [cx + 26, cy - 67 + bob], [cx + 22, cy - 61 + bob]]);
    fill(g, '#b03a2f');
  }

  // River strip with reflections along the bottom.
  g.fillStyle = grad(g, 0, 452, 0, 468, [[0, '#232b52'], [1, '#1a2145']]);
  g.fillRect(0, 452, SCENE_W, 16);
  const refl = scatter(88);
  for (let i = 0; i < 30; i++) {
    const x = refl() * SCENE_W;
    const y = 455 + refl() * 10;
    g.strokeStyle = `rgba(255,${170 + Math.floor(refl() * 60)},90,${0.25 + refl() * 0.4})`;
    line(g, x, y, x + 8 + refl() * 18, y, 1.8);
    g.stroke();
  }
  // A little boat with a lantern, bottom-right. DIFFERENCE: lantern colour.
  g.fillStyle = '#141a33';
  poly(g, [[502, 450], [578, 450], [566, 463], [514, 463]]);
  g.fill();
  line(g, 540, 450, 540, 422, 3); g.strokeStyle = '#141a33'; g.stroke();
  lantern(g, 540, 412, 9.5, alt ? '#5fb8a6' : '#e8543f');
}

// ---------- level table ----------

export const LEVELS = [
  {
    name: 'Harbor Dawn',
    sub: 'The fishing fleet wakes up',
    draw: drawHarbor,
    diffs: [
      { x: 462, y: 58, r: 30, label: 'A gull has flown away' },
      { x: 70, y: 104, r: 30, label: 'The lighthouse lamp went dark' },
      { x: 292, y: 182, r: 30, label: 'The middle bunting flag changed colour' },
      { x: 332, y: 278, r: 42, label: 'The big sail changed colour' },
      { x: 80, y: 380, r: 34, label: 'The harbour cat changed its coat' },
      { x: 454, y: 414, r: 32, label: 'The apples ripened the other way' },
      { x: 530, y: 368, r: 34, label: 'The pier number changed' },
    ],
  },
  {
    name: 'The Wren Café Garden',
    sub: 'Tea, cake and one sleepy cat',
    draw: drawCafe,
    diffs: [
      { x: 76, y: 204, r: 30, label: 'The café clock tells another time' },
      { x: 247, y: 252, r: 32, label: 'The window cat has moved on' },
      { x: 416, y: 158, r: 30, label: 'One string-light bulb turned violet' },
      { x: 196, y: 315, r: 40, label: 'The awning stripes changed colour' },
      { x: 372, y: 326, r: 34, label: "Today's special is different" },
      { x: 216, y: 368, r: 42, label: 'The middle umbrella changed colour' },
      { x: 532, y: 382, r: 34, label: 'The bicycle basket holds something else' },
      { x: 352, y: 436, r: 34, label: "The dog's bandana changed colour" },
      { x: 195, y: 448, r: 38, label: 'One flower bed bloomed violet' },
    ],
  },
  {
    name: 'Lantern Night Market',
    sub: 'Eleven secrets under the lanterns',
    draw: drawNight,
    diffs: [
      { x: 128, y: 78, r: 40, label: 'The firework burst changed colour' },
      { x: 508, y: 66, r: 38, label: 'The moon filled itself in' },
      { x: 74, y: 238, r: 32, label: 'The market cat slipped away' },
      { x: 429, y: 269, r: 32, label: 'A front lantern changed colour' },
      { x: 271, y: 282, r: 40, label: 'The middle stall awning changed colour' },
      { x: 271, y: 374, r: 34, label: "The stall's number changed" },
      { x: 426, y: 360, r: 34, label: 'A balloon floated away' },
      { x: 306, y: 400, r: 32, label: "A shopper's hat changed colour" },
      { x: 540, y: 412, r: 30, label: "The boat lantern changed colour" },
      { x: 525, y: 211, r: 28, label: 'A skyline window went dark' },
      { x: 300, y: 52, r: 32, label: 'A second firework joined in' },
    ],
  },
];
