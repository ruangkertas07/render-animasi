// KIT royalcourt: Canvas2D painters for Charles II's court (1660s Whitehall) + the glassworks + analogy sets.
// Style = family A "illustrated diorama": flat fills, drawn ink line detail (joints, seams, folds), soft large gradients. No photo textures.
import * as THREE from 'three';
export const RC_INK = '#2a1b3d';
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const T = (c: HTMLCanvasElement, wrap = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const rep = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t; };
const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, a: number, rnd: () => number, s = 3, col = '42,27,61') => { for (let k = 0; k < n; k++) { g.fillStyle = `rgba(${col},${rnd() * a})`; g.fillRect(rnd() * w, rnd() * h, s, s); } };
const vgrad = (g: CanvasRenderingContext2D, w: number, h: number, stops: [number, string][]) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
const vein = (g: CanvasRenderingContext2D, x: number, y: number, rnd: () => number, col: string, len = 120) => { g.strokeStyle = col; g.lineWidth = 1 + rnd() * 1.5; g.beginPath(); g.moveTo(x, y); let a = rnd() * 6.3; for (let i = 0; i < 8; i++) { a += (rnd() - 0.5) * 1.2; x += Math.cos(a) * len / 8; y += Math.sin(a) * len / 8; g.lineTo(x, y); } g.stroke(); };

/** checker marble floor: 1 texture = 2 x 2 m (4 squares). cream Carrara + plum-navy marble, drawn veins, ink joints */
export function paintMarble() {
  const [c, g] = cv(512, 512), rnd = R(41), s = 256;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const dark = (i + j) % 2 === 1, x = i * s, y = j * s;
    const gr = g.createLinearGradient(x, y, x + s, y + s); gr.addColorStop(0, dark ? '#3a3157' : '#f4ead6'); gr.addColorStop(1, dark ? '#2b2444' : '#e6d8bd'); g.fillStyle = gr; g.fillRect(x, y, s, s);
    g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip();
    for (let k = 0; k < 7; k++) vein(g, x + rnd() * s, y + rnd() * s, rnd, dark ? `rgba(170,160,220,${0.18 + rnd() * 0.2})` : `rgba(120,100,120,${0.14 + rnd() * 0.18})`, 90 + rnd() * 140);
    g.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.5)'; g.fillRect(x + 6, y + 6, s - 12, 6); g.fillRect(x + 6, y + 6, 6, s - 12);
    g.fillStyle = 'rgba(42,27,61,.16)'; g.fillRect(x + 6, y + s - 12, s - 12, 6); g.fillRect(x + s - 12, y + 6, 6, s - 12);
    g.restore();
  }
  g.strokeStyle = 'rgba(42,27,61,.75)'; g.lineWidth = 5; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  speck(g, 512, 512, 900, 0.06, rnd, 3);
  return rep(T(c));
}
/** cream ashlar stone with drawn joints; 1 texture = 2 m wide x 2 m tall (4 courses) */
export function paintStone(base = '#ddd6c4') {
  const [c, g] = cv(512, 512), rnd = R(7), ch = 128;
  g.fillStyle = '#b9a888'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 4; r++) { const off = r % 2 ? 128 : 0; for (let i = -1; i < 3; i++) {
    const x = i * 256 + off, y = r * ch, col = new THREE.Color(base).offsetHSL((rnd() - 0.5) * 0.02, (rnd() - 0.5) * 0.05, (rnd() - 0.5) * 0.06);
    const gr = g.createLinearGradient(x, y, x, y + ch); gr.addColorStop(0, '#' + col.clone().offsetHSL(0, 0, 0.04).getHexString()); gr.addColorStop(1, '#' + col.clone().offsetHSL(0.01, 0.02, -0.05).getHexString());
    g.fillStyle = gr; g.fillRect(x + 3, y + 3, 250, ch - 6);
    g.fillStyle = 'rgba(255,250,235,.35)'; g.fillRect(x + 3, y + 3, 250, 4);
    g.strokeStyle = 'rgba(42,27,61,.12)'; g.lineWidth = 2; for (let k = 0; k < 2; k++) { g.beginPath(); const sx = x + 20 + rnd() * 200, sy = y + 20 + rnd() * 80; g.moveTo(sx, sy); g.lineTo(sx + 12 + rnd() * 20, sy + rnd() * 14); g.stroke(); }
  } }
  g.strokeStyle = 'rgba(42,27,61,.6)'; g.lineWidth = 3; for (let r = 0; r <= 4; r++) { g.beginPath(); g.moveTo(0, r * ch); g.lineTo(512, r * ch); g.stroke(); }
  for (let r = 0; r < 4; r++) { const off = r % 2 ? 128 : 0; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(i * 256 + off, r * ch); g.lineTo(i * 256 + off, r * ch + ch); g.stroke(); } }
  speck(g, 512, 512, 700, 0.07, rnd, 3);
  return rep(T(c));
}
/** royal red carpet runner: gold border bands, repeating lozenge medallions. u = across (1 tex), v = along (1 tex = 2 m) */
export function paintRunner() {
  const [c, g] = cv(256, 512), rnd = R(3);
  g.fillStyle = '#a8202c'; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 128) { g.save(); g.translate(128, y + 64);
    g.fillStyle = '#7e1424'; g.beginPath(); g.moveTo(0, -54); g.lineTo(48, 0); g.lineTo(0, 54); g.lineTo(-48, 0); g.closePath(); g.fill();
    g.strokeStyle = '#e9b84a'; g.lineWidth = 4; g.stroke(); g.fillStyle = '#e9b84a'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
    for (const [dx, dy] of [[0, -30], [0, 30], [-26, 0], [26, 0]]) { g.beginPath(); g.arc(dx, dy, 4, 0, 7); g.fill(); }
    g.restore(); }
  for (const x of [0, 226]) { g.fillStyle = '#e2ae3e'; g.fillRect(x, 0, 30, 512); g.fillStyle = '#20307a'; g.fillRect(x + 8, 0, 14, 512); g.fillStyle = '#e2ae3e'; for (let y = 8; y < 512; y += 24) { g.beginPath(); g.arc(x + 15, y, 4, 0, 7); g.fill(); } }
  g.strokeStyle = 'rgba(42,27,61,.55)'; g.lineWidth = 3; for (const x of [30, 226]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
  speck(g, 256, 512, 1500, 0.08, rnd, 2);
  return rep(T(c));
}
/** quilted red velvet with gold studs (throne, cushion, canopy). 1 tex = 0.5 m */
export function paintVelvet(base = '#b3202e') {
  const [c, g] = cv(256, 256), rnd = R(13);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 64; const gr = g.createRadialGradient(x, y + 32, 4, x, y + 32, 40); gr.addColorStop(0, 'rgba(255,170,160,.28)'); gr.addColorStop(1, 'rgba(60,0,20,.18)'); g.fillStyle = gr; g.fillRect(x - 40, y - 8, 80, 80); }
  g.strokeStyle = 'rgba(70,6,22,.55)'; g.lineWidth = 3; for (let k = -4; k < 8; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64 + 256, 256); g.moveTo(k * 64 + 256, 0); g.lineTo(k * 64, 256); g.stroke(); }
  g.fillStyle = '#f0c45a'; for (let k = -4; k < 8; k++) for (let m = 0; m < 9; m++) { const x = k * 64 + m * 32, y = m * 32; if (x >= -4 && x <= 260) { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); } }
  speck(g, 256, 256, 600, 0.06, rnd, 2);
  return rep(T(c));
}
/** woven tapestry: border + hunt scene (variant 0) or garden & palace (1). 2:3 portrait */
export function paintTapestry(v = 0) {
  const [c, g] = cv(512, 768), rnd = R(20 + v);
  vgrad(g, 512, 768, [[0, v ? '#9cc0c8' : '#a9c3b4'], [0.45, v ? '#e8dcb0' : '#e7d7a4'], [0.5, '#6f8f4a'], [1, '#3e5a34']]);
  g.fillStyle = 'rgba(60,90,60,.75)'; for (let i = 0; i < 5; i++) { const x = 60 + i * 100 + rnd() * 30, y = 330 + rnd() * 30; g.beginPath(); g.ellipse(x, y, 50 + rnd() * 20, 70 + rnd() * 20, 0, 0, 7); g.fill(); g.fillStyle = '#4a3020'; g.fillRect(x - 6, y + 50, 12, 70); g.fillStyle = `rgba(${60 + rnd() * 40},${100 + rnd() * 30},60,.85)`; }
  if (v === 0) { // horse + rider + stag
    g.fillStyle = '#e8e0d0'; g.beginPath(); g.ellipse(200, 520, 80, 38, 0, 0, 7); g.fill(); g.fillRect(140, 540, 12, 70); g.fillRect(250, 540, 12, 70); g.fillRect(170, 545, 12, 65); g.fillRect(225, 545, 12, 65);
    g.beginPath(); g.moveTo(270, 500); g.lineTo(320, 440); g.lineTo(335, 455); g.lineTo(290, 530); g.fill();
    g.fillStyle = '#8a2230'; g.fillRect(185, 430, 30, 70); g.fillStyle = '#f2dcc0'; g.beginPath(); g.arc(200, 418, 16, 0, 7); g.fill();
    g.fillStyle = '#9a6a3a'; g.beginPath(); g.ellipse(400, 560, 50, 26, 0, 0, 7); g.fill(); g.fillRect(365, 575, 8, 50); g.fillRect(425, 575, 8, 50); g.beginPath(); g.moveTo(440, 545); g.lineTo(470, 500); g.lineTo(478, 512); g.lineTo(452, 560); g.fill();
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(470, 500); g.lineTo(460, 460); g.moveTo(470, 500); g.lineTo(495, 465); g.moveTo(463, 475); g.lineTo(448, 466); g.stroke();
  } else { // palace on hill + fountain + peacocks
    g.fillStyle = '#efe2c4'; g.fillRect(150, 270, 220, 90); g.fillStyle = '#5a6a9a'; g.beginPath(); g.moveTo(140, 270); g.lineTo(260, 210); g.lineTo(380, 270); g.fill();
    g.fillStyle = '#3a3a5a'; for (let i = 0; i < 6; i++) g.fillRect(165 + i * 34, 295, 16, 30);
    g.fillStyle = '#cfe4ea'; g.beginPath(); g.ellipse(256, 600, 110, 30, 0, 0, 7); g.fill(); g.fillStyle = '#d8ccb0'; g.fillRect(244, 500, 24, 100); g.beginPath(); g.arc(256, 495, 22, 0, 7); g.fill();
    g.strokeStyle = 'rgba(200,235,245,.9)'; g.lineWidth = 4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 480); g.quadraticCurveTo(256 + s * 60, 440, 256 + s * 90, 590); g.stroke(); }
  }
  // flowers in the foreground + thread texture
  for (let i = 0; i < 70; i++) { g.fillStyle = ['#d8504a', '#f0c050', '#f4e8d8', '#9a5ab0'][i % 4]; g.beginPath(); g.arc(rnd() * 512, 640 + rnd() * 120, 4 + rnd() * 5, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(42,27,61,.08)'; g.lineWidth = 1; for (let y = 0; y < 768; y += 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  // woven border
  const bw = 46; g.lineWidth = bw; g.strokeStyle = '#7a2030'; g.strokeRect(bw / 2, bw / 2, 512 - bw, 768 - bw);
  g.lineWidth = 6; g.strokeStyle = '#e2b04a'; g.strokeRect(10, 10, 492, 748); g.strokeRect(bw - 4, bw - 4, 512 - 2 * bw + 8, 768 - 2 * bw + 8);
  g.fillStyle = '#e2b04a'; for (let x = 30; x < 500; x += 34) { g.beginPath(); g.arc(x, 23, 6, 0, 7); g.arc(x, 745, 6, 0, 7); g.fill(); } for (let y = 30; y < 760; y += 34) { g.beginPath(); g.arc(23, y, 6, 0, 7); g.arc(489, y, 6, 0, 7); g.fill(); }
  return T(c);
}
/** hanging banner with swallowtail cut-out: 0 = red + gold lion, 1 = blue + gold harp, 2 = gold + red rose. alpha cut */
export function paintBanner(v = 0) {
  const [c, g] = cv(256, 640), bg = ['#b3202e', '#24408f', '#e2ae3e'][v], fg = ['#f2c14e', '#f2c14e', '#b3202e'][v];
  g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(256, 640); g.lineTo(128, 540); g.lineTo(0, 640); g.closePath();
  g.fillStyle = bg; g.fill(); g.lineWidth = 14; g.strokeStyle = v === 2 ? '#7e1424' : '#e2ae3e'; g.stroke();
  const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, 'rgba(42,27,61,.35)'); gr.addColorStop(0.3, 'rgba(255,255,255,.08)'); gr.addColorStop(0.6, 'rgba(42,27,61,.12)'); gr.addColorStop(1, 'rgba(42,27,61,.4)'); g.fillStyle = gr; g.fill();
  g.save(); g.translate(128, 260); g.fillStyle = fg; g.strokeStyle = RC_INK; g.lineWidth = 4;
  if (v === 0) { // rampant lion (simplified)
    g.beginPath(); g.moveTo(-40, 90); g.lineTo(-30, 20); g.lineTo(-50, -20); g.lineTo(-20, -70); g.lineTo(10, -80); g.lineTo(30, -60); g.lineTo(20, -40); g.lineTo(40, -30); g.lineTo(20, -10); g.lineTo(30, 30); g.lineTo(50, 60); g.lineTo(30, 90); g.lineTo(10, 50); g.lineTo(-10, 90); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-40, 40); g.quadraticCurveTo(-80, 0, -60, -50); g.lineWidth = 8; g.strokeStyle = fg; g.stroke();
  } else if (v === 1) { // harp
    g.beginPath(); g.moveTo(-50, 80); g.quadraticCurveTo(-60, -60, 10, -90); g.quadraticCurveTo(60, -40, 50, 80); g.closePath(); g.lineWidth = 12; g.strokeStyle = fg; g.stroke();
    g.lineWidth = 3; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 12, -60 + Math.abs(i) * 6); g.lineTo(i * 12, 78); g.stroke(); }
  } else { // tudor rose
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; g.beginPath(); g.arc(Math.cos(a) * 34, Math.sin(a) * 34, 34, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#f4ead6'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e2ae3e'; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill();
  }
  g.restore();
  for (let y = 20; y < 110; y += 22) { g.fillStyle = 'rgba(42,27,61,.15)'; g.fillRect(14, y, 228, 3); }
  return T(c);
}
/** oil portrait (no frame): 0 = the king (black periwig), 1 = a lady, 2 = a ship at sea, 3 = landscape */
export function paintPortrait(v = 0) {
  const [c, g] = cv(256, 320), rnd = R(50 + v);
  if (v >= 2) {
    vgrad(g, 256, 320, v === 2 ? [[0, '#8fb0c8'], [0.55, '#e8d2a4'], [0.6, '#3a6080'], [1, '#203a55']] : [[0, '#a8c4d8'], [0.5, '#f0dcac'], [0.55, '#7a9a4a'], [1, '#3a5a2a']]);
    if (v === 2) { g.fillStyle = '#5a3a22'; g.beginPath(); g.moveTo(60, 200); g.lineTo(200, 200); g.lineTo(180, 230); g.lineTo(80, 230); g.fill(); g.fillStyle = '#f4ead6'; for (const [x, h] of [[100, 90], [135, 110], [170, 80]]) { g.fillRect(x - 2, 200 - h, 4, h); g.beginPath(); g.moveTo(x - 24, 195 - h * 0.2); g.quadraticCurveTo(x, 190 - h * 0.6, x - 22, 200 - h * 0.95); g.lineTo(x + 22, 200 - h * 0.95); g.quadraticCurveTo(x + 30, 190 - h * 0.6, x + 24, 195 - h * 0.2); g.fill(); } g.fillStyle = '#b3202e'; g.fillRect(133, 82, 18, 10); }
    else { g.fillStyle = '#4a6a3a'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(rnd() * 256, 170 + rnd() * 20, 20 + rnd() * 20, 0, 7); g.fill(); } g.fillStyle = '#f0e8d8'; g.fillRect(150, 140, 50, 34); g.fillStyle = '#a04a3a'; g.beginPath(); g.moveTo(145, 140); g.lineTo(175, 118); g.lineTo(205, 140); g.fill(); }
  } else {
    const bg = g.createRadialGradient(128, 120, 10, 128, 160, 220); bg.addColorStop(0, v ? '#6a5a7a' : '#5a3a3a'); bg.addColorStop(1, '#1e1628'); g.fillStyle = bg; g.fillRect(0, 0, 256, 320);
    g.fillStyle = v ? '#3a5aa0' : '#2a2a3a'; g.beginPath(); g.moveTo(30, 320); g.quadraticCurveTo(40, 200, 128, 190); g.quadraticCurveTo(216, 200, 226, 320); g.fill(); // body
    if (!v) { g.fillStyle = '#b3202e'; g.beginPath(); g.moveTo(60, 320); g.quadraticCurveTo(70, 240, 128, 236); g.lineTo(150, 320); g.fill(); g.strokeStyle = '#e2ae3e'; g.lineWidth = 5; g.beginPath(); g.moveTo(80, 250); g.lineTo(190, 320); g.stroke(); }
    g.fillStyle = '#f4ece0'; g.beginPath(); g.ellipse(128, 196, 44, 14, 0, 0, 7); g.fill(); // lace collar
    g.fillStyle = v ? '#8a5a2a' : '#16111c'; g.beginPath(); g.ellipse(128, 120, 66, 86, 0, 0, 7); g.fill(); // wig / hair
    g.fillStyle = '#f2d6bd'; g.beginPath(); g.ellipse(128, 118, 36, 44, 0, 0, 7); g.fill();
    g.fillStyle = v ? '#8a5a2a' : '#16111c'; g.beginPath(); g.ellipse(128, 84, 40, 18, 0, Math.PI, 0); g.fill();
    g.fillStyle = RC_INK; g.fillRect(110, 112, 8, 5); g.fillRect(138, 112, 8, 5); if (!v) { g.fillRect(116, 140, 24, 3); } else { g.fillStyle = '#c04a5a'; g.fillRect(120, 142, 16, 4); }
    if (v) { g.fillStyle = '#f4f0e8'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(98 + i * 10, 200, 4, 0, 7); g.fill(); } }
  }
  g.strokeStyle = 'rgba(30,20,10,.25)'; g.lineWidth = 1; for (let k = 0; k < 140; k++) { const x = rnd() * 256, y = rnd() * 320; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 1); g.stroke(); } // craquelure
  const vg = g.createRadialGradient(128, 160, 80, 128, 160, 200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,10,20,.45)'); g.fillStyle = vg; g.fillRect(0, 0, 256, 320);
  return T(c);
}
/** tall leaded window: diamond quarries over a bright sky with Thames-side rooftops, round-arched top. emissive-ish */
export function paintWindow() {
  const [c, g] = cv(256, 640), rnd = R(77);
  vgrad(g, 256, 640, [[0, '#6f9ee0'], [0.45, '#cfe0f4'], [0.72, '#fff1d4'], [1, '#f4d6a8']]);
  g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(rnd() * 256, 80 + rnd() * 220, 40 + rnd() * 30, 14 + rnd() * 8, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(120,130,170,.55)'; g.beginPath(); g.moveTo(0, 520); for (let x = 0; x <= 256; x += 16) g.lineTo(x, 470 + (x % 48 === 0 ? -30 : 0) + rnd() * 16); g.lineTo(256, 640); g.lineTo(0, 640); g.fill();
  g.fillStyle = 'rgba(120,130,170,.6)'; g.fillRect(150, 400, 26, 90); g.beginPath(); g.moveTo(146, 400); g.lineTo(163, 350); g.lineTo(180, 400); g.fill(); // spire
  g.strokeStyle = 'rgba(42,27,61,.55)'; g.lineWidth = 2.5; for (let k = -20; k < 30; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 640 * 0.5, 640); g.moveTo(k * 32 + 320, 0); g.lineTo(k * 32, 640); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let k = 0; k < 40; k++) { const x = rnd() * 256, y = rnd() * 640; g.fillRect(x, y, 10, 3); }
  g.strokeStyle = '#3a3044'; g.lineWidth = 10; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 640); g.moveTo(0, 330); g.lineTo(256, 330); g.stroke();
  return T(c);
}
/** coffered gilded ceiling, painted sky panels (Rubens ceiling nod). 1 tex = 4 x 4 m */
export function paintCeiling() {
  const [c, g] = cv(512, 512), rnd = R(91);
  g.fillStyle = '#c99a3e'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i * 256 + 30, y = j * 256 + 30, w = 196;
    const gr = g.createLinearGradient(x, y, x, y + w); gr.addColorStop(0, '#7fa6dc'); gr.addColorStop(1, '#f2d8b0'); g.fillStyle = gr; g.fillRect(x, y, w, w);
    g.fillStyle = 'rgba(255,248,235,.9)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + 30 + rnd() * 140, y + 60 + rnd() * 110, 30 + rnd() * 20, 14, 0, 0, 7); g.fill(); }
    g.fillStyle = '#e8b890'; g.beginPath(); g.arc(x + 70 + rnd() * 60, y + 90 + rnd() * 30, 14, 0, 7); g.fill(); g.fillStyle = '#b3202e'; g.beginPath(); g.ellipse(x + 110, y + 120, 40, 12, 0.4, 0, 7); g.fill();
    g.lineWidth = 12; g.strokeStyle = '#f2cc6a'; g.strokeRect(x - 6, y - 6, w + 12, w + 12); g.lineWidth = 4; g.strokeStyle = RC_INK; g.strokeRect(x - 12, y - 12, w + 24, w + 24); g.strokeRect(x, y, w, w);
  }
  g.fillStyle = '#7a5418'; for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) { g.beginPath(); g.arc(i * 256, j * 256, 16, 0, 7); g.fill(); }
  return rep(T(c));
}
/** royal arms: quartered shield + garter + crown + supporters' silhouettes. alpha */
export function paintArms() {
  const [c, g] = cv(512, 512); g.lineJoin = 'round';
  g.save(); g.translate(256, 290);
  g.fillStyle = '#24408f'; g.strokeStyle = '#e2ae3e'; g.lineWidth = 22; g.beginPath(); g.ellipse(0, 0, 150, 170, 0, 0, 7); g.fill(); g.stroke(); // garter
  g.fillStyle = '#e2ae3e'; g.font = '900 22px Georgia, serif'; g.textAlign = 'center'; g.fillText('HONI SOIT QUI MAL Y PENSE', 0, 158);
  g.beginPath(); g.moveTo(-100, -120); g.lineTo(100, -120); g.lineTo(100, 20); g.quadraticCurveTo(100, 120, 0, 140); g.quadraticCurveTo(-100, 120, -100, 20); g.closePath(); g.save(); g.clip();
  const q: [number, number, string][] = [[-100, -120, '#b3202e'], [0, -120, '#24408f'], [-100, 10, '#e2ae3e'], [0, 10, '#24408f']];
  q.forEach(([x, y, col]) => { g.fillStyle = col; g.fillRect(x, y, 100, 130); });
  g.fillStyle = '#f2c14e'; for (const [x, y] of [[-50, -95], [-50, -60], [-50, -25], [50, 45], [50, 80]]) { g.beginPath(); g.ellipse(x, y, 26, 10, 0, 0, 7); g.fill(); }
  g.fillStyle = '#b3202e'; g.beginPath(); g.ellipse(-50, 70, 24, 30, 0, 0, 7); g.fill();
  g.fillStyle = '#f2c14e'; for (const [x, y] of [[30, -90], [70, -90], [50, -50]]) { g.beginPath(); g.moveTo(x, y - 14); g.lineTo(x + 10, y + 10); g.lineTo(x - 10, y + 10); g.fill(); }
  g.restore(); g.lineWidth = 8; g.strokeStyle = RC_INK; g.stroke();
  g.restore();
  // crown on top
  g.fillStyle = '#f2c14e'; g.strokeStyle = RC_INK; g.lineWidth = 6; g.beginPath(); g.moveTo(186, 110); g.lineTo(200, 40); g.lineTo(230, 80); g.lineTo(256, 20); g.lineTo(282, 80); g.lineTo(312, 40); g.lineTo(326, 110); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#b3202e'; g.fillRect(190, 96, 132, 16); g.strokeRect(190, 96, 132, 16);
  return T(c);
}
/** white linen tablecloth with drawn folds; 1 tex = 1 m */
export function paintLinen() { const [c, g] = cv(256, 256), rnd = R(5); g.fillStyle = '#f5efe2'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(120,110,160,.0)'); gr.addColorStop(0.7, 'rgba(120,110,160,.16)'); gr.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = gr; g.fillRect(x, 0, 32, 256); }
  g.strokeStyle = 'rgba(42,27,61,.18)'; g.lineWidth = 2; for (let x = 24; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (rnd() - 0.5) * 6, 256); g.stroke(); }
  return rep(T(c)); }
/** gilt picture-frame moulding / gold leaf with ink lines */
export function paintGilt() { const [c, g] = cv(128, 128); vgrad(g, 128, 128, [[0, '#ffe39a'], [0.35, '#e2ae3e'], [0.6, '#a8701e'], [1, '#e9bd56']]); g.strokeStyle = 'rgba(42,27,61,.5)'; g.lineWidth = 3; for (const y of [20, 64, 108]) { g.beginPath(); g.moveTo(0, y); g.lineTo(128, y); g.stroke(); } g.fillStyle = 'rgba(255,250,220,.6)'; for (let x = 8; x < 128; x += 16) { g.beginPath(); g.arc(x, 42, 4, 0, 7); g.fill(); } return rep(T(c)); }
/** soft round glow (additive sprites: candle halos, furnace, sparks) */
export function paintGlow(inner = 'rgba(255,240,200,1)', mid = 'rgba(255,180,80,.35)') { const [c, g] = cv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.25, mid); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return T(c); }
/** 4-point star sparkle (specular glint on glass) */
export function paintStar() { const [c, g] = cv(128, 128); g.translate(64, 64); const gl = g.createRadialGradient(0, 0, 0, 0, 0, 40); gl.addColorStop(0, 'rgba(255,255,255,1)'); gl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gl; g.fillRect(-64, -64, 128, 128);
  g.fillStyle = '#fff'; for (let k = 0; k < 4; k++) { g.save(); g.rotate((k * Math.PI) / 2); g.beginPath(); g.moveTo(0, -62); g.quadraticCurveTo(3, -6, 0, 0); g.quadraticCurveTo(-3, -6, 0, -62); g.lineTo(5, -4); g.lineTo(-5, -4); g.fill(); g.restore(); }
  g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); return T(c); }
/** vertical light shaft: bright top fading down + soft sides (additive) */
export function paintShaft() { const [c, g] = cv(64, 256); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,236,190,.9)'); gr.addColorStop(0.6, 'rgba(255,220,170,.4)'); gr.addColorStop(1, 'rgba(255,210,160,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const sx = g.createLinearGradient(0, 0, 64, 0); sx.addColorStop(0, 'rgba(0,0,0,1)'); sx.addColorStop(0.3, 'rgba(0,0,0,0)'); sx.addColorStop(0.7, 'rgba(0,0,0,0)'); sx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sx; g.fillRect(0, 0, 64, 256); return T(c); }
/** studio backdrop (analogy set): warm cream center, cool blue edges */
export function paintBackdrop(a = '#fbe9c6', b = '#5f86d8') { const [c, g] = cv(512, 512); const gr = g.createRadialGradient(256, 230, 30, 256, 256, 400); gr.addColorStop(0, a); gr.addColorStop(0.55, '#f0c79a'); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 18; for (let k = 0; k < 14; k++) { const a0 = (k / 14) * Math.PI * 2; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.cos(a0) * 400, 256 + Math.sin(a0) * 400); g.stroke(); } return T(c); }
/** water cross-section (bucket cutaway): bright surface line + meniscus at the top, teal -> deep blue, caustic net, bubbles */
export function paintWater() { const [c, g] = cv(256, 256), rnd = R(8); vgrad(g, 256, 256, [[0, '#8fe4ee'], [0.08, '#5fc4dc'], [0.45, '#2f88c0'], [1, '#183a80']]);
  g.strokeStyle = 'rgba(220,255,255,.35)'; g.lineWidth = 2.5; for (let k = 0; k < 30; k++) { const x = rnd() * 256, y = 20 + rnd() * 200; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 10, y - 9, x + 22, y + 9, x + 34, y - 2); g.stroke(); }
  for (let k = 0; k < 14; k++) { const x = rnd() * 256, y = 40 + rnd() * 200, r = 2 + rnd() * 5; g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = 'rgba(230,255,255,.35)'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); }
  g.fillStyle = '#f4ffff'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 12); g.quadraticCurveTo(10, 6, 24, 7); g.lineTo(232, 7); g.quadraticCurveTo(246, 6, 256, 12); g.lineTo(256, 0); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(0, 10, 256, 3); return T(c); }
/** pig bladder skin: pale cream-pink, soft blotches, faint irregular capillaries (organic, no seams) */
export function paintBladder() { const [c, g] = cv(512, 256), rnd = R(29); g.fillStyle = '#f5dccb'; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 40; k++) { const x = rnd() * 512, y = rnd() * 256, r = 14 + rnd() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rnd() < 0.5 ? 'rgba(236,170,160,.35)' : 'rgba(255,245,230,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  g.lineCap = 'round'; for (let k = 0; k < 12; k++) { let x = rnd() * 512, y = rnd() * 256, a = rnd() * 6.3; g.strokeStyle = `rgba(200,110,110,${0.18 + rnd() * 0.15})`; g.lineWidth = 1 + rnd() * 1.2; g.beginPath(); g.moveTo(x, y);
    for (let i = 0; i < 9; i++) { a += (rnd() - 0.5) * 1.4; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }
  return T(c); }
/** furnace mouth: white-hot core -> orange -> red, flame tongues */
export function paintFire() { const [c, g] = cv(256, 256), rnd = R(4); const gr = g.createRadialGradient(128, 170, 10, 128, 150, 150); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(0.3, '#ffd25a'); gr.addColorStop(0.65, '#ff7a1f'); gr.addColorStop(1, '#a8240e'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,250,210,.7)'; for (let k = 0; k < 9; k++) { const x = 30 + rnd() * 196; g.beginPath(); g.moveTo(x - 16, 256); g.quadraticCurveTo(x - 10, 150, x + (rnd() - 0.5) * 30, 90 + rnd() * 60); g.quadraticCurveTo(x + 10, 150, x + 16, 256); g.fill(); } return T(c); }
/** cut-face of the drop: unused fallback */
export function paintWood(base: string, planks = 4, seed = 3, vertical = false) {
  const [c, g] = cv(256, 256), rnd = R(seed), ph = 256 / planks; g.save(); if (vertical) { g.translate(256, 0); g.rotate(Math.PI / 2); }
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let p = 0; p < planks; p++) { const y0 = p * ph; g.fillStyle = `rgba(${rnd() < 0.5 ? '255,235,200' : '30,12,4'},${0.05 + rnd() * 0.1})`; g.fillRect(0, y0, 256, ph);
    g.lineWidth = 1.6; for (let k = 0; k < 8; k++) { const y = y0 + 4 + rnd() * (ph - 8); g.strokeStyle = `rgba(40,18,6,${0.1 + rnd() * 0.16})`; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(70, y + (rnd() - 0.5) * 6, 160, y + (rnd() - 0.5) * 6, 256, y + (rnd() - 0.5) * 3); g.stroke(); }
    g.fillStyle = 'rgba(42,27,61,.6)'; g.fillRect(0, y0, 256, 3); }
  g.restore(); return rep(T(c));
}
/** tree-stump end grain (anvil block top) */
export function paintRings() { const [c, g] = cv(256, 256); g.fillStyle = '#d6a868'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(110,60,20,.45)'; for (let r = 8; r < 128; r += 9) { g.lineWidth = 2 + (r % 3); g.beginPath(); g.ellipse(128 + Math.sin(r) * 3, 128, r, r * 0.96, 0, 0, 7); g.stroke(); }
  g.strokeStyle = 'rgba(42,27,61,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 128); g.lineTo(240, 100); g.moveTo(128, 128); g.lineTo(40, 200); g.stroke(); return T(c); }
/** London skyline painted backdrop (seen through windows / open door) */
export function paintSkyline() { const [c, g] = cv(1024, 512), rnd = R(66); vgrad(g, 1024, 512, [[0, '#6f9ee0'], [0.6, '#f6e2be'], [1, '#f0c890']]);
  g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(rnd() * 1024, 60 + rnd() * 160, 60 + rnd() * 60, 18 + rnd() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = '#9aa0c8'; g.beginPath(); g.moveTo(0, 512); for (let x = 0; x <= 1024; x += 24) g.lineTo(x, 380 - rnd() * 50); g.lineTo(1024, 512); g.fill();
  g.fillStyle = '#8a8fbc'; g.fillRect(420, 230, 70, 170); g.beginPath(); g.moveTo(410, 230); g.lineTo(455, 120); g.lineTo(500, 230); g.fill(); // old St Paul's tower-ish
  for (let i = 0; i < 6; i++) { const x = 80 + i * 160 + rnd() * 40; g.fillRect(x, 300, 14, 90); g.beginPath(); g.moveTo(x - 4, 300); g.lineTo(x + 7, 250); g.lineTo(x + 18, 300); g.fill(); }
  g.fillStyle = '#7f9ad0'; g.fillRect(0, 440, 1024, 72); return T(c); }
