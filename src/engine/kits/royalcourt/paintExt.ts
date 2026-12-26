// KIT royalcourt: Canvas2D painters for the Whitehall exterior (Banqueting House, Holbein Gate, courtyard, sky, Thames).
import * as THREE from 'three';
const R = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
const T = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rep = (t: THREE.Texture, x = 1, y = 1) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); t.needsUpdate = true; return t; };
const INK = 'rgba(42,27,61,';

/** cobbled courtyard: rounded setts with ink outlines, warm grey, 1 tex = 2 m */
export function paintCobbles() { const [c, g] = cv(512, 512), rnd = R(3); g.fillStyle = '#7a6a64'; g.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 16; r++) for (let i = 0; i < 12; i++) { const x = i * 44 + (r % 2) * 22 + (rnd() - 0.5) * 6, y = r * 32 + (rnd() - 0.5) * 4, col = new THREE.Color('#c9b49a').offsetHSL((rnd() - 0.5) * 0.04, (rnd() - 0.5) * 0.1, (rnd() - 0.5) * 0.12);
    g.beginPath(); g.ellipse(x + 20, y + 15, 19, 13, 0, 0, 7); g.fillStyle = '#' + col.getHexString(); g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK + '.55)'; g.stroke();
    g.beginPath(); g.ellipse(x + 15, y + 10, 8, 4, -0.3, 0, 7); g.fillStyle = 'rgba(255,245,225,.35)'; g.fill(); }
  return rep(T(c)); }
/** rusticated Portland base: deep-cut horizontal joints, 1 tex = 4 m wide x 3.2 m */
export function paintRustic() { const [c, g] = cv(512, 410), rnd = R(5); g.fillStyle = '#c9bea6'; g.fillRect(0, 0, 512, 410);
  for (let r = 0; r < 5; r++) for (let i = -1; i < 4; i++) { const x = i * 160 + (r % 2) * 80, y = r * 82, gr = g.createLinearGradient(0, y, 0, y + 82); gr.addColorStop(0, '#f2ead6'); gr.addColorStop(1, '#d9ccb0');
    g.fillStyle = gr; g.fillRect(x + 6, y + 8, 148, 66); g.fillStyle = 'rgba(255,255,250,.5)'; g.fillRect(x + 6, y + 8, 148, 4); g.strokeStyle = INK + '.6)'; g.lineWidth = 3; g.strokeRect(x + 6, y + 8, 148, 66); }
  for (let k = 0; k < 400; k++) { g.fillStyle = INK + (rnd() * 0.06) + ')'; g.fillRect(rnd() * 512, rnd() * 410, 3, 3); }
  return rep(T(c)); }
/** fine Portland ashlar (upper façade): pale cream with thin drawn joints and soft grime toward the top, 1 tex = 4 x 4 m */
export function paintAshlar(base = '#f1e8d4') { const [c, g] = cv(512, 512), rnd = R(9); g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = INK + '.28)'; g.lineWidth = 2; for (let r = 0; r <= 12; r++) { g.beginPath(); g.moveTo(0, r * 42.7); g.lineTo(512, r * 42.7); g.stroke(); for (let i = 0; i < 5; i++) { const x = i * 128 + (r % 2) * 64; g.beginPath(); g.moveTo(x, r * 42.7); g.lineTo(x, r * 42.7 + 42.7); g.stroke(); } }
  for (let k = 0; k < 60; k++) { const x = rnd() * 512, y = rnd() * 512, gr = g.createRadialGradient(x, y, 0, x, y, 20 + rnd() * 30); gr.addColorStop(0, 'rgba(160,140,110,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 60, y - 60, 120, 120); }
  return rep(T(c)); }
/** Tudor red brick with dark-header diaper (diamond) pattern, 1 tex = 2 m */
export function paintTudorBrick() { const [c, g] = cv(256, 256), rnd = R(11); g.fillStyle = '#d8c4a0'; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) for (let i = -1; i < 9; i++) { const x = i * 32 + (r % 2) * 16, y = r * 16, d = Math.abs(((i * 2 + (r % 2)) % 16) - 8) + Math.abs((r % 16) - 8) === 8;
    const col = new THREE.Color(d ? '#4a2a3a' : '#b4503a').offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * 0.08); g.fillStyle = '#' + col.getHexString(); g.fillRect(x + 1.5, y + 1.5, 29, 13);
    g.fillStyle = 'rgba(255,220,190,.15)'; g.fillRect(x + 1.5, y + 1.5, 29, 2.5); }
  return rep(T(c)); }
/** Holbein Gate chequer: knapped flint + stone squares */
export function paintChequer() { const [c, g] = cv(256, 256), rnd = R(13); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const dark = (i + j) % 2 === 1; g.fillStyle = dark ? '#3a3548' : '#e9dfc8'; g.fillRect(i * 32, j * 32, 32, 32);
    if (dark) for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(140,140,180,${rnd() * 0.3})`; g.beginPath(); g.arc(i * 32 + rnd() * 32, j * 32 + rnd() * 32, 2 + rnd() * 4, 0, 7); g.fill(); } }
  g.strokeStyle = INK + '.45)'; g.lineWidth = 1.5; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 256); g.moveTo(0, i * 32); g.lineTo(256, i * 32); g.stroke(); } return rep(T(c)); }
/** slate roof tiles */
export function paintSlate(base = '#5a5a7a') { const [c, g] = cv(256, 256), rnd = R(17); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) for (let i = -1; i < 9; i++) { const x = i * 32 + (r % 2) * 16, y = r * 21.3; g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '20,10,40'},${rnd() * 0.1})`; g.fillRect(x, y, 30, 20); g.strokeStyle = INK + '.45)'; g.lineWidth = 2; g.strokeRect(x, y, 32, 21.3); }
  return rep(T(c)); }
/** the Royal Standard (Stuart): quartered England / Scotland / Ireland / England */
export function paintStandard() { const [c, g] = cv(256, 160); const q: [number, number, string][] = [[0, 0, '#c8202e'], [128, 0, '#e8b83a'], [0, 80, '#2a4aa8'], [128, 80, '#c8202e']]; q.forEach(([x, y, col]) => { g.fillStyle = col; g.fillRect(x, y, 128, 80); });
  g.fillStyle = '#f2c43a'; for (const [x, y] of [[0, 0], [128, 80]]) for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(x + 64, y + 18 + k * 22, 30, 8, 0, 0, 7); g.fill(); }
  g.fillStyle = '#c8202e'; g.beginPath(); g.ellipse(192, 40, 22, 28, 0, 0, 7); g.fill(); g.strokeStyle = '#c8202e'; g.lineWidth = 4; g.strokeRect(160, 8, 64, 64);
  g.strokeStyle = '#f2c43a'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, 150); g.quadraticCurveTo(40, 92, 70, 92); g.quadraticCurveTo(90, 120, 88, 150); g.stroke(); for (let i = 0; i < 4; i++) { g.lineWidth = 2; g.beginPath(); g.moveTo(50 + i * 9, 100); g.lineTo(50 + i * 9, 148); g.stroke(); }
  g.strokeStyle = INK + '.8)'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 156); return T(c); }
/** big sky backdrop: 'golden' afternoon or 'dusk', sun glow, lit clouds, distant Westminster / South Bank silhouette at the bottom */
export function paintSky(time: 'golden' | 'dusk') {
  const [c, g] = cv(2048, 1024), rnd = R(time === 'golden' ? 7 : 8), dusk = time === 'dusk';
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  (dusk ? [[0, '#2c2f86'], [0.35, '#6a4aa0'], [0.62, '#e8708a'], [0.8, '#ffb070'], [1, '#ffd49a']] : [[0, '#4f7fd8'], [0.4, '#8fb4ea'], [0.66, '#ffe0b0'], [0.82, '#ffc27a'], [1, '#ffd7a0']]).forEach(([o, col]) => gr.addColorStop(o as number, col as string));
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024);
  const sx = 1500, sy = dusk ? 820 : 700, sg = g.createRadialGradient(sx, sy, 0, sx, sy, 520); sg.addColorStop(0, dusk ? 'rgba(255,220,170,.95)' : 'rgba(255,250,220,1)'); sg.addColorStop(0.12, 'rgba(255,220,150,.75)'); sg.addColorStop(1, 'rgba(255,200,140,0)'); g.fillStyle = sg; g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = dusk ? '#fff0d0' : '#fffef0'; g.beginPath(); g.arc(sx, sy, dusk ? 46 : 52, 0, 7); g.fill();
  g.globalAlpha = 0.12; g.fillStyle = '#fff6d8'; for (let k = 0; k < 14; k++) { const a = -Math.PI + (k / 13) * Math.PI; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - 0.04) * 1600, sy + Math.sin(a - 0.04) * 1600); g.lineTo(sx + Math.cos(a + 0.04) * 1600, sy + Math.sin(a + 0.04) * 1600); g.fill(); } g.globalAlpha = 1;
  for (let k = 0; k < 14; k++) { const x = rnd() * 2048, y = 120 + rnd() * 480, w = 140 + rnd() * 240;
    for (let b = 0; b < 6; b++) { const bx = x + (b - 2.5) * w * 0.28, by = y - Math.sin((b / 5) * Math.PI) * w * 0.18 + 6, r = w * (0.16 + 0.1 * Math.sin((b / 5) * Math.PI)) + 4; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fillStyle = dusk ? 'rgba(60,40,110,.8)' : 'rgba(150,130,170,.6)'; g.fill(); }
    for (let b = 0; b < 6; b++) { const bx = x + (b - 2.5) * w * 0.28, by = y - Math.sin((b / 5) * Math.PI) * w * 0.18, r = w * (0.16 + 0.1 * Math.sin((b / 5) * Math.PI));
      g.beginPath(); g.arc(bx, by, r, 0, 7); g.fillStyle = dusk ? '#c87aa8' : '#fff4e6'; g.fill(); }
    g.fillStyle = dusk ? 'rgba(120,80,160,.5)' : 'rgba(210,180,200,.45)'; g.beginPath(); g.ellipse(x, y + w * 0.02, w * 0.72, w * 0.07, 0, 0, Math.PI); g.fill();
    g.fillStyle = dusk ? 'rgba(255,190,140,.55)' : 'rgba(255,220,160,.55)'; g.beginPath(); g.ellipse(x + w * 0.1, y - w * 0.2, w * 0.4, w * 0.06, 0, 0, 7); g.fill(); }
  // distant city: Westminster Abbey towers, Westminster Hall roof, spires, the South Bank
  const far = dusk ? '#6a5a9a' : '#a8a0c8'; g.fillStyle = far; g.beginPath(); g.moveTo(0, 1024); for (let x = 0; x <= 2048; x += 32) g.lineTo(x, 920 - rnd() * 40); g.lineTo(2048, 1024); g.fill();
  for (const [x, w, h] of [[300, 50, 220], [380, 50, 220], [700, 260, 120], [1100, 30, 240], [1700, 24, 200]] as [number, number, number][]) { g.fillRect(x, 920 - h, w, h); g.beginPath(); g.moveTo(x - 4, 920 - h); g.lineTo(x + w / 2, 920 - h - (w < 60 ? 60 : 50)); g.lineTo(x + w + 4, 920 - h); g.fill(); }
  return T(c);
}
/** Thames water: blue-green with drawn light ripples, 1 tex = 6 m */
export function paintRiver(dusk = false) { const [c, g] = cv(256, 256), rnd = R(21); g.fillStyle = dusk ? '#5a5aa0' : '#5f9ab8'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = dusk ? 'rgba(255,190,150,.5)' : 'rgba(255,245,220,.55)'; g.lineWidth = 2.5; for (let k = 0; k < 40; k++) { const x = rnd() * 256, y = rnd() * 256, w = 12 + rnd() * 26; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); }
  return rep(T(c)); }
