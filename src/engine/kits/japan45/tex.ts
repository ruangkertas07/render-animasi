// JAPAN45 procedural textures (Canvas2D, lazily built in the browser, cached). Rick family-A style: flat fills, plum ink
// line detail (tile channels, board seams, lattice), soft large-scale grime. Text: Japanese + English, drawn with system fonts.
import * as THREE from 'three';
import {RNG} from '../stormtown/ink';

const INK = 'rgba(36,23,38,';
const cache = new Map<string, THREE.CanvasTexture>();
export const JP = '"Hiragino Mincho ProN", "Hiragino Mincho Pro", "Yu Mincho", "Noto Serif JP", serif';
export const JPS = '"Hiragino Sans", "Hiragino Kaku Gothic ProN", "Yu Gothic", "Noto Sans JP", sans-serif';
export const EN = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
export const SERIF = 'Georgia, "Times New Roman", serif';
export const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const; };
export const fin = (c: HTMLCanvasElement, rep = true) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
export const memo = (key: string, f: () => THREE.CanvasTexture) => { let t = cache.get(key); if (!t) { t = f(); cache.set(key, t); } return t; };
type G2 = CanvasRenderingContext2D;
const blot = (g: G2, r: () => number, w: number, h: number, n: number, col: string, a: number, sz: number) => {
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, s = sz * (0.4 + r()); const gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, `rgba(${col},${a * r()})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
};
const speck = (g: G2, r: () => number, w: number, h: number, n: number, col: string, a: number, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${col},${a * r()})`; g.fillRect(r() * w, r() * h, s, s); } };

/** kawara roof tiles (light base, tinted by vertex colour). 1 repeat = 2 m: 8 channels across, 6 rows down */
export const kawara = () => memo('kawara', () => {
  const [c, g] = cv(256, 256), r = RNG(3); g.fillStyle = '#c8ccd4'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) {
    const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(0.8, 'rgba(30,20,50,.25)'); gr.addColorStop(1, 'rgba(30,20,50,.45)');
    g.fillStyle = gr; g.fillRect(x, 0, 32, 256);
    g.fillStyle = INK + '.55)'; g.fillRect(x + 30, 0, 2, 256);
  }
  for (let y = 0; y < 256; y += 42) { g.fillStyle = INK + '.5)'; g.fillRect(0, y + 39, 256, 3); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(0, y + 36, 256, 3);
    for (let x = 0; x < 256; x += 32) { g.beginPath(); g.arc(x + 16, y + 40, 10, 0, Math.PI); g.fillStyle = INK + '.25)'; g.fill(); } }
  blot(g, r, 256, 256, 10, '20,20,40', 0.12, 60); speck(g, r, 256, 256, 500, '20,20,30', 0.15, 2);
  return fin(c);
});
/** dark vertical board siding (light base for vertex tint). 1 repeat = 2 m */
export const boards = (seed = 4) => memo('boards' + seed, () => {
  const [c, g] = cv(256, 256), r = RNG(seed); g.fillStyle = '#d8c8b4'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 21) { g.fillStyle = `rgba(60,36,24,${0.08 + r() * 0.12})`; g.fillRect(x, 0, 21, 256); g.fillStyle = INK + '.6)'; g.fillRect(x + 19, 0, 2, 256);
    g.strokeStyle = 'rgba(60,36,24,.18)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); const xx = x + 3 + r() * 14; g.moveTo(xx, 0); g.bezierCurveTo(xx + 3, 80, xx - 3, 170, xx + 2, 256); g.stroke(); } }
  blot(g, r, 256, 256, 8, '40,20,20', 0.15, 80); return fin(c);
});
/** horizontal clapboard (shitami-bari) */
export const clap = () => memo('clap', () => {
  const [c, g] = cv(256, 256), r = RNG(8); g.fillStyle = '#d8c8b4'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) { g.fillStyle = `rgba(60,36,24,${0.06 + r() * 0.1})`; g.fillRect(0, y, 256, 16); g.fillStyle = INK + '.5)'; g.fillRect(0, y + 14, 256, 2); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, y, 256, 2); }
  for (let x = 0; x < 256; x += 64) { g.fillStyle = INK + '.55)'; g.fillRect(x, 0, 3, 256); }
  blot(g, r, 256, 256, 8, '40,20,20', 0.15, 80); return fin(c);
});
/** plaster (shikkui) with grime toward the bottom */
export const plaster = () => memo('plaster', () => {
  const [c, g] = cv(256, 256), r = RNG(11); g.fillStyle = '#f2ece2'; g.fillRect(0, 0, 256, 256);
  blot(g, r, 256, 256, 18, '120,90,80', 0.07, 70); speck(g, r, 256, 256, 900, '80,60,60', 0.12, 2);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,60,50,.12)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  return fin(c);
});
/** packed earth street with cart ruts + pebbles */
export const earth = () => memo('earth', () => {
  const [c, g] = cv(512, 512), r = RNG(21); g.fillStyle = '#e2d2b8'; g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 40, '120,80,50', 0.12, 90); blot(g, r, 512, 512, 20, '255,245,225', 0.2, 80);
  for (let i = 0; i < 260; i++) { const x = r() * 512, y = r() * 512, s = 1.5 + r() * 3.5; g.beginPath(); g.ellipse(x, y, s, s * 0.7, r() * 3, 0, 7); g.fillStyle = `rgba(${90 + r() * 60},${70 + r() * 40},${60 + r() * 30},.55)`; g.fill(); g.strokeStyle = INK + '.35)'; g.lineWidth = 1; g.stroke(); }
  return fin(c);
});
/** lattice front (koshi): thin vertical slats over a dark interior. plane texture, 1 x 1 */
export const lattice = () => memo('lattice', () => {
  const [c, g] = cv(256, 256); g.fillStyle = '#2a1e1e'; g.fillRect(0, 0, 256, 256);
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,190,120,.10)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let x = 4; x < 256; x += 14) { g.fillStyle = '#8a6040'; g.fillRect(x, 0, 7, 256); g.fillStyle = 'rgba(255,230,190,.35)'; g.fillRect(x, 0, 2, 256); g.fillStyle = INK + '.7)'; g.fillRect(x + 6, 0, 2, 256); }
  g.fillStyle = '#6a4630'; g.fillRect(0, 0, 256, 12); g.fillRect(0, 244, 256, 12); g.fillRect(0, 120, 256, 8);
  return fin(c, false);
});
/** shoji paper screen with wood grid (1 panel) */
export const shoji = (lit = false) => memo('shoji' + lit, () => {
  const [c, g] = cv(256, 512); g.fillStyle = lit ? '#fff2d8' : '#f4eee0'; g.fillRect(0, 0, 256, 512);
  const r = RNG(5); blot(g, r, 256, 512, 8, '200,170,120', 0.12, 80);
  g.fillStyle = '#a87a4a'; for (let x = 0; x <= 256; x += 64) g.fillRect(x - 4, 0, 8, 512); for (let y = 0; y <= 512; y += 72) g.fillRect(0, y - 3, 256, 6);
  g.fillStyle = '#6a4428'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 498, 256, 14); g.fillRect(0, 0, 14, 512); g.fillRect(242, 0, 14, 512);
  return fin(c, false);
});
/** tatami: woven straw + black cloth border on the long sides. one mat = 1 x 2 (u along the short side) */
export const tatami = () => memo('tatami', () => {
  const [c, g] = cv(256, 512), r = RNG(9); g.fillStyle = '#c8c070'; g.fillRect(0, 0, 256, 512);
  for (let y = 0; y < 512; y += 4) { g.fillStyle = `rgba(${110 + r() * 40},${110 + r() * 30},40,${0.15 + r() * 0.1})`; g.fillRect(0, y, 256, 2); }
  blot(g, r, 256, 512, 10, '140,130,60', 0.15, 90);
  g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 18, 512); g.fillRect(238, 0, 18, 512); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(4, 0, 2, 512); g.fillRect(242, 0, 2, 512);
  g.fillStyle = INK + '.5)'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 509, 256, 3);
  return fin(c, false);
});
/** wooden floor planks (office) */
export const floorboards = () => memo('floorb', () => {
  const [c, g] = cv(256, 256), r = RNG(13); g.fillStyle = '#d8b088'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = `rgba(110,60,30,${0.05 + r() * 0.15})`; g.fillRect(0, y, 256, 32); g.fillStyle = INK + '.45)'; g.fillRect(0, y + 30, 256, 2);
    const off = r() * 256; g.fillRect(off, y, 2, 32); }
  return fin(c);
});
/** shop sign / signboard with kanji. vertical = hanging tategaki board */
export function signTex(text: string, o: {bg?: string; fg?: string; vertical?: boolean; sub?: string; font?: string} = {}) {
  const {bg = '#2a1e18', fg = '#f4e4c0', vertical = false, sub, font = JP} = o;
  return memo(`sign:${text}:${bg}:${fg}:${vertical}:${sub}`, () => {
    const W = vertical ? 160 : 512, H = vertical ? 512 : 160, [c, g] = cv(W, H);
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(255,240,210,.35)'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (vertical) { const n = [...text].length, s = Math.min(120, 440 / n); g.font = `bold ${s}px ${font}`; [...text].forEach((ch, i) => g.fillText(ch, W / 2, 40 + s / 2 + i * s * 1.02)); }
    else { g.font = `bold ${sub ? 86 : 104}px ${font}`; g.fillText(text, W / 2, sub ? 64 : H / 2 + 4); if (sub) { g.font = `bold 40px ${EN}`; g.fillText(sub, W / 2, 128); } }
    g.strokeStyle = INK + '.8)'; g.lineWidth = 8; g.strokeRect(0, 0, W, H);
    return fin(c, false);
  });
}
/** noren curtain: indigo cloth, white crest circle + a kanji, slits */
export function norenTex(ch: string, col = '#2c3e78') {
  return memo('noren' + ch + col, () => {
    const [c, g] = cv(256, 160); g.fillStyle = col; g.fillRect(0, 0, 256, 160);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < 160; y += 6) g.fillRect(0, y, 256, 2);
    g.fillStyle = '#f4efe4'; g.beginPath(); g.arc(128, 74, 44, 0, 7); g.fill(); g.fillStyle = col; g.font = `bold 60px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 128, 78);
    g.fillStyle = '#120e18'; for (const x of [85, 171]) g.fillRect(x - 2, 40, 4, 120);
    g.fillStyle = '#5a3a20'; g.fillRect(0, 0, 256, 10);
    return fin(c, false);
  });
}
/** clock face with hands at h:m */
export function clockTex(h: number, m: number, frame = '#2a1e18') {
  return memo(`clock${h}:${m}:${frame}`, () => {
    const [c, g] = cv(512, 512), C = 256; g.fillStyle = frame; g.beginPath(); g.arc(C, C, 250, 0, 7); g.fill();
    g.fillStyle = '#fbf6ea'; g.beginPath(); g.arc(C, C, 214, 0, 7); g.fill();
    g.strokeStyle = '#2a2030'; g.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; g.lineWidth = big ? 10 : 4; g.beginPath(); g.moveTo(C + Math.sin(a) * (big ? 170 : 188), C - Math.cos(a) * (big ? 170 : 188)); g.lineTo(C + Math.sin(a) * 200, C - Math.cos(a) * 200); g.stroke(); }
    g.fillStyle = '#2a2030'; g.font = `bold 46px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillText(String(i), C + Math.sin(a) * 138, C - Math.cos(a) * 138 + 2); }
    const ha = ((h % 12) + m / 60) / 12 * Math.PI * 2, ma = m / 60 * Math.PI * 2;
    g.lineWidth = 18; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.sin(ha) * 105, C - Math.cos(ha) * 105); g.stroke();
    g.lineWidth = 11; g.beginPath(); g.moveTo(C, C); g.lineTo(C + Math.sin(ma) * 168, C - Math.cos(ma) * 168); g.stroke();
    g.fillStyle = '#c8302c'; g.beginPath(); g.arc(C, C, 14, 0, 7); g.fill();
    const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(C, C, 214, 0, 7); g.fill();
    return fin(c, false);
  });
}
const WD = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'], WJ = ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'];
/** tear-off wall calendar page: AUGUST 1945, day d (weekday computed: 1 Aug 1945 = Wednesday) */
export function calendarTex(d: number) {
  return memo('cal' + d, () => {
    const [c, g] = cv(512, 640); g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 512, 640);
    g.fillStyle = '#c8302c'; g.fillRect(0, 0, 512, 150);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 74px ${EN}`; g.fillText('AUGUST', 256, 62); g.font = `bold 44px ${EN}`; g.fillText('1945  八月', 256, 120);
    g.fillStyle = '#1e1a24'; g.font = `900 330px ${EN}`; g.fillText(String(d), 256, 360);
    const wd = (3 + d - 1) % 7; g.fillStyle = wd === 0 ? '#c8302c' : '#1e1a24'; g.font = `bold 46px ${EN}`; g.fillText(WD[wd], 256, 560); g.font = `bold 36px ${JPS}`; g.fillText(WJ[wd], 256, 608);
    g.strokeStyle = INK + '.7)'; g.lineWidth = 6; g.strokeRect(3, 3, 506, 634);
    for (let x = 40; x < 512; x += 36) { g.fillStyle = '#5a5060'; g.beginPath(); g.arc(x, 12, 6, 0, 7); g.fill(); }
    return fin(c, false);
  });
}
/** ship drawing (blueprint-ish: cream paper, blue lines of a cargo ship side elevation + body plan) */
export const shipPlan = () => memo('shipplan', () => {
  const [c, g] = cv(1024, 640); g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 1024, 640);
  g.strokeStyle = 'rgba(60,90,160,.18)'; g.lineWidth = 1; for (let x = 0; x < 1024; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 640); g.stroke(); } for (let y = 0; y < 640; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  g.strokeStyle = '#2a4a9a'; g.lineWidth = 5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(90, 250); g.lineTo(930, 250); g.lineTo(960, 200); g.moveTo(90, 250); g.quadraticCurveTo(80, 330, 140, 360); g.lineTo(880, 360); g.quadraticCurveTo(940, 330, 960, 200); g.stroke();
  g.lineWidth = 3; g.strokeRect(520, 170, 140, 80); g.strokeRect(560, 120, 60, 50); g.beginPath(); g.moveTo(590, 120); g.lineTo(590, 70); g.stroke();
  for (const x of [250, 380, 750, 850]) { g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 120); g.lineTo(x + 60, 200); g.stroke(); }
  g.setLineDash([10, 8]); g.beginPath(); g.moveTo(90, 320); g.lineTo(960, 320); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(120 + i * 95, 250); g.lineTo(120 + i * 95, 360); g.lineWidth = 1.5; g.stroke(); }
  g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(180, 450); g.quadraticCurveTo(180 + k * 14, 560, 300, 580 - k * 8); g.stroke(); }
  g.fillStyle = '#2a4a9a'; g.font = `bold 30px ${JPS}`; g.fillText('貨物船 一般配置図', 600, 470); g.font = `bold 24px ${EN}`; g.fillText('CARGO SHIP — GENERAL ARRANGEMENT', 560, 520); g.fillText('NAGASAKI  1945', 560, 560);
  g.strokeStyle = '#2a4a9a'; g.lineWidth = 3; g.strokeRect(540, 430, 440, 160);
  return fin(c, false);
});
/** desk name plate */
export const namePlate = () => memo('nameplate', () => {
  const [c, g] = cv(512, 128); g.fillStyle = '#3a2418'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#e8c878'; g.fillRect(8, 8, 496, 112); g.fillStyle = '#2a1a10';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 48px ${JP}`; g.fillText('山口 彊', 120, 64); g.font = `900 40px ${EN}`; g.fillText('T. YAMAGUCHI', 340, 66);
  return fin(c, false);
});
/** station name board: 広島 / HIROSHIMA */
export function stationSign(jp: string, en: string, kana: string) {
  return memo('st' + en, () => {
    const [c, g] = cv(1024, 300); g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 1024, 300); g.strokeStyle = '#1e1a24'; g.lineWidth = 14; g.strokeRect(7, 7, 1010, 286);
    g.fillStyle = '#1e1a24'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold 120px ${JP}`; g.fillText(jp, 512, 105);
    g.font = `bold 42px ${JPS}`; g.fillText(kana, 512, 196); g.fillStyle = '#c8302c'; g.font = `900 52px ${EN}`; g.fillText(en, 512, 254);
    return fin(c, false);
  });
}
/** the recognition certificate (2009) */
export const certificate = () => memo('cert', () => {
  const [c, g] = cv(800, 1000); g.fillStyle = '#f6efd8'; g.fillRect(0, 0, 800, 1000);
  g.strokeStyle = '#b08a3a'; g.lineWidth = 14; g.strokeRect(24, 24, 752, 952); g.lineWidth = 3; g.strokeRect(46, 46, 708, 908);
  g.fillStyle = '#2a1e18'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `bold 60px ${JP}`; g.fillText('二重被爆者 認定証', 400, 130);
  g.font = `900 46px ${EN}`; g.fillText('OFFICIALLY', 400, 250); g.fillText('RECOGNIZED', 400, 310);
  g.font = `bold 34px ${EN}`; g.fillText('SURVIVOR OF', 400, 395); g.fillStyle = '#c8302c'; g.font = `900 64px ${EN}`; g.fillText('BOTH', 400, 470); g.fillStyle = '#2a1e18'; g.font = `bold 34px ${EN}`; g.fillText('ATOMIC BOMBINGS', 400, 540);
  g.font = `bold 32px ${EN}`; g.fillText('HIROSHIMA  6 AUG 1945', 400, 640); g.fillText('NAGASAKI  9 AUG 1945', 400, 690);
  g.font = `bold 36px ${EN}`; g.fillText('TSUTOMU YAMAGUCHI', 400, 790); g.font = `bold 30px ${EN}`; g.fillText('JAPAN · 2009', 400, 850);
  g.fillStyle = '#c8302c'; g.beginPath(); g.arc(640, 860, 48, 0, 7); g.fill(); g.fillStyle = '#f6efd8'; g.font = `bold 40px ${JP}`; g.fillText('印', 640, 862);
  return fin(c, false);
});
/** cake top with "93" */
export const cakeTop = () => memo('cake', () => {
  const [c, g] = cv(256, 256); g.fillStyle = '#fbf4ec'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.fillStyle = '#e04a5a'; g.beginPath(); g.arc(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108, 11, 0, 7); g.fill(); }
  g.fillStyle = '#c8302c'; g.font = `900 110px ${EN}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('93', 128, 134);
  return fin(c, false);
});
/** sea water (ultramarine, drawn wave strokes) */
export const seaTex = () => memo('sea', () => {
  const [c, g] = cv(512, 512), r = RNG(31); g.fillStyle = '#4a78c8'; g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 20, '30,50,140', 0.25, 120);
  g.strokeStyle = 'rgba(235,245,255,.75)'; g.lineWidth = 3; g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { const x = r() * 512, y = r() * 512, w = 14 + r() * 30; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 5, x + w, y); g.stroke(); }
  return fin(c);
});
/** grassy hill texture */
export const hillTex = () => memo('hill', () => {
  const [c, g] = cv(512, 512), r = RNG(41); g.fillStyle = '#c8d8a0'; g.fillRect(0, 0, 512, 512);
  blot(g, r, 512, 512, 18, '60,110,50', 0.22, 120); blot(g, r, 512, 512, 12, '255,250,200', 0.12, 140);
  /* v14: soft rolling tone (big feathered patches, no leopard spots) */
  for (let i = 0; i < 14; i++) { const x = r() * 512, y = r() * 512, R = 80 + r() * 120, gr = g.createRadialGradient(x, y, 0, x, y, R), dk = r() < 0.5;
    gr.addColorStop(0, dk ? 'rgba(70,110,55,0.22)' : 'rgba(235,240,190,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 512); }
  return fin(c);
});
/** soft radial sprite */
export const softTex = () => memo('soft', () => {
  const [c, g] = cv(128, 128), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return fin(c, false);
});
/** paper scraps / debris card */
export const paperTex = () => memo('paper', () => { const [c, g] = cv(64, 64); g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#5a5060'; for (let y = 10; y < 60; y += 9) g.fillRect(8, y, 40 + (y % 3) * 4, 3); return fin(c, false); });
/** static set cache: build once per page, every mount gets its own clone (shared geometry + materials) */
const GROUPS = new Map<string, THREE.Object3D>();
export const cached = (key: string, build: () => THREE.Object3D) => { let g = GROUPS.get(key); if (!g) { g = build(); GROUPS.set(key, g); } return g.clone(); };
/** modern Nagasaki seen from a hillside window: blue sky + soft clouds, green bowl of hills dotted with houses,
 *  white towers, the harbour and the white Megami bridge. 1024x640 painted backdrop. */
export const modernView = () => memo('modernView4', () => {
  // v4: Rick-style flat cartoon city - every shape filled flat + dark ink outline; houses with pitched roofs in rows up the hills
  const W = 1536, H = 960, [c, g] = cv(W, H), r = RNG(93), INK = '#2a2030';
  const ink = (lw = 2) => { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); };
  const sky = g.createLinearGradient(0, 0, 0, H * 0.55); sky.addColorStop(0, '#4f8ee6'); sky.addColorStop(1, '#bfe0fa'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = 80 + r() * (W - 160), y = 60 + r() * 170, s = 60 + r() * 70; g.beginPath();
    for (let k = 0; k < 5; k++) g.ellipse(x + (k - 2) * s * 0.5, y + Math.abs(k - 2) * 8, s * 0.42, s * 0.3, 0, 0, 7); g.fillStyle = '#ffffff'; g.fill(); }
  const ridge = (y0: number, amp: number, seed: number) => (x: number) => y0 - amp * (0.55 + 0.45 * Math.sin(x / 260 + seed) * Math.cos(x / 520 + seed * 2));
  const hills: [number, number, string, number][] = [[360, 110, '#86b07a', 1], [470, 90, '#6fa064', 2], [560, 60, '#5f9058', 3]];
  /* v11: no stamped rows - each hill (back = small + hazy, front = big) gets clustered houses of varied size / storeys / roofs,
     round tree clumps and gaps between, so it reads as a real hillside neighbourhood, not a tiled pattern */
  hills.forEach(([y0, amp, col, sd], hi) => {
    const f = ridge(y0, amp, sd), S = [0.75, 1.05, 1.45][hi]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, f(x)); g.lineTo(W, H); g.closePath(); g.fillStyle = col; g.fill(); ink(2.5);
    const items: [number, number, number][] = [];   // x, y(base), kind 0 house 1 tree
    for (let band = 0; band < 4; band++) for (let x = r() * 40; x < W; x += (16 + r() * 42) * S) { if (r() < 0.12) { x += 60 * S; continue; }
      const n = 1 + Math.floor(r() * 3); for (let k = 0; k < n; k++) items.push([x + k * 30 * S + r() * 10, f(x) + (12 + band * 30 + r() * 26) * S, r() < 0.28 ? 1 : 0]); }
    items.sort((a, b) => a[1] - b[1]);
    for (const [x, y, kind] of items) { if (y > y0 + 175) continue;
      if (kind === 1) { const R = (8 + r() * 8) * S; g.beginPath(); g.arc(x, y - R, R, 0, 7); g.arc(x + R * 0.9, y - R * 0.8, R * 0.8, 0, 7); g.fillStyle = ['#4e8a4a', '#5e9a52', '#3f7a44'][Math.floor(r() * 3)]; g.fill(); ink(1.3); continue; }
      const w = (20 + r() * 26) * S, st = r() < 0.25 ? 2 : 1, h = (11 + r() * 5) * S * st;
      g.beginPath(); g.rect(x, y - h, w, h); g.fillStyle = ['#f6f2ea', '#ece4d6', '#e2e6ee', '#f4e8d0', '#e8d8c0', '#dfe8e0'][Math.floor(r() * 6)]; g.fill(); ink(1.4);
      const flat = r() < 0.2; g.beginPath(); if (flat) g.rect(x - 2, y - h - 4 * S, w + 4, 4 * S); else { g.moveTo(x - 3, y - h); g.lineTo(x + w * (0.3 + r() * 0.4), y - h - (7 + r() * 6) * S); g.lineTo(x + w + 3, y - h); g.closePath(); }
      g.fillStyle = ['#4a6a9a', '#b8503a', '#5a5a66', '#3f7a8a', '#8a4a3a', '#6a7a8a'][Math.floor(r() * 6)]; g.fill(); ink(1.4);
      g.fillStyle = '#5a7ab0'; for (let s2 = 0; s2 < st; s2++) for (let wx = 0; wx < Math.max(1, Math.floor(w / (14 * S))); wx++) g.fillRect(x + 4 * S + wx * 13 * S, y - h + 3 * S + s2 * h / st, 6 * S, 5 * S); }
    if (hi === 0) { g.fillStyle = 'rgba(214,230,246,.24)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, f(x)); g.lineTo(W, H); g.closePath(); g.fill(); }   // aerial haze on the far hill
    if (hi === 1) { g.fillStyle = 'rgba(214,230,246,.08)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 12) g.lineTo(x, f(x)); g.lineTo(W, H); g.closePath(); g.fill(); }
  });
  // downtown towers by the water (outlined, window grids, rooftop details)
  for (let i = 0; i < 16; i++) { const x = 20 + i * 95 + r() * 40, w = 46 + r() * 40, h = 90 + r() * 170, y = 700 - h;
    g.beginPath(); g.rect(x, y, w, h); g.fillStyle = ['#f2f2ee', '#dde4ee', '#f4ead8', '#cfd8e4'][i % 4]; g.fill(); ink(2.2);
    g.fillStyle = 'rgba(70,110,170,.75)'; for (let yy = y + 10; yy < 690; yy += 16) for (let xx = x + 6; xx < x + w - 10; xx += 12) g.fillRect(xx, yy, 7, 9);
    g.fillStyle = 'rgba(30,30,60,.18)'; g.fillRect(x + w - 8, y, 8, h);
    g.beginPath(); g.rect(x + w * 0.3, y - 8, w * 0.3, 8); g.fillStyle = '#9aa2b0'; g.fill(); ink(1.5); }
  // quay + harbour water
  g.beginPath(); g.rect(0, 700, W, 18); g.fillStyle = '#c8c2b4'; g.fill(); ink(2);
  g.fillStyle = '#3f7cc6'; g.fillRect(0, 718, W, H - 718); g.strokeStyle = 'rgba(230,245,255,.7)'; g.lineWidth = 3;
  for (let i = 0; i < 50; i++) { const x = r() * W, y = 735 + r() * 210, w = 18 + r() * 34; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w / 2, y - 4, x + w, y); g.stroke(); }
  // white cable-stayed bridge (Megami) across the harbour
  g.beginPath(); g.rect(0, 770, W, 12); g.fillStyle = '#f8f8f8'; g.fill(); ink(2);
  for (const px of [480, 1060]) { g.beginPath(); g.rect(px - 9, 560, 18, 222); g.fillStyle = '#f8f8f8'; g.fill(); ink(2);
    g.strokeStyle = '#ffffff'; g.lineWidth = 2; for (let k = 1; k <= 9; k++) { g.beginPath(); g.moveTo(px, 575 + k * 4); g.lineTo(px - k * 30, 770); g.moveTo(px, 575 + k * 4); g.lineTo(px + k * 30, 770); g.stroke(); } }
  // two ships
  for (const [x, y, s] of [[1150, 860, 1], [250, 880, 0.8]] as [number, number, number][]) {
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 190 * s, y); g.lineTo(x + 175 * s, y + 26 * s); g.lineTo(x + 12 * s, y + 26 * s); g.closePath(); g.fillStyle = '#c84a3a'; g.fill(); ink(2);
    g.beginPath(); g.rect(x + 20 * s, y - 14 * s, 150 * s, 14 * s); g.fillStyle = '#eceef2'; g.fill(); ink(2);
    g.beginPath(); g.rect(x + 120 * s, y - 40 * s, 40 * s, 26 * s); g.fillStyle = '#f8f8fa'; g.fill(); ink(2); }
  return fin(c, false);
});

/** v13: a hanging-scroll painting - bold brush characters (Mincho, ink-bled) on warm paper, optional red sun, a red seal */
export function scrollTex(text: string, o: {sun?: boolean} = {}) {
  return memo(`scroll:${text}:${!!o.sun}`, () => {
    const W = 256, H = 640, [c, g] = cv(W, H);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f3ead2'); gr.addColorStop(1, '#e6d8b8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    let sd = 17; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);   /* seeded: identical in every render worker */
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,90,50,${0.03 + 0.04 * rnd()})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
    let y0 = 70; if (o.sun) { g.fillStyle = '#c8382c'; g.beginPath(); g.arc(W / 2, 120, 62, 0, Math.PI * 2); g.fill(); y0 = 230; }
    const ch = [...text], s = Math.min(190, (H - y0 - 110) / ch.length);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${s}px ${JP}`;
    ch.forEach((t, i) => { const y = y0 + s / 2 + i * s;
      g.shadowColor = 'rgba(20,14,12,0.55)'; g.shadowBlur = 6; g.fillStyle = '#1a1412'; g.fillText(t, W / 2, y);
      g.shadowBlur = 0; g.lineWidth = 5; g.strokeStyle = '#1a1412'; g.strokeText(t, W / 2, y); });
    g.fillStyle = '#b8302a'; g.fillRect(W / 2 + 34, H - 96, 40, 40); g.fillStyle = '#f3ead2'; g.font = `bold 26px ${JP}`; g.fillText('印', W / 2 + 54, H - 75);
    return fin(c, false);
  });
}
