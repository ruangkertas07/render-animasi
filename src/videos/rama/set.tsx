// RAMA set: detailed 3D zones per beat (three.js toon, canvas textures),
// same engine/look as penangkal petir + bulan v2. Each shot renders only its
// own zone (40 m apart along +x, camera south looking north): kos interior
// (floor mattress, calendar, desk, jemuran, fan), giant job-hunt phone,
// flying envelopes + auto-reply email, mother in a kampung bubble, glass
// office + warung, coin-counting table vs plate vs motorbike, starry porch,
// dawn street with shower + best shirt, closed doors + one lit door, sunrise.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP} from '../../engine/look/look';
import {LAYER_FX} from '../../engine/look/post';
const fxRef = (o: THREE.Object3D | null) => { if (o) o.layers.set(LAYER_FX); };
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {Z, ss, sm, cl, lerp, pagiX, tekadX, dewasaX, sunriseX} from './geo';
import type {V3} from '../../engine/core/clock';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'rama/voice.mp3', bed: null};
export const useSetData = () => null;
type Props = {d: any; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};

// ---------- materials (cached toon, engine ramp) ----------
const matCache = new Map<string, THREE.Material>();
export function M(col: string, o: {e?: string; ei?: number; flat?: boolean} = {}): THREE.Material {
  const k = col + (o.e ?? '') + (o.ei ?? '') + (o.flat ? 'f' : '');
  let m = matCache.get(k);
  if (!m) {
    m = o.flat
      ? new THREE.MeshBasicMaterial({color: col})
      : new THREE.MeshToonMaterial({color: col, gradientMap: LOOK_RAMP,
          emissive: new THREE.Color(o.e ?? '#000000'), emissiveIntensity: o.ei ?? 1});
    matCache.set(k, m);
  }
  return m;
}

// ---------- canvas textures ----------
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let seed = 23;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const floorTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#9a7248'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 4; y++) {
    g.fillStyle = ['#a67c50', '#8f683f', '#9f764a', '#936c42'][y];
    g.fillRect(0, y * 64, w, 62);
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = 'rgba(70,45,22,.35)'; g.lineWidth = 1.4;
      g.beginPath(); const yy = y * 64 + 6 + rnd() * 52;
      g.moveTo(0, yy); g.bezierCurveTo(80, yy + rnd() * 4 - 2, 170, yy + rnd() * 4 - 2, w, yy); g.stroke();
    }
    g.fillStyle = 'rgba(50,32,16,.8)'; g.fillRect(0, y * 64 + 62, w, 2);
    g.fillRect((y * 97) % w, y * 64, 2, 62);
  }
});
const tileTex = (base: string, line: string) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) { g.fillStyle = 'rgba(40,36,50,.08)'; g.fillRect(rnd() * w, rnd() * h, 3, 3); }
  g.strokeStyle = line; g.lineWidth = 4;
  for (let i = 0; i <= 2; i++) {
    g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke();
    g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke();
  }
});
const roofTex = (base: string, dark: string) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const tw = 32, th = 26;
  for (let y = 0; y < h / th + 1; y++) for (let x = -1; x < w / tw + 1; x++) {
    const ox = x * tw + (y % 2 ? tw / 2 : 0);
    g.fillStyle = (x + y) % 3 ? base : dark;
    g.beginPath(); g.arc(ox + tw / 2, y * th + th, tw / 2 - 1, Math.PI, 0); g.fill();
    g.strokeStyle = 'rgba(20,12,20,.45)'; g.lineWidth = 2; g.stroke();
  }
});
const wallTex = (base: string) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { g.fillStyle = 'rgba(30,24,40,.10)'; g.fillRect(rnd() * w, rnd() * h, 3, 2); }
  g.fillStyle = 'rgba(30,24,40,.14)';
  for (let y = 42; y < h; y += 42) g.fillRect(0, y, w, 2);
});
const asphaltTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3a3f52'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = ['#454b63', '#31364a', '#4e5570', '#2b3044'][i % 4];
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.fillStyle = '#e8ecf4'; g.fillRect(0, 7, w, 5); g.fillRect(0, h - 12, w, 5);
  g.fillStyle = '#e8c85a'; g.fillRect(18, h / 2 - 4, 118, 8);
});
const grassTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#3d7a44'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3200; i++) {
    g.fillStyle = ['#4a8c50', '#32683a', '#57a05e', '#2c5c34'][i % 4];
    g.fillRect(rnd() * w, rnd() * h, 2, 3 + rnd() * 4);
  }
});
const glowTex = () => canvasTex(128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.32, 'rgba(255,255,255,.5)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
let GLOW: THREE.CanvasTexture | null = null;
const glow = () => (GLOW ??= glowTex());

/** pill label sprite texture: big word + small sub-line (bulan) */
function labelTex(main: string, sub: string, accent = '#ffd94d'): THREE.CanvasTexture {
  return canvasTex(512, 168, (g, w, h) => {
    g.fillStyle = 'rgba(16,18,40,.88)';
    g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 42); g.fill();
    g.strokeStyle = accent; g.lineWidth = 6; g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    let fs = 64; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
    while (g.measureText(main).width > w - 56 && fs > 30) { fs -= 4; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
    g.shadowColor = 'rgba(255,255,255,.9)'; g.shadowBlur = 14;
    g.fillText(main, w / 2, sub ? 78 : 108); g.fillText(main, w / 2, sub ? 78 : 108);
    g.shadowBlur = 0;
    if (sub) {
      g.fillStyle = accent; let ss2 = 40; g.font = `700 ${ss2}px Arial, sans-serif`;
      while (g.measureText(sub).width > w - 56 && ss2 > 22) { ss2 -= 3; g.font = `700 ${ss2}px Arial, sans-serif`; }
      g.fillText(sub, w / 2, 132);
    }
  });
}
const signTex = (txt: string, bg: string, fg = '#fff') => canvasTex(512, 160, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 74; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  while (g.measureText(txt).width > w - 48 && fs > 30) { fs -= 4; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.fillText(txt, w / 2, h / 2 + 3);
});
/** speech bubble with tail, dark text on white */
const bubbleTex = (lines: string[]) => canvasTex(512, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,252,244,.97)';
  g.strokeStyle = '#2a2438'; g.lineWidth = 7;
  g.beginPath(); g.roundRect(14, 12, w - 28, h - 92, 44); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * 0.38, h - 86); g.lineTo(w * 0.3, h - 14); g.lineTo(w * 0.56, h - 82);
  g.closePath(); g.fill();
  g.strokeStyle = '#2a2438'; g.beginPath();
  g.moveTo(w * 0.38, h - 84); g.lineTo(w * 0.3, h - 14); g.lineTo(w * 0.56, h - 82); g.stroke();
  g.fillStyle = '#241f33'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = lines.length > 2 ? 52 : 60;
  g.font = `800 ${fs}px Arial, sans-serif`;
  while (Math.max(...lines.map((ln) => g.measureText(ln).width)) > w - 90 && fs > 30) {
    fs -= 4; g.font = `800 ${fs}px Arial, sans-serif`;
  }
  lines.forEach((ln, i) => g.fillText(ln, w / 2, 12 + (h - 92) / 2 + (i - (lines.length - 1) / 2) * (fs + 14)));
});
/** wall calendar: 12 months, first 8 crossed out in red */
const calendarTex = () => canvasTex(512, 640, (g, w, h) => {
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c23a30'; g.fillRect(0, 0, w, 104);
  g.fillStyle = '#fff'; g.textAlign = 'center';
  g.font = '900 56px "Arial Black", Arial, sans-serif';
  g.fillText('KALENDER', w / 2, 68);
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  months.forEach((mn, i) => {
    const x = 28 + (i % 3) * 158, y = 132 + Math.floor(i / 3) * 122;
    g.fillStyle = i < 8 ? '#f2d8d0' : '#eef3e4';
    g.beginPath(); g.roundRect(x, y, 140, 104, 12); g.fill();
    g.strokeStyle = '#8a7a5c'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#4a3f2c'; g.font = '900 44px Arial, sans-serif';
    g.fillText(mn, x + 70, y + 64);
    if (i < 8) {
      g.strokeStyle = '#d42a20'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x + 16, y + 14); g.lineTo(x + 124, y + 90);
      g.moveTo(x + 124, y + 14); g.lineTo(x + 16, y + 90);
      g.stroke();
    }
  });
  g.fillStyle = '#c23a30'; g.font = '900 40px Arial, sans-serif';
  g.fillText('8 bulan nganggur…', w / 2, h - 26);
});
const posterTex = (big: string, small: string, bg: string, fg: string) => canvasTex(384, 512, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(16, 16, w - 32, h - 32);
  g.fillStyle = fg; g.textAlign = 'center';
  // sun + road doodle
  g.beginPath(); g.arc(w / 2, 150, 58, 0, 7); g.fill();
  g.globalAlpha = 0.55; g.beginPath(); g.arc(w / 2, 150, 82, 0, 7); g.fill(); g.globalAlpha = 1;
  let fs = 64; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  while (g.measureText(big).width > w - 56 && fs > 28) { fs -= 4; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.fillText(big, w / 2, 330);
  g.font = '700 36px Arial, sans-serif';
  g.fillText(small, w / 2, 392);
  g.font = '700 30px Arial, sans-serif'; g.globalAlpha = 0.8;
  g.fillText('— ruang kertas —', w / 2, 456); g.globalAlpha = 1;
});
const clockTex = () => canvasTex(256, 256, (g) => {
  g.fillStyle = '#fdf6e3'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill();
  g.strokeStyle = '#3a3244'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#3a3244'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 40px Arial, sans-serif';
  g.fillText('12', 128, 42); g.fillText('6', 128, 216); g.fillText('3', 214, 128); g.fillText('9', 42, 128);
  g.strokeStyle = '#3a3244'; g.lineCap = 'round';
  g.lineWidth = 13; g.beginPath(); g.moveTo(128, 128); g.lineTo(92, 84); g.stroke();   // ~7 pagi
  g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 52); g.stroke();
  g.strokeStyle = '#d42a20'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(128, 128); g.lineTo(178, 168); g.stroke();
});
/** giant phone screen: job list / requirement cards */
const phoneTex = (mode: 'list' | 'syarat' | 'umur') => canvasTex(512, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#eef4ff'); gr.addColorStop(1, '#d8e6fb');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1f4ea6'; g.fillRect(0, 0, w, 118);
  g.fillStyle = '#fff'; g.textAlign = 'left';
  g.font = '900 52px Arial, sans-serif'; g.fillText('LOWONGAN', 34, 76);
  g.font = '700 34px Arial, sans-serif'; g.fillStyle = '#bcd4ff';
  g.fillText('07:12', w - 128, 74);
  const jobs: [string, string, string][] = [
    ['Staff Admin', 'PT Maju Bersama', '#2f7f8c'],
    ['Desainer Grafis', 'Studio Kreatif', '#c2571b'],
    ['Customer Service', 'Bank Nusantara', '#1f4ea6'],
    ['Marketing Online', 'Toko Berkah', '#3d7a44'],
    ['Guru Les Privat', 'Bimbel Cerdas', '#7a3a8c'],
  ];
  jobs.forEach(([title, comp, col], i) => {
    const y = 152 + i * 168;
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(26, y, w - 52, 142, 22); g.fill();
    g.fillStyle = col; g.beginPath(); g.roundRect(48, y + 26, 90, 90, 18); g.fill();
    g.fillStyle = '#fff'; g.font = '900 54px Arial, sans-serif'; g.textAlign = 'center';
    g.fillText(title[0], 93, y + 92);
    g.textAlign = 'left'; g.fillStyle = '#1c2438';
    g.font = '800 40px Arial, sans-serif'; g.fillText(title, 162, y + 62);
    g.fillStyle = '#6a748c'; g.font = '600 34px Arial, sans-serif';
    g.fillText(comp, 162, y + 112);
  });
  if (mode !== 'list') {
    g.fillStyle = 'rgba(16,20,44,.45)'; g.fillRect(0, 0, w, h);
    const big = mode === 'syarat' ? 'PENGALAMAN' : 'UMUR MAKS';
    const num = mode === 'syarat' ? '2 TAHUN' : '24 TAHUN';
    const sub = mode === 'syarat' ? 'baru lulus, bro…' : 'Rama sudah 25…';
    g.fillStyle = '#fff8ec';
    g.beginPath(); g.roundRect(36, 330, w - 72, 380, 34); g.fill();
    g.strokeStyle = '#d42a20'; g.lineWidth = 10; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#4a3f2c';
    g.font = '800 44px Arial, sans-serif'; g.fillText('SYARAT:', w / 2, 412);
    g.fillStyle = '#1c2438';
    let bfs = 66; g.font = `900 ${bfs}px "Arial Black", Arial, sans-serif`;
    while (g.measureText(big).width > w - 150 && bfs > 34) { bfs -= 4; g.font = `900 ${bfs}px "Arial Black", Arial, sans-serif`; }
    g.fillText(big, w / 2, 492);
    g.fillStyle = '#d42a20';
    let nfs = 88; g.font = `900 ${nfs}px "Arial Black", Arial, sans-serif`;
    while (g.measureText(num).width > w - 150 && nfs > 40) { nfs -= 4; g.font = `900 ${nfs}px "Arial Black", Arial, sans-serif`; }
    g.fillText(num, w / 2, 592);
    g.fillStyle = '#6a5a44'; g.font = 'italic 700 38px Arial, sans-serif';
    g.fillText(sub, w / 2, 660);
    // big red cross over the card
    g.strokeStyle = 'rgba(212,42,32,.92)'; g.lineWidth = 26; g.lineCap = 'round';
    g.beginPath();
    g.moveTo(70, 366); g.lineTo(w - 70, 674);
    g.moveTo(w - 70, 366); g.lineTo(70, 674);
    g.stroke();
  }
});
/** automatic-reply email card with robot */
const emailTex = () => canvasTex(640, 460, (g, w, h) => {
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 36); g.fill();
  g.strokeStyle = '#2a5aa8'; g.lineWidth = 9; g.stroke();
  g.fillStyle = '#2a5aa8'; g.fillRect(8, 8, w - 16, 86);
  g.fillStyle = '#fff'; g.textAlign = 'left';
  g.font = '900 44px Arial, sans-serif'; g.fillText('✉  EMAIL OTOMATIS', 36, 68);
  // robot face
  g.fillStyle = '#c8d4e8'; g.beginPath(); g.roundRect(52, 150, 150, 128, 26); g.fill();
  g.strokeStyle = '#5a6a8c'; g.lineWidth = 7; g.stroke();
  g.beginPath(); g.moveTo(127, 150); g.lineTo(127, 112); g.stroke();
  g.fillStyle = '#d42a20'; g.beginPath(); g.arc(127, 104, 13, 0, 7); g.fill();
  g.fillStyle = '#1c2438';
  g.beginPath(); g.arc(96, 205, 15, 0, 7); g.fill();
  g.beginPath(); g.arc(158, 205, 15, 0, 7); g.fill();
  g.strokeStyle = '#1c2438'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(92, 248); g.lineTo(162, 248); g.stroke();
  g.fillStyle = '#1c2438'; g.font = '800 52px Arial, sans-serif';
  g.fillText('Terima kasih,', 238, 196);
  g.fillText('nanti kami', 238, 262);
  g.fillText('hubungi.', 238, 328);
  g.fillStyle = '#8a94ac'; g.font = '600 34px Arial, sans-serif';
  g.fillText('(balasan otomatis — jangan dibalas)', 52, 408);
});
const stampTex = (txt: string) => canvasTex(512, 220, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.translate(w / 2, h / 2); g.rotate(-0.14);
  g.strokeStyle = 'rgba(212,42,32,.94)'; g.lineWidth = 13;
  g.beginPath(); g.roundRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 18); g.stroke();
  g.fillStyle = 'rgba(212,42,32,.94)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let fs = 104; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`;
  while (g.measureText(txt).width > w - 80 && fs > 40) { fs -= 6; g.font = `900 ${fs}px "Arial Black", Arial, sans-serif`; }
  g.fillText(txt, 0, 6);
});
const noteTex = () => canvasTex(384, 192, (g, w, h) => {
  g.fillStyle = '#7a9a6a'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#4a6a3e'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = '#2e4a26'; g.textAlign = 'center';
  g.font = '900 84px Arial, sans-serif'; g.fillText('2.000', w / 2, 118);
  g.font = '700 30px Arial, sans-serif'; g.fillText('DUA RIBU RUPIAH', w / 2, 162);
  g.beginPath(); g.arc(64, 96, 38, 0, 7); g.stroke();
  g.beginPath(); g.arc(w - 64, 96, 38, 0, 7); g.stroke();
});
const facadeTex = () => canvasTex(512, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#7fb2e8'); gr.addColorStop(0.5, '#4a7fc4'); gr.addColorStop(1, '#6a9ad8');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 12; r++) for (let c = 0; c < 5; c++) {
    const x = 26 + c * 96, y = 30 + r * 82;
    g.fillStyle = (r * 5 + c) % 4 === 0 ? '#ffe9a8' : 'rgba(220,238,255,.75)';
    g.fillRect(x, y, 72, 56);
    g.fillStyle = 'rgba(255,255,255,.5)';
    g.beginPath(); g.moveTo(x, y + 56); g.lineTo(x + 30, y); g.lineTo(x + 52, y); g.lineTo(x + 22, y + 56); g.fill();
  }
  g.strokeStyle = 'rgba(24,44,84,.8)'; g.lineWidth = 6;
  for (let c = 0; c <= 5; c++) { g.beginPath(); g.moveTo(14 + c * 96, 0); g.lineTo(14 + c * 96, h); g.stroke(); }
  for (let r = 0; r <= 12; r++) { g.beginPath(); g.moveTo(0, 18 + r * 82); g.lineTo(w, 18 + r * 82); g.stroke(); }
});
const heartTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = '#ff5a7a';
  g.beginPath(); g.arc(42, 44, 26, 0, 7); g.fill();
  g.beginPath(); g.arc(86, 44, 26, 0, 7); g.fill();
  g.beginPath(); g.moveTo(18, 56); g.lineTo(110, 56); g.lineTo(64, 116); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath(); g.ellipse(40, 36, 11, 6, -0.6, 0, 7); g.fill();
});
const moonTex = () => canvasTex(384, 384, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.42, h * 0.4, 30, w / 2, h / 2, w * 0.62);
  gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.7, '#f2e2b0'); gr.addColorStop(1, '#d9c184');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(168,150,104,.5)';
  for (const [x, y, r] of [[0.36, 0.34, 0.15], [0.58, 0.3, 0.11], [0.66, 0.52, 0.13], [0.4, 0.62, 0.1]] as const) {
    g.beginPath(); g.ellipse(x * w, y * h, r * w, r * w * 0.8, x * 4, 0, 7); g.fill();
  }
  for (let i = 0; i < 34; i++) {
    const x = rnd() * w, y = rnd() * h, r = 3 + rnd() * 15;
    g.fillStyle = 'rgba(150,130,88,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,250,224,.8)'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.75); g.stroke();
  }
});

// ---------- geometry helpers (shared unit geoms, scaled per mesh) ----------
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const SPH = new THREE.SphereGeometry(0.5, 18, 14);
const CONE = new THREE.ConeGeometry(0.5, 1, 14);
type P3 = [number, number, number];
const B: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Cy: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={CYL} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Sp: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={SPH} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Co: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={CONE} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Tube: React.FC<{a: P3; b: P3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b);
  const d = Bv.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={CYL} material={m} position={A.clone().lerp(Bv, 0.5)} quaternion={q} scale={[r * 2, L, r * 2]} castShadow />;
};
/** gable roof prism: ridge along x, footprint w x d, height h, base at y=0 */
function roofGeo(w: number, d: number, h: number): THREE.BufferGeometry {
  const x = w / 2, z = d / 2;
  const v = new Float32Array([
    -x, 0, z, x, 0, z, x, h, 0, -x, 0, z, x, h, 0, -x, h, 0,
    x, 0, -z, -x, 0, -z, -x, h, 0, x, 0, -z, -x, h, 0, x, h, 0,
    x, 0, z, x, 0, -z, x, h, 0,
    -x, 0, -z, -x, 0, z, -x, h, 0,
  ]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  const uv = new Float32Array(v.length / 3 * 2);
  for (let i = 0; i < v.length / 3; i++) { uv[i * 2] = v[i * 3] / 1.6; uv[i * 2 + 1] = (v[i * 3 + 1] + Math.abs(v[i * 3 + 2])) / 1.6; }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}
const texMats = new Map<string, THREE.Material>();
function texMat(key: string, make: () => THREE.CanvasTexture, rx = 1, ry = 1): THREE.Material {
  const k = key + rx + 'x' + ry;
  let m = texMats.get(k);
  if (!m) {
    const t = make(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
    m = new THREE.MeshToonMaterial({map: t, gradientMap: LOOK_RAMP});
    texMats.set(k, m);
  }
  return m;
}
const roofMat = (base: string, dark: string) => texMat('roof' + base + dark, () => roofTex(base, dark));
const wallMat = (base: string) => texMat('wall' + base, () => wallTex(base), 2, 1);
const floorMat = () => texMat('floor', floorTex, 3, 3);
const tileMat = (base: string, line: string) => texMat('tile' + base, () => tileTex(base, line), 4, 4);

/** flat canvas-texture plane facing the camera (south, +z) */
const Plane: React.FC<{p: P3; w: number; h: number; tex: THREE.Texture; r?: P3; op?: number; basic?: boolean; order?: number}> =
  ({p, w, h, tex, r, op = 1, basic = true, order}) => (
    <mesh position={p} rotation={r} renderOrder={order}>
      <planeGeometry args={[w, h]} />
      {basic
        ? <meshBasicMaterial map={tex} transparent={op < 1} opacity={op} side={THREE.DoubleSide} />
        : <meshToonMaterial map={tex} gradientMap={LOOK_RAMP} side={THREE.DoubleSide} />}
    </mesh>
  );
/** pill label, always readable (fx layer, no depth test) */
const Label: React.FC<{p: P3; main: string; sub?: string; s?: number; k?: number; accent?: string}> =
  ({p, main, sub = '', s = 3.0, k = 1, accent}) => {
    const tex = useMemo(() => labelTex(main, sub, accent), [main, sub, accent]);
    if (k <= 0.01) return null;
    const sc = s * (0.7 + 0.3 * k);
    return (
      <mesh ref={fxRef} frustumCulled={false} position={p} renderOrder={8}>
        <planeGeometry args={[sc, sc * 168 / 512]} />
        <meshBasicMaterial map={tex} transparent opacity={k} depthWrite={false} depthTest={false} fog={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    );
  };
const Bubble: React.FC<{p: P3; lines: string[]; w?: number; k?: number}> = ({p, lines, w = 2.3, k = 1}) => {
  const tex = useMemo(() => bubbleTex(lines), [lines.join('|')]);
  if (k <= 0.01) return null;
  const sc = w * (0.65 + 0.35 * k);
  return (
    <mesh ref={fxRef} frustumCulled={false} position={p} renderOrder={8}>
      <planeGeometry args={[sc, sc * 300 / 512]} />
      <meshBasicMaterial map={tex} transparent opacity={k} depthWrite={false} depthTest={false} fog={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
};
const Glow: React.FC<{p: P3; s: number; col?: string; op?: number}> = ({p, s, col = '#ffb85e', op = 0.5}) => (
  <sprite position={p} scale={[s, s, 1]}>
    <spriteMaterial map={glow()} color={col} transparent opacity={op} depthWrite={false} blending={THREE.AdditiveBlending} />
  </sprite>
);
const fadeWin = (t: number, a: number, b: number) => sm(a, a + 0.35, t) * (1 - sm(b - 0.35, b, t));
const popK = (t: number, a: number) => { const u = cl((t - a) / 0.45); return u < 1 ? 1 + 2.2 * Math.pow(u - 1, 3) + 1.2 * Math.pow(u - 1, 2) : 1; };

// ---------- shared props ----------
const Tree: React.FC<{x: number; z: number; s?: number; seed: number; dark?: boolean}> = ({x, z, s = 1, seed: sd, dark}) => {
  const c1 = dark ? ['#1f4a3a', '#26543f', '#1c4234'][sd % 3] : ['#2f7a4a', '#357a4e', '#2a6e42'][sd % 3];
  const c2 = dark ? ['#2c6248', '#336e50', '#285a40'][sd % 3] : ['#45a05e', '#4da868', '#3f9658'][sd % 3];
  return (
    <group position={[x, 0, z]} scale={s} rotation={[0, sd * 2.3, 0]}>
      <Cy p={[0, 1.15, 0]} s={[0.42, 2.3, 0.42]} m={M('#5a4230')} />
      <Tube a={[0, 1.9, 0]} b={[0.75, 2.75, 0.2]} r={0.09} m={M('#5a4230')} />
      <Tube a={[0, 2.05, 0]} b={[-0.7, 2.9, -0.15]} r={0.08} m={M('#5a4230')} />
      <Sp p={[0, 3.65, 0]} s={[2.35, 2.05, 2.2]} m={M(c1)} />
      <Sp p={[0.8, 3.15, 0.3]} s={[1.55, 1.35, 1.45]} m={M(c2)} />
      <Sp p={[-0.8, 3.25, -0.25]} s={[1.45, 1.3, 1.4]} m={M(c2)} />
      <Sp p={[0.12, 4.4, -0.15]} s={[1.55, 1.25, 1.45]} m={M(c1)} />
    </group>
  );
};
const LampPost: React.FC<{x: number; z: number; lit?: boolean}> = ({x, z, lit = true}) => (
  <group position={[x, 0, z]}>
    <Cy p={[0, 2.15, 0]} s={[0.13, 4.3, 0.13]} m={M('#39415a')} />
    <Tube a={[0, 4.28, 0]} b={[0, 4.52, 1.0]} r={0.045} m={M('#39415a')} />
    <Co p={[0, 4.58, 1.08]} s={[0.62, 0.34, 0.62]} m={M('#2c6e5a')} />
    <Sp p={[0, 4.42, 1.08]} s={[0.24, 0.24, 0.24]} m={M(lit ? '#ffe6b0' : '#c8ccd8', {flat: true})} shadow={false} />
    {lit && <Glow p={[0, 4.42, 1.25]} s={2.4} op={0.45} />}
  </group>
);
/** clothes line with swaying shirts (jemuran) */
const Jemuran: React.FC<{a: P3; b: P3; t: number; cols?: string[]}> = ({a, b, t, cols = ['#d85a6a', '#f2e3c0', '#4a7ab8', '#e8a51c', '#3f9a8c']}) => (
  <group>
    <Tube a={a} b={b} r={0.014} m={M('#c8ccd8')} />
    {cols.map((c, i) => {
      const u = (i + 0.5) / cols.length;
      const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * 0.09, z = lerp(a[2], b[2], u);
      return (
        <group key={i} position={[x, y, z]} rotation={[0.07 * Math.sin(t * 1.7 + i * 2), 0, 0.05 * Math.sin(t * 1.3 + i)]}>
          <B p={[0, -0.3, 0]} s={[0.52, 0.6, 0.035]} m={M(c)} shadow={false} />
          <B p={[-0.33, -0.14, 0]} s={[0.16, 0.3, 0.035]} m={M(c)} r={[0, 0, 0.5]} shadow={false} />
          <B p={[0.33, -0.14, 0]} s={[0.16, 0.3, 0.035]} m={M(c)} r={[0, 0, -0.5]} shadow={false} />
          <B p={[-0.16, -0.02, 0.03]} s={[0.05, 0.11, 0.05]} m={M('#e8c85a')} shadow={false} />
          <B p={[0.16, -0.02, 0.03]} s={[0.05, 0.11, 0.05]} m={M('#e8c85a')} shadow={false} />
        </group>
      );
    })}
  </group>
);
/** parked bebek motorbike, facing +x (adapted from bulan BikeMesh, static) */
const Bike: React.FC<{p: P3; ry?: number; col?: string}> = ({p, ry = 0, col = '#c23a30'}) => {
  const body = M(col), bodyD = M('#7e2a20'), chrome = M('#c9d1de'), dark = M('#2c2f3a');
  const Wheel = ({x}: {x: number}) => (
    <group position={[x, 0.31, 0]}>
      <mesh geometry={new THREE.TorusGeometry(0.245, 0.068, 10, 26)} material={M('#22242e')} castShadow />
      <Cy p={[0, 0, 0]} s={[0.34, 0.055, 0.34]} m={M('#9aa2b4')} r={[Math.PI / 2, 0, 0]} />
      {[0, 1, 2, 3, 4].map((i) => (
        <B key={i} p={[0, 0, 0.012]} s={[0.045, 0.47, 0.03]} m={M('#c6ccd9')} r={[0, 0, i * Math.PI / 5]} shadow={false} />
      ))}
      <Cy p={[0, 0, 0]} s={[0.13, 0.1, 0.13]} m={M('#5a6274')} r={[Math.PI / 2, 0, 0]} />
    </group>
  );
  return (
    <group position={p} rotation={[0, ry, 0.045]}>
      <Wheel x={0.78} /><Wheel x={-0.72} />
      <Tube a={[0.78, 0.31, 0.07]} b={[0.52, 1.02, 0.05]} r={0.032} m={chrome} />
      <Tube a={[0.78, 0.31, -0.07]} b={[0.52, 1.02, -0.05]} r={0.032} m={chrome} />
      <B p={[0.47, 0.64, 0]} s={[0.15, 0.68, 0.38]} m={body} r={[0, 0, -0.2]} />
      <Sp p={[0.52, 0.92, 0]} s={[0.3, 0.42, 0.36]} m={body} />
      <B p={[0.57, 0.66, 0]} s={[0.05, 0.38, 0.28]} m={M('#f2e3c0')} r={[0, 0, -0.2]} shadow={false} />
      <B p={[0.12, 0.34, 0]} s={[0.62, 0.07, 0.4]} m={dark} />
      <B p={[-0.02, 0.37, 0]} s={[0.46, 0.27, 0.3]} m={M('#4a5064')} />
      <Cy p={[-0.02, 0.37, 0.16]} s={[0.27, 0.05, 0.27]} m={chrome} r={[Math.PI / 2, 0, 0]} />
      <Tube a={[0.5, 0.95, 0]} b={[-0.28, 0.72, 0]} r={0.055} m={bodyD} />
      <B p={[-0.36, 0.75, 0]} s={[0.82, 0.11, 0.32]} m={M('#33303e')} r={[0, 0, 0.045]} />
      <Sp p={[0.04, 0.73, 0]} s={[0.28, 0.14, 0.31]} m={M('#33303e')} />
      <Sp p={[-0.6, 0.6, 0]} s={[0.62, 0.4, 0.36]} m={body} />
      <B p={[-0.58, 0.66, 0.17]} s={[0.44, 0.1, 0.03]} m={M('#f2e3c0')} r={[0, 0, 0.1]} shadow={false} />
      <B p={[-0.9, 0.68, 0]} s={[0.16, 0.2, 0.3]} m={bodyD} r={[0, 0, 0.22]} />
      <Tube a={[-0.72, 0.31, 0.09]} b={[-0.15, 0.4, 0.09]} r={0.035} m={dark} />
      <Tube a={[-0.02, 0.26, 0.15]} b={[-0.78, 0.36, 0.17]} r={0.05} m={chrome} />
      <Cy p={[-0.84, 0.38, 0.17]} s={[0.13, 0.2, 0.13]} m={M('#8a92a6')} r={[0, 0, Math.PI / 2 - 0.16]} />
      <Tube a={[-0.2, 0.34, 0.14]} b={[-0.34, 0.02, 0.36]} r={0.028} m={dark} />
      <Tube a={[0.52, 1.0, 0]} b={[0.44, 1.14, 0]} r={0.04} m={chrome} />
      <Tube a={[0.44, 1.14, -0.3]} b={[0.44, 1.14, 0.3]} r={0.032} m={chrome} />
      <Cy p={[0.44, 1.14, 0.31]} s={[0.085, 0.17, 0.085]} m={dark} r={[Math.PI / 2, 0, 0]} />
      <Cy p={[0.44, 1.14, -0.31]} s={[0.085, 0.17, 0.085]} m={dark} r={[Math.PI / 2, 0, 0]} />
      {[1, -1].map((sgn) => (
        <group key={sgn}>
          <Tube a={[0.44, 1.16, sgn * 0.24]} b={[0.38, 1.42, sgn * 0.36]} r={0.016} m={dark} />
          <Cy p={[0.37, 1.46, sgn * 0.38]} s={[0.17, 0.035, 0.13]} m={chrome} r={[0.5, 0, 0.35]} />
        </group>
      ))}
      <Cy p={[0.47, 1.17, 0]} s={[0.15, 0.07, 0.15]} m={dark} r={[0, 0, 1.1]} />
      <Cy p={[0.62, 1.04, 0]} s={[0.21, 0.17, 0.21]} m={chrome} r={[0, 0, Math.PI / 2 - 0.22]} />
      <Cy p={[0.7, 1.06, 0]} s={[0.17, 0.04, 0.17]} m={M('#fff3c4', {flat: true})} r={[0, 0, Math.PI / 2 - 0.22]} shadow={false} />
      <B p={[-0.97, 0.72, 0]} s={[0.07, 0.13, 0.2]} m={M('#a02020', {flat: true})} shadow={false} />
      {/* helmet hanging on the mirror */}
      <group position={[0.37, 1.34, 0.4]} rotation={[0.4, 0, 0.3]}>
        <mesh castShadow>
          <sphereGeometry args={[0.17, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <primitive object={M('#e8a51c')} attach="material" />
        </mesh>
        <B p={[0.14, -0.02, 0]} s={[0.12, 0.025, 0.2]} m={M('#2c2f3a')} shadow={false} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[1.65, 0.62, 1]} renderOrder={1}>
        <circleGeometry args={[0.72, 24]} />
        <meshBasicMaterial map={glow()} color="#14101e" transparent opacity={0.4} depthWrite={false} />
      </mesh>
    </group>
  );
};
const SmallPhone: React.FC<{p: P3; r?: P3}> = ({p, r = [-0.5, 0, 0]}) => (
  <group position={p} rotation={r}>
    <B p={[0, 0, 0]} s={[0.17, 0.34, 0.035]} m={M('#22242e')} />
    <B p={[0, 0, 0.022]} s={[0.145, 0.3, 0.01]} m={M('#bfe0ff', {flat: true})} shadow={false} />
    <Glow p={[0, 0, 0.12]} s={0.55} col="#9fd0ff" op={0.4} />
  </group>
);

// ---------- the kos room (bangun / nganggur / hp / lamaran / uang variants) ----------
const KosRoom: React.FC<{x: number; t: number; shot: string}> = ({x, t, shot}) => {
  const cal = useMemo(calendarTex, []);
  const poster = useMemo(() => posterTex('SEMANGAT!', 'pasti ada jalan', '#f2b234', '#5a3a14'), []);
  const clock = useMemo(clockTex, []);
  const blanketU = shot === 'bangun' ? sm(1.75, 3.0, t) : 1;
  const fanA = t * 11, fanYaw = 0.55 * Math.sin(t * 0.7);
  return (
    <group position={[x, 0, 0]}>
      {/* floor + walls (open front for camera) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.4]} receiveShadow>
        <planeGeometry args={[9.5, 7]} />
        <primitive object={floorMat()} attach="material" />
      </mesh>
      <B p={[0, 2.2, -2.42]} s={[9.5, 4.4, 0.18]} m={wallMat('#e6d9bc')} />
      <B p={[-3.55, 2.2, -0.6]} s={[0.18, 4.4, 3.8]} m={wallMat('#dccdaa')} />
      <B p={[3.55, 2.2, -0.6]} s={[0.18, 4.4, 3.8]} m={wallMat('#dccdaa')} />
      <B p={[0, 0.14, -2.3]} s={[9.5, 0.28, 0.06]} m={M('#8a6a4a')} shadow={false} />
      <B p={[0, 4.02, -1.4]} s={[9.5, 0.22, 2.2]} m={M('#a8845c')} shadow={false} />
      {/* rug */}
      <Cy p={[0.2, 0.015, 0.35]} s={[2.05, 0.03, 1.5]} m={M('#a85a48')} shadow={false} />
      <Cy p={[0.2, 0.025, 0.35]} s={[1.7, 0.03, 1.2]} m={M('#c47a56')} shadow={false} />
      {/* window with dawn light + curtains */}
      <group position={[-2.15, 2.1, -2.3]}>
        <B p={[0, 0, 0]} s={[1.42, 1.56, 0.1]} m={M('#6a4a30')} />
        <B p={[0, 0, 0.06]} s={[1.22, 1.36, 0.04]} m={M(shot === 'uang' ? '#f2c98a' : '#ffe0ae', {flat: true})} shadow={false} />
        <B p={[0, 0, 0.09]} s={[0.06, 1.36, 0.03]} m={M('#6a4a30')} shadow={false} />
        <B p={[0, 0, 0.09]} s={[1.22, 0.06, 0.03]} m={M('#6a4a30')} shadow={false} />
        <Glow p={[0, 0, 0.4]} s={2.6} col="#ffca7a" op={shot === 'uang' ? 0.25 : 0.42} />
        {[-0.78, 0.78].map((dx, i) => (
          <B key={i} p={[dx, -0.05, 0.14]} s={[0.34, 1.7, 0.05]} m={M('#c2571b')} r={[0, 0, (i ? -1 : 1) * 0.06]} shadow={false} />
        ))}
        <Cy p={[0, 0.88, 0.14]} s={[0.05, 1.95, 0.05]} m={M('#8a6a4a')} r={[0, 0, Math.PI / 2]} />
        <B p={[0, -0.86, 0.16]} s={[1.6, 0.09, 0.34]} m={M('#7d5a38')} />
        <Cy p={[-0.42, -0.72, 0.18]} s={[0.24, 0.2, 0.24]} m={M('#b8543e')} />
        <Sp p={[-0.42, -0.5, 0.18]} s={[0.42, 0.36, 0.4]} m={M('#3f9658')} />
      </group>
      {/* calendar, poster, clock */}
      <group position={[-0.68, 2.02, -2.3]} rotation={[0, 0, -0.015]}>
        <B p={[0, 0, -0.015]} s={[1.0, 1.26, 0.03]} m={M('#8a7a5c')} shadow={false} />
        <Plane p={[0, 0, 0.01]} w={0.95} h={1.19} tex={cal} basic={false} />
      </group>
      <group position={[1.62, 2.22, -2.3]} rotation={[0, 0, 0.02]}>
        <Plane p={[0, 0, 0]} w={0.82} h={1.1} tex={poster} basic={false} />
      </group>
      <group position={[0.42, 2.82, -2.3]}>
        <Cy p={[0, 0, 0]} s={[0.56, 0.07, 0.56]} m={M('#3a3244')} r={[Math.PI / 2, 0, 0]} />
        <Plane p={[0, 0, 0.045]} w={0.5} h={0.5} tex={clock} />
      </group>
      {/* floor mattress + pillow + blanket */}
      <group position={[-0.35, 0, 0.35]} rotation={[0, Math.PI / 2, 0]}>
        <B p={[0, 0.1, 0]} s={[1.45, 0.2, 2.3]} m={M('#2f7f8c')} />
        <B p={[0, 0.205, 0]} s={[1.37, 0.03, 2.22]} m={M('#7fc4cc')} shadow={false} />
        {[-0.75, -0.15, 0.45].map((dz) => <B key={dz} p={[0, 0.21, dz]} s={[1.37, 0.025, 0.16]} m={M('#f2e3c0')} shadow={false} />)}
        {/* pillow under his head */}
        <B p={[0, 0.27, -0.64]} s={[0.92, 0.17, 0.52]} m={M('#fdf6e3')} r={[0.05, 0, 0.02]} />
        <B p={[0, 0.35, -0.64]} s={[0.8, 0.05, 0.42]} m={M('#fffaf0')} shadow={false} />
        {/* blanket draped over hips+legs, slides to the foot as he rises */}
        <group position={[0, 0, lerp(0.64, 0.94, blanketU)]} rotation={[0, 0.03, 0]}>
          <B p={[0, 0.34, 0]} s={[1.3, 0.15, lerp(0.85, 0.5, blanketU)]} m={M('#d85a6a')} />
          <B p={[0, 0.42, -lerp(0.42, 0.18, blanketU)]} s={[1.3, 0.06, 0.18]} m={M('#e88a96')} shadow={false} />
          <B p={[0, 0.43, 0.12]} s={[1.16, 0.04, 0.14]} m={M('#f2b8c0')} shadow={false} />
          <B p={[-0.68, 0.22, 0]} s={[0.08, 0.3, lerp(0.78, 0.45, blanketU)]} m={M('#c24a5c')} shadow={false} />
          <B p={[0.68, 0.22, 0]} s={[0.08, 0.3, lerp(0.78, 0.45, blanketU)]} m={M('#c24a5c')} shadow={false} />
        </group>
      </group>
      {/* desk + laptop + chair + shelf (hidden where it would clutter ibu/uang) */}
      {shot !== 'ibu' && shot !== 'uang' && (<>
      <group position={[1.72, 0, -1.62]}>
        <B p={[0, 0.76, 0]} s={[1.5, 0.07, 0.72]} m={M('#8a6238')} />
        {[[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].map(([dx, dz], i) => (
          <B key={i} p={[dx, 0.38, dz]} s={[0.07, 0.76, 0.07]} m={M('#6a4a2c')} />
        ))}
        <B p={[-0.18, 0.82, 0.05]} s={[0.62, 0.04, 0.44]} m={M('#3a3f52')} />
        <group position={[-0.18, 0.84, -0.16]} rotation={[-0.28, 0, 0]}>
          <B p={[0, 0.22, 0]} s={[0.62, 0.44, 0.035]} m={M('#2c2f3a')} />
          <B p={[0, 0.22, 0.025]} s={[0.55, 0.37, 0.01]} m={M('#bfe0ff', {flat: true})} shadow={false} />
        </group>
        <Glow p={[-0.18, 1.05, 0.25]} s={0.9} col="#9fd0ff" op={0.35} />
        {[0, 1, 2].map((i) => (
          <B key={i} p={[0.48, 0.84 + i * 0.075, -0.12]} s={[0.34 - i * 0.04, 0.07, 0.26]} m={M(['#c23a30', '#2a5aa8', '#3d7a44'][i])} r={[0, i * 0.14, 0]} />
        ))}
        <Cy p={[0.52, 0.87, 0.18]} s={[0.13, 0.15, 0.13]} m={M('#e8a51c')} />
        <B p={[0.1, 0.81, 0.22]} s={[0.42, 0.025, 0.3]} m={M('#fdf6e3')} r={[0, -0.2, 0]} shadow={false} />
        {/* chair */}
        <group position={[0, 0, 0.78]} rotation={[0, Math.PI + 0.25, 0]}>
          <B p={[0, 0.47, 0]} s={[0.48, 0.06, 0.46]} m={M('#2f7f8c')} />
          <B p={[0, 0.82, -0.22]} s={[0.46, 0.62, 0.05]} m={M('#2f7f8c')} />
          {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([dx, dz], i) => (
            <Cy key={i} p={[dx, 0.24, dz]} s={[0.045, 0.48, 0.045]} m={M('#5a6274')} />
          ))}
        </group>
        {/* shelf */}
        <B p={[0, 1.95, -0.55]} s={[1.5, 0.06, 0.34]} m={M('#8a6238')} />
        {[-0.55, -0.34, -0.15, 0.05].map((dx, i) => (
          <B key={i} p={[dx, 2.14, -0.55]} s={[0.09, 0.34, 0.24]} m={M(['#c2571b', '#2a5aa8', '#7a3a8c', '#3d7a44'][i])} r={[0, 0, i === 3 ? -0.16 : 0]} />
        ))}
        <B p={[0.48, 2.13, -0.55]} s={[0.44, 0.3, 0.3]} m={M('#c8a878')} />
        <B p={[0.48, 2.3, -0.55]} s={[0.46, 0.05, 0.32]} m={M('#a8845c')} />
      </group>
      </>)}
      {/* door right + sandals + backpack */}
      <group position={[2.78, 0, -2.3]}>
        <B p={[0, 1.1, 0]} s={[0.98, 2.2, 0.1]} m={M('#6a4028')} />
        <B p={[0, 1.1, 0.06]} s={[0.8, 2.0, 0.04]} m={M('#7d4e30')} shadow={false} />
        <B p={[0, 1.62, 0.09]} s={[0.56, 0.62, 0.03]} m={M('#6a4028')} shadow={false} />
        <Sp p={[0.32, 1.05, 0.12]} s={[0.09, 0.09, 0.09]} m={M('#e8c85a', {flat: true})} shadow={false} />
      </group>
      {[2.45, 2.72].map((dx, i) => (
        <B key={i} p={[dx, 0.035, -1.78 + i * 0.06]} s={[0.13, 0.045, 0.34]} m={M(i ? '#2a5aa8' : '#c23a30')} r={[0, 0.2 - i * 0.35, 0]} shadow={false} />
      ))}
      <group position={[0.32, 0, -1.72]} rotation={[0, 0.4, 0]}>
        <Sp p={[0, 0.34, 0]} s={[0.52, 0.68, 0.36]} m={M('#2a5aa8')} />
        <B p={[0, 0.3, 0.19]} s={[0.36, 0.4, 0.08]} m={M('#1f4ea6')} />
        <Tube a={[-0.14, 0.66, 0]} b={[0.14, 0.66, 0]} r={0.035} m={M('#1c2438')} />
      </group>
      {/* gallon dispenser + rice cooker cabinet */}
      <group position={[2.5, 0, -0.85]}>
        <B p={[0, 0.42, 0]} s={[0.52, 0.84, 0.5]} m={M('#e8ecf4')} />
        <Cy p={[0, 1.12, 0]} s={[0.42, 0.56, 0.42]} m={M('#9fd0f2', {e: '#4a7ab8', ei: 0.35})} />
        <B p={[-0.1, 0.62, 0.27]} s={[0.09, 0.14, 0.05]} m={M('#c23a30')} shadow={false} />
        <B p={[0.1, 0.62, 0.27]} s={[0.09, 0.14, 0.05]} m={M('#2a5aa8')} shadow={false} />
      </group>
      <group position={[-2.62, 0, -1.55]}>
        <B p={[0, 0.36, 0]} s={[0.78, 0.72, 0.62]} m={M('#a8845c')} />
        <Cy p={[0, 0.92, 0]} s={[0.52, 0.4, 0.52]} m={M('#e8ecf4')} />
        <Cy p={[0, 1.14, 0]} s={[0.46, 0.08, 0.46]} m={M('#c8ccd8')} />
        <Sp p={[0, 1.22, 0]} s={[0.12, 0.08, 0.12]} m={M('#3a3f52')} shadow={false} />
        <Sp p={[0.16, 0.92, 0.27]} s={[0.06, 0.06, 0.06]} m={M('#ff8a3e', {flat: true})} shadow={false} />
      </group>
      {/* standing fan */}
      <group position={[-2.05, 0, 0.95]}>
        <Cy p={[0, 0.06, 0]} s={[0.52, 0.1, 0.52]} m={M('#4a5064')} />
        <Cy p={[0, 0.62, 0]} s={[0.09, 1.1, 0.09]} m={M('#5a6274')} />
        <group position={[0, 1.32, 0]} rotation={[0, fanYaw, 0]}>
          <mesh geometry={new THREE.TorusGeometry(0.34, 0.028, 8, 28)} material={M('#8a94ac')} castShadow />
          {[0, 1, 2].map((i) => (
            <Sp key={i} p={[Math.cos(fanA + i * 2.09) * 0.17, Math.sin(fanA + i * 2.09) * 0.17, -0.02]}
              s={[0.34, 0.2, 0.03]} m={M('#c8d4e8')} r={[0, 0, fanA + i * 2.09]} shadow={false} />
          ))}
          <Sp p={[0, 0, 0.03]} s={[0.14, 0.14, 0.1]} m={M('#4a5064')} shadow={false} />
        </group>
      </group>
      {/* laundry basket + guitar */}
      <group position={[-1.72, 0, -1.85]}>
        <Cy p={[0, 0.3, 0]} s={[0.62, 0.6, 0.62]} m={M('#3f9a8c')} />
        <Sp p={[-0.12, 0.64, 0.05]} s={[0.42, 0.3, 0.4]} m={M('#f2e3c0')} />
        <Sp p={[0.16, 0.68, -0.08]} s={[0.38, 0.32, 0.36]} m={M('#d85a6a')} />
        <Sp p={[0.02, 0.76, 0.14]} s={[0.34, 0.28, 0.32]} m={M('#4a7ab8')} />
      </group>
      <group position={[0.95, 0, -2.05]} rotation={[0.16, 0, -0.22]}>
        <Sp p={[0, 0.42, 0]} s={[0.62, 0.78, 0.18]} m={M('#c8843e')} />
        <Cy p={[0, 0.48, 0.1]} s={[0.24, 0.03, 0.24]} m={M('#3a2614')} r={[Math.PI / 2, 0, 0]} shadow={false} />
        <B p={[0, 1.12, 0]} s={[0.11, 0.78, 0.07]} m={M('#6a4a2c')} />
        <B p={[0, 1.56, 0]} s={[0.15, 0.2, 0.08]} m={M('#4a3420')} />
      </group>
      {/* jemuran across the back + hanging bulb */}
      <Jemuran a={[-3.3, 3.5, -2.05]} b={[3.3, 3.5, -2.05]} t={t} />
      <group position={[1.35, 0, -0.6]}>
        <Cy p={[0, 3.05, 0]} s={[0.03, 0.85, 0.03]} m={M('#2c2f3a')} shadow={false} />
        <Co p={[0, 2.62, 0]} s={[0.44, 0.3, 0.44]} m={M('#2c6e5a')} />
        <Sp p={[0, 2.48, 0]} s={[0.15, 0.15, 0.15]} m={M('#ffe6b0', {flat: true})} shadow={false} />
        <Glow p={[0, 2.48, 0.15]} s={1.7} op={0.45} />
      </group>
      {/* floor cushion where Rama sits (nganggur) */}
      {shot === 'nganggur' && (<>
        <Cy p={[0.62, 0.07, 0.25]} s={[0.66, 0.14, 0.66]} m={M('#c2571b')} />
        <Cy p={[0.62, 0.15, 0.25]} s={[0.55, 0.05, 0.55]} m={M('#d88a5a')} shadow={false} />
      </>)}
    </group>
  );
};

// ---------- zones: bangun + nganggur (kos) ----------
const KosZone: React.FC<{t: number; shot: string}> = ({t, shot}) => (
  <>
    <KosRoom x={Z.kos} t={t} shot={shot} />
    {shot === 'bangun' && (
      <>
        <Label p={[Z.kos - 0.12, 2.92, 0.4]} main="RAMA, 25" sub="umur dua puluh lima" s={1.85} k={sm(1.6, 2.1, t)} />
        {/* alarm clock on the floor by the mattress */}
        <group position={[Z.kos + 0.14, 0, 0.92]} rotation={[0, -0.4, 0]}>
          <Cy p={[0, 0.17, 0]} s={[0.3, 0.09, 0.3]} m={M('#c23a30')} r={[Math.PI / 2, 0, 0]} />
          <Cy p={[0, 0.17, 0.05]} s={[0.25, 0.02, 0.25]} m={M('#fdf6e3', {flat: true})} r={[Math.PI / 2, 0, 0]} shadow={false} />
          <Sp p={[-0.15, 0.36, 0]} s={[0.11, 0.11, 0.11]} m={M('#e8c85a', {flat: true})} shadow={false} />
          <Sp p={[0.15, 0.36, 0]} s={[0.11, 0.11, 0.11]} m={M('#e8c85a', {flat: true})} shadow={false} />
        </group>
      </>
    )}
    {shot === 'nganggur' && (
      <>
        <SmallPhone p={[Z.kos + 0.62, 0.68, 0.74]} />
        <Label p={[Z.kos - 0.4, 3.18, 0.3]} main="8 BULAN" sub="nganggur…" s={1.95} k={fadeWin(t, ss(1) + 0.3, 10.6)} accent="#ff8a7a" />
        <Bubble p={[Z.kos + 0.62, 2.55, 0.55]} lines={['hari ini ada', 'panggilan nggak ya?']} w={1.9} k={fadeWin(t, 11.3, 14.7)} />
        {/* crossed-out CV papers on the floor */}
        {[0, 1, 2].map((i) => (
          <B key={i} p={[Z.kos - 0.15 + i * 0.34, 0.03 + i * 0.012, 1.25 - i * 0.18]} s={[0.44, 0.02, 0.6]}
            m={M('#fdf6e3')} r={[0, i * 0.5 - 0.4, 0]} shadow={false} />
        ))}
      </>
    )}
  </>
);

// ---------- zone: hp (giant phone) ----------
const HpZone: React.FC<{t: number}> = ({t}) => {
  const mode = t < ss(3) ? 'list' : t < ss(4) ? 'syarat' : 'umur';
  const texList = useMemo(() => phoneTex('list'), []);
  const texSyarat = useMemo(() => phoneTex('syarat'), []);
  const texUmur = useMemo(() => phoneTex('umur'), []);
  const tex = mode === 'list' ? texList : mode === 'syarat' ? texSyarat : texUmur;
  const bob = 0.07 * Math.sin(t * 1.6);
  const pop = mode === 'list' ? popK(t, ss(2)) : popK(t, mode === 'syarat' ? ss(3) : ss(4));
  return (
    <>
      <KosRoom x={Z.hp} t={t} shot="hp" />
      {/* chair Rama sits on, left foreground */}
      <group position={[Z.hp - 1.12, 0, 0.5]}>
        <B p={[0, 0.47, 0]} s={[0.52, 0.07, 0.5]} m={M('#c2571b')} />
        <B p={[0, 0.86, -0.24]} s={[0.5, 0.72, 0.06]} m={M('#c2571b')} />
        {[[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([dx, dz], i) => (
          <Cy key={i} p={[dx, 0.24, dz]} s={[0.05, 0.48, 0.05]} m={M('#6a4a2c')} />
        ))}
      </group>
      <SmallPhone p={[Z.hp - 1.12, 0.94, 0.95]} />
      {/* giant floating phone */}
      <group position={[Z.hp + 0.82, 1.82 + bob, -0.92]} rotation={[0, -0.16, 0.03 * Math.sin(t * 1.1)]} scale={pop}>
        <B p={[0, 0, 0]} s={[1.34, 2.68, 0.1]} m={M('#22242e')} />
        <B p={[0.7, 0.55, 0]} s={[0.045, 0.42, 0.06]} m={M('#4a5064')} shadow={false} />
        <B p={[0.7, 0.02, 0]} s={[0.045, 0.26, 0.06]} m={M('#4a5064')} shadow={false} />
        <Plane p={[0, 0, 0.058]} w={1.2} h={2.52} tex={tex} />
        <B p={[0, 1.28, 0.06]} s={[0.34, 0.07, 0.02]} m={M('#22242e')} shadow={false} />
        <Glow p={[0, 0, 0.55]} s={3.4} col="#7fb2e8" op={0.32} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[Z.hp + 0.82, 0.03, -0.85]} scale={[1.1, 0.5, 1]} renderOrder={1}>
        <circleGeometry args={[0.8, 24]} />
        <meshBasicMaterial map={glow()} color="#14101e" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <Label p={[Z.hp - 0.75, 3.22, 0.3]} main="SCROLL LOWONGAN" sub="satu-satu…" s={2.15} k={fadeWin(t, ss(2) + 0.4, ss(3) - 0.2)} accent="#7fd4ff" />
      {mode === 'umur' && (
        <Label p={[Z.hp - 0.52, 3.22, 0.3]} main="LEWAT SETAHUN" sub="umur Rama 25" s={2.05} k={fadeWin(t, 25.9, 28.2)} accent="#ff8a7a" />
      )}
    </>
  );
};

// ---------- zone: lamaran (envelopes + auto reply) ----------
const Envelope: React.FC<{p: P3; r: P3; s?: number}> = ({p, r, s = 1}) => (
  <group position={p} rotation={r} scale={s}>
    <B p={[0, 0, 0]} s={[0.46, 0.3, 0.025]} m={M('#fdf6e3')} />
    <B p={[0, 0.09, 0.016]} s={[0.46, 0.035, 0.008]} m={M('#c8b490')} r={[0, 0, 0.0]} shadow={false} />
    <B p={[0.15, 0.08, 0.018]} s={[0.1, 0.12, 0.008]} m={M('#d85a6a', {flat: true})} shadow={false} />
    <B p={[-0.08, -0.05, 0.018]} s={[0.24, 0.035, 0.008]} m={M('#8a94ac')} shadow={false} />
    <B p={[-0.08, -0.12, 0.018]} s={[0.18, 0.035, 0.008]} m={M('#8a94ac')} shadow={false} />
  </group>
);
const LamaranZone: React.FC<{t: number}> = ({t}) => {
  const email = useMemo(emailTex, []);
  const sendK = sm(ss(5), ss(5) + 0.4, t) * (1 - sm(33.2, 33.8, t));
  return (
    <>
      <KosRoom x={Z.lamaran} t={t} shot="lamaran" />
      {/* stack of application folders by Rama */}
      {[0, 1, 2, 3].map((i) => (
        <B key={i} p={[Z.lamaran - 0.42, 0.05 + i * 0.055, 1.08]} s={[0.52, 0.05, 0.68]}
          m={M(i % 2 ? '#c8a878' : '#b8925c')} r={[0, i * 0.16 - 0.2, 0]} />
      ))}
      {/* mailbox */}
      <group position={[Z.lamaran + 1.28, 0, -0.5]} rotation={[0, -0.3, 0]}>
        <Cy p={[0, 0.55, 0]} s={[0.11, 1.1, 0.11]} m={M('#5a4632')} />
        <B p={[0, 1.32, 0]} s={[0.78, 0.52, 0.52]} m={M('#c23a30')} />
        <Cy p={[0, 1.58, 0]} s={[0.52, 0.78, 0.52]} m={M('#a82e24')} r={[0, 0, Math.PI / 2]} />
        <B p={[0, 1.42, 0.27]} s={[0.52, 0.07, 0.03]} m={M('#2c1410')} shadow={false} />
        <B p={[0.42, 1.62, 0.1]} s={[0.05, 0.42, 0.05]} m={M('#8a94ac')} />
        <B p={[0.42, 1.86, 0.1]} s={[0.3, 0.18, 0.03]} m={M('#e8c85a', {flat: true})} shadow={false} />
        <Plane p={[0, 1.18, 0.27]} w={0.56} h={0.2} tex={useMemo(() => signTex('POS', '#fdf6e3', '#c23a30'), [])} />
      </group>
      {/* flying envelopes desk -> mailbox */}
      {sendK > 0.01 && [0, 1, 2, 3, 4].map((i) => {
        const u = ((t * 0.21 + i / 5) % 1);
        const x = lerp(Z.lamaran - 0.8, Z.lamaran + 1.28, u);
        const y = lerp(1.15, 1.45, u) + Math.sin(u * Math.PI) * 0.85 + 0.12 * Math.sin(t * 3 + i * 2);
        const z = lerp(0.35, -0.42, u) + 0.18 * Math.sin(u * 9 + i);
        const sc = sendK * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6 + 0.25);
        return <Envelope key={i} p={[x, y, z]} r={[0.4 * Math.sin(t * 2.4 + i), -0.3, 0.5 * Math.sin(t * 3.1 + i * 1.7)]} s={sc} />;
      })}
      <Label p={[Z.lamaran - 0.35, 3.28, 0.3]} main="KIRIM LAMARAN" sub="ke mana-mana" s={2.1} k={fadeWin(t, ss(5) + 0.3, 30.4)} accent="#7fd4ff" />
      <Label p={[Z.lamaran + 0.35, 3.28, 0.3]} main="MENUNGGU BALASAN…" s={2.15} k={fadeWin(t, 30.6, 33.3)} accent="#c8d4e8" />
      {/* automatic reply card */}
      {t > 33.35 && (
        <group position={[Z.lamaran + 0.55, 2.38 + 0.05 * Math.sin(t * 1.8), -0.45]} rotation={[0, -0.12, 0.02]} scale={popK(t, 33.45)}>
          <Plane p={[0, 0, 0]} w={1.88} h={1.35} tex={email} />
          <Glow p={[0, 0, 0.4]} s={3.0} col="#7fb2e8" op={0.3} />
        </group>
      )}
    </>
  );
};

// ---------- zone: ibu (phone call bubble) ----------
const IbuZone: React.FC<{t: number}> = ({t}) => {
  const hourK = sm(ss(8) + 0.2, ss(8) + 0.7, t);
  return (
    <>
      <KosRoom x={Z.ibu} t={t} shot="ibu" />
      <SmallPhone p={[Z.ibu - 0.86, 1.3, 0.58]} r={[0.1, 0.55, -0.25]} />
      {/* kampung bubble frame */}
      <group position={[Z.ibu + 0.82, 0, -1.02]}>
        <B p={[0, 2.0, -0.14]} s={[2.14, 2.86, 0.1]} m={M('#fdf6e3')} />
        <B p={[0, 2.0, -0.08]} s={[1.96, 2.68, 0.06]} m={M('#bfe3f2', {flat: true})} shadow={false} />
        {/* rice field + sun inside the bubble */}
        <B p={[0, 0.98, -0.04]} s={[1.96, 0.72, 0.05]} m={M('#57a05e')} shadow={false} />
        {[-0.7, -0.35, 0, 0.35, 0.7].map((dx, i) => (
          <B key={i} p={[dx, 1.12, -0.01]} s={[0.07, 0.34, 0.03]} m={M('#7fc45e')} r={[0, 0, (i - 2) * 0.12]} shadow={false} />
        ))}
        <Sp p={[0.68, 3.02, -0.02]} s={[0.42, 0.42, 0.1]} m={M('#ffd94d', {flat: true})} shadow={false} />
        <Glow p={[0.68, 3.02, 0.1]} s={1.3} col="#ffd94d" op={0.5} />
        {/* mini kampung house behind mother */}
        <group position={[-0.08, 0.62, -0.02]} scale={0.62}>
          <B p={[0, 0.22, 0]} s={[2.5, 0.44, 0.5]} m={M('#8a7a68')} />
          <B p={[0, 1.25, 0]} s={[2.3, 1.65, 0.45]} m={wallMat('#e2d2ae')} />
          <mesh geometry={roofGeo(2.9, 1.1, 0.95)} material={roofMat('#a84a34', '#7e3424')} position={[0, 2.08, 0]} castShadow />
          <B p={[-0.55, 1.05, 0.26]} s={[0.62, 1.25, 0.06]} m={M('#6a4028')} shadow={false} />
          <B p={[0.55, 1.45, 0.26]} s={[0.62, 0.72, 0.06]} m={M('#ffe0a0', {flat: true})} shadow={false} />
          <B p={[0.55, 1.45, 0.3]} s={[0.05, 0.72, 0.03]} m={M('#6a4028')} shadow={false} />
        </group>
        {/* bubble tail toward Rama's phone */}
        <Co p={[-1.18, 1.5, 0.1]} s={[0.3, 0.62, 0.22]} m={M('#fdf6e3')} r={[0, 0, 1.95]} shadow={false} />
        <Glow p={[0, 2.0, 0.35]} s={3.6} col="#ffd9a0" op={0.22} />
      </group>
      {/* signal arcs between phones */}
      {[0, 1, 2].map((i) => {
        const u = ((t * 0.55 + i / 3) % 1);
        const x = lerp(Z.ibu - 0.6, Z.ibu + 0.55, u);
        const y = 1.75 + Math.sin(u * Math.PI) * 0.75;
        return <Sp key={i} p={[x, y, 0.15]} s={[0.13, 0.13, 0.13]} m={M('#ffd94d', {flat: true})} shadow={false} />;
      })}
      <Bubble p={[Z.ibu + 0.72, 3.62, 0.2]} lines={['gimana Nak,', 'sudah kerja?']} w={1.85} k={fadeWin(t, ss(6) + 1.1, ss(7) - 0.15)} />
      <Bubble p={[Z.ibu - 0.95, 2.72, 0.45]} lines={['lagi proses Bu,', 'doakan saja…']} w={1.85} k={fadeWin(t, ss(7) + 0.45, ss(8) - 0.15)} />
      {/* hourglass: waiting for the uncertain */}
      {hourK > 0.01 && (
        <group position={[Z.ibu + 0.02, 0.88, 0.72]} scale={0.85 * hourK * popK(t, ss(8) + 0.2)}>
          <Cy p={[0, 0.52, 0]} s={[0.52, 0.09, 0.52]} m={M('#6a4a2c')} />
          <Cy p={[0, -0.52, 0]} s={[0.52, 0.09, 0.52]} m={M('#6a4a2c')} />
          <Co p={[0, 0.26, 0]} s={[0.44, 0.52, 0.44]} m={M('#c8e4f2', {e: '#7fb2e8', ei: 0.4})} r={[Math.PI, 0, 0]} />
          <Co p={[0, -0.26, 0]} s={[0.44, 0.52, 0.44]} m={M('#c8e4f2', {e: '#7fb2e8', ei: 0.4})} />
          <Co p={[0, 0.3, 0]} s={[0.3, 0.3, 0.3]} m={M('#e8c85a', {flat: true})} r={[Math.PI, 0, 0]} shadow={false} />
          <Co p={[0, -0.42, 0]} s={[0.34, 0.2, 0.34]} m={M('#e8c85a', {flat: true})} shadow={false} />
          <Cy p={[0, -0.05, 0]} s={[0.035, 0.34, 0.035]} m={M('#e8c85a', {flat: true})} shadow={false} />
          <Glow p={[0, 0, 0.3]} s={1.5} col="#ffd94d" op={0.4} />
        </group>
      )}
      <Label p={[Z.ibu - 0.52, 3.42, 0.3]} main="MENUNGGU" sub="yang nggak pasti…" s={2.0} k={fadeWin(t, ss(8) + 0.5, 50.6)} accent="#c8d4e8" />
    </>
  );
};

// ---------- exterior helpers ----------
const Ground: React.FC<{x: number; kind: 'grass' | 'city' | 'tile'}> = ({x, kind}) => {
  const grass = useMemo(() => { const t = grassTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 10); return t; }, []);
  const road = useMemo(() => { const t = asphaltTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); return t; }, []);
  return (
    <group position={[x, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -14]} receiveShadow>
        <planeGeometry args={[70, 46]} />
        <meshToonMaterial map={grass} gradientMap={LOOK_RAMP} color={kind === 'city' ? '#8aa88e' : '#ffffff'} />
      </mesh>
      {kind !== 'tile' && (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.65]} receiveShadow>
            <planeGeometry args={[46, 3.4]} />
            <meshToonMaterial map={road} gradientMap={LOOK_RAMP} />
          </mesh>
          <B p={[0, 0.05, 0.82]} s={[46, 0.1, 0.5]} m={M('#9aa0ae')} shadow={false} />
          <B p={[0, 0.03, 4.5]} s={[46, 0.06, 0.5]} m={M('#7c8494')} shadow={false} />
        </>
      )}
      {kind === 'tile' && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.8]} receiveShadow>
          <planeGeometry args={[16, 6.5]} />
          <primitive object={tileMat('#b8b0a0', '#8a8272')} attach="material" />
        </mesh>
      )}
    </group>
  );
};
const HouseFront: React.FC<{x: number; z: number; w?: number; wall: string; roof: [string, string]; lit?: boolean; s?: number}> =
  ({x, z, w = 5.2, wall, roof, lit = true, s = 1}) => {
    const roofG = useMemo(() => roofGeo(w + 0.9, 4.4, 1.55), [w]);
    return (
      <group position={[x, 0, z]} scale={s}>
        <B p={[0, 0.22, 0]} s={[w + 0.3, 0.44, 3.9]} m={M('#6a6a78')} />
        <B p={[0, 1.85, 0]} s={[w, 2.85, 3.6]} m={wallMat(wall)} />
        <mesh geometry={roofG} material={roofMat(roof[0], roof[1])} position={[0, 3.28, 0]} castShadow receiveShadow />
        <Cy p={[0, 4.86, 0]} s={[0.16, w + 0.95, 0.16]} m={M(roof[1])} r={[0, 0, Math.PI / 2]} />
        <B p={[-w * 0.26, 1.32, 1.84]} s={[0.92, 1.95, 0.09]} m={M('#6a4028')} />
        <Sp p={[-w * 0.26 + 0.3, 1.3, 1.94]} s={[0.09, 0.09, 0.09]} m={M('#e8c85a', {flat: true})} shadow={false} />
        {[w * 0.24, -w * 0.02].map((dx, i) => (
          <group key={i} position={[dx, 1.95, 1.84]}>
            <B p={[0, 0, 0]} s={[0.86, 1.06, 0.08]} m={M('#4a3428')} />
            <B p={[0, 0, 0.05]} s={[0.7, 0.9, 0.03]} m={M(lit ? '#ffd98a' : '#a8c8e0', {flat: true})} shadow={false} />
            <B p={[0, 0, 0.07]} s={[0.05, 0.9, 0.02]} m={M('#4a3428')} shadow={false} />
            {lit && <Glow p={[0, 0, 0.35]} s={1.8} op={0.32} />}
          </group>
        ))}
        <Sp p={[-w / 2 + 0.4, 0.42, 2.05]} s={[1.15, 0.85, 0.9]} m={M('#2f6a44')} />
        <Sp p={[w / 2 - 0.35, 0.36, 2.0]} s={[0.95, 0.72, 0.8]} m={M('#357a4e')} />
      </group>
    );
  };
/** kos building front (teras / pagi) */
const KosExterior: React.FC<{x: number; t: number; night?: boolean}> = ({x, t, night}) => {
  const roofG = useMemo(() => roofGeo(8.2, 4.6, 1.7), []);
  const sign = useMemo(() => signTex('KOS PUTRA', '#1f5a40'), []);
  return (
    <group position={[x, 0, 0]}>
      <B p={[0, 0.2, -2.6]} s={[7.6, 0.4, 3.6]} m={M('#6a6a78')} />
      <B p={[0, 1.95, -2.6]} s={[7.3, 3.1, 3.3]} m={wallMat(night ? '#cbb894' : '#e2d2ae')} />
      <mesh geometry={roofG} material={roofMat('#a84a34', '#7e3424')} position={[0, 3.5, -2.6]} castShadow receiveShadow />
      <Cy p={[0, 5.23, -2.6]} s={[0.17, 8.3, 0.17]} m={M('#7e3424')} r={[0, 0, Math.PI / 2]} />
      <Plane p={[-1.22, 3.12, -0.92]} w={1.85} h={0.58} tex={sign} />
      {/* door + windows on the front wall (z=-0.95) */}
      <group position={[-1.55, 0, -0.92]}>
        <B p={[0, 1.32, 0]} s={[0.98, 2.24, 0.1]} m={M('#6a4028')} />
        <B p={[0, 1.32, 0.06]} s={[0.8, 2.04, 0.04]} m={M('#7d4e30')} shadow={false} />
        <Sp p={[0.3, 1.28, 0.13]} s={[0.09, 0.09, 0.09]} m={M('#e8c85a', {flat: true})} shadow={false} />
        <B p={[0, 0.09, 0.42]} s={[1.5, 0.18, 0.85]} m={M('#8a8a98')} />
      </group>
      {[0.15, 1.75].map((dx, i) => (
        <group key={i} position={[dx, 2.0, -0.92]}>
          <B p={[0, 0, 0]} s={[1.0, 1.24, 0.09]} m={M('#4a3428')} />
          <B p={[0, 0, 0.055]} s={[0.84, 1.08, 0.03]} m={M(night ? '#ffd98a' : '#bfe0f2', {flat: true})} shadow={false} />
          <B p={[0, 0, 0.075]} s={[0.05, 1.08, 0.02]} m={M('#4a3428')} shadow={false} />
          <B p={[0, 0, 0.075]} s={[0.84, 0.05, 0.02]} m={M('#4a3428')} shadow={false} />
          {night && <Glow p={[0, 0, 0.4]} s={2.0} op={0.36} />}
          <Cy p={[-0.28, -0.78, 0.16]} s={[0.26, 0.24, 0.26]} m={M('#b8543e')} />
          <Sp p={[-0.28, -0.52, 0.16]} s={[0.46, 0.4, 0.42]} m={M(night ? '#26543f' : '#3f9658')} />
        </group>
      ))}
      {/* porch roof + posts + bulb */}
      <B p={[-0.7, 2.95, -0.25]} s={[4.6, 0.1, 1.7]} m={roofMat('#8a5a3a', '#64401f')} r={[0.18, 0, 0]} />
      {[-2.75, 1.35].map((dx) => <Cy key={dx} p={[dx, 1.42, 0.42]} s={[0.12, 2.84, 0.12]} m={M('#6a4a30')} />)}
      <Sp p={[-1.45, 2.62, -0.15]} s={[0.15, 0.15, 0.15]} m={M(night ? '#ffe6b0' : '#e8e2d2', {flat: true})} shadow={false} />
      {night && <Glow p={[-1.45, 2.62, 0.05]} s={2.2} op={0.55} />}
      {/* bench, jemuran, fence, plants */}
      <group position={[-0.35, 0, 0.15]}>
        <B p={[0, 0.36, 0]} s={[1.7, 0.09, 0.52]} m={M('#8a6238')} />
        <B p={[0, 0.72, -0.26]} s={[1.7, 0.5, 0.07]} m={M('#7d5630')} r={[-0.12, 0, 0]} />
        {[-0.72, 0.72].map((dx) => <B key={dx} p={[dx, 0.18, 0]} s={[0.1, 0.36, 0.46]} m={M('#6a4a2c')} />)}
      </group>
      <Cy p={[0.95, 1.18, -0.55]} s={[0.09, 2.36, 0.09]} m={M('#5a4632')} />
      <Cy p={[3.15, 1.18, -0.55]} s={[0.09, 2.36, 0.09]} m={M('#5a4632')} />
      <Jemuran a={[0.95, 2.34, -0.55]} b={[3.15, 2.34, -0.55]} t={t}
        cols={night ? ['#8a4a56', '#3a5a7c', '#a87c2a'] : ['#d85a6a', '#4a7ab8', '#e8a51c']} />
      {[-3.1, -2.3, 2.55, 3.3].map((dx, i) => (
        <group key={i} position={[dx, 0, 0.55]}>
          <Cy p={[0, 0.24, 0]} s={[0.44, 0.48, 0.44]} m={M('#b8543e')} />
          <Sp p={[0, 0.72, 0]} s={[0.78, 0.66, 0.72]} m={M(night ? '#26543f' : '#3f9658')} />
          <Sp p={[0.24, 0.95, 0.1]} s={[0.5, 0.44, 0.46]} m={M(night ? '#2c6248' : '#4da868')} />
        </group>
      ))}
    </group>
  );
};
const Stars: React.FC<{x: number}> = ({x}) => {
  const geo = useMemo(() => {
    const n = 900, pos = new Float32Array(n * 3);
    let s2 = 7; const r = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, e = Math.asin(r() * 0.92 + 0.06), R = 300;
      pos[i * 3] = Math.cos(a) * Math.cos(e) * R;
      pos[i * 3 + 1] = Math.sin(e) * R;
      pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R - 40;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return <points geometry={geo} frustumCulled={false} position={[x, 0, 0]}>
    <pointsMaterial color="#dfe8ff" size={1.7} sizeAttenuation={false} transparent opacity={0.9} fog={false} depthWrite={false} />
  </points>;
};

// ---------- zone: teman (office + warung) ----------
const TemanZone: React.FC<{t: number}> = ({t}) => {
  const facade = useMemo(facadeTex, []);
  const kantor = useMemo(() => signTex('KANTOR', '#1f4ea6'), []);
  const warung = useMemo(() => signTex('WARUNG MAKAN', '#b83a2e'), []);
  const heart = useMemo(heartTex, []);
  const photoK = popK(t, 52.8) * sm(52.8, 53.1, t);
  return (
    <>
      <Ground x={Z.teman} kind="city" />
      {/* background towers */}
      {[[-6.5, -13, 4.2, 11], [5.8, -14, 4.8, 13], [11, -11, 3.6, 8.5], [-11.5, -11, 3.8, 9]].map(([dx, dz, w, h], i) => (
        <group key={i} position={[Z.teman + dx, 0, dz]}>
          <B p={[0, h / 2, 0]} s={[w, h, 3.4]} m={M(['#8aa4c4', '#7a94b8', '#96aec8', '#84a0bc'][i])} />
          <Plane p={[0, h / 2, 1.72]} w={w * 0.92} h={h * 0.94} tex={facade} basic={false} />
        </group>
      ))}
      {/* glass office tower */}
      <group position={[Z.teman - 0.62, 0, -3.6]}>
        <B p={[0, 4.4, 0]} s={[3.7, 8.8, 2.6]} m={M('#4a6a96')} />
        <Plane p={[0, 4.55, 1.32]} w={3.45} h={8.3} tex={facade} basic={false} />
        <B p={[0, 8.95, 0]} s={[3.95, 0.3, 2.85]} m={M('#33465e')} />
        <Plane p={[-0.35, 2.95, 1.45]} w={1.85} h={0.58} tex={kantor} />
        <Cy p={[1.45, 9.75, -0.6]} s={[0.05, 1.5, 0.05]} m={M('#5a6274')} shadow={false} />
        <Sp p={[1.45, 10.52, -0.6]} s={[0.11, 0.11, 0.11]} m={M('#ff4040', {flat: true})} shadow={false} />
        {/* entrance canopy + glass doors */}
        <B p={[0, 2.55, 1.75]} s={[2.6, 0.14, 1.15]} m={M('#33465e')} r={[0.1, 0, 0]} />
        <B p={[0, 1.18, 1.34]} s={[1.7, 2.36, 0.08]} m={M('#bfe0f2', {flat: true})} shadow={false} />
        <B p={[0, 1.18, 1.39]} s={[0.06, 2.36, 0.03]} m={M('#33465e')} shadow={false} />
        {[-1.45, 1.45].map((dx) => (
          <group key={dx} position={[dx, 0, 1.75]}>
            <Cy p={[0, 0.3, 0]} s={[0.56, 0.6, 0.56]} m={M('#6a6a78')} />
            <Sp p={[0, 0.95, 0]} s={[0.85, 0.8, 0.8]} m={M('#3f9658')} />
          </group>
        ))}
      </group>
      <Tree x={Z.teman - 2.9} z={-1.6} s={0.95} seed={4} />
      <Tree x={Z.teman + 3.4} z={-2.2} s={1.05} seed={9} />
      <LampPost x={Z.teman - 2.2} z={0.9} lit={false} />
      {/* warung right */}
      <group position={[Z.teman + 1.65, 0, -1.35]} rotation={[0, -0.16, 0]}>
        <B p={[0, 1.25, 0]} s={[3.1, 2.5, 2.4]} m={wallMat('#c8a878')} />
        <B p={[0, 2.72, 0.45]} s={[3.6, 0.1, 3.2]} m={roofMat('#7a8a96', '#57656f')} r={[0.16, 0, 0]} />
        <B p={[0, 1.32, 1.22]} s={[2.65, 1.35, 0.08]} m={M('#ffe0a0', {flat: true})} shadow={false} />
        {/* etalase food trays */}
        {[-0.95, -0.32, 0.32, 0.95].map((dx, i) => (
          <group key={i} position={[dx, 0.92, 1.3]}>
            <B p={[0, 0, 0]} s={[0.56, 0.1, 0.34]} m={M('#c8ccd8')} />
            <Sp p={[0, 0.1, 0]} s={[0.5, 0.22, 0.3]} m={M(['#d85a3e', '#e8a51c', '#7a4a2a', '#c23a30'][i])} shadow={false} />
          </group>
        ))}
        <B p={[0, 0.72, 1.42]} s={[2.85, 0.1, 0.55]} m={M('#6a4a30')} />
        <Plane p={[-0.12, 2.32, 1.28]} w={2.05} h={0.54} tex={warung} />
        <Sp p={[-1.3, 2.05, 1.5]} s={[0.14, 0.14, 0.14]} m={M('#ffe6b0', {flat: true})} shadow={false} />
        <Glow p={[-1.3, 2.05, 1.65]} s={1.9} op={0.45} />
        {[0, 1, 2].map((i) => (
          <B key={i} p={[-1.05 + i * 0.7, 0.35, 1.5]} s={[0.34, 0.42, 0.3]} m={M(['#d85a6a', '#4a9e57', '#e8a51c'][i])} shadow={false} />
        ))}
      </group>
      {/* table + stools + plates for the parents */}
      <group position={[Z.teman + 1.55, 0, 0.92]}>
        <B p={[0, 0.52, 0]} s={[1.35, 0.07, 0.72]} m={M('#8a6238')} />
        {[[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]].map(([dx, dz], i) => (
          <B key={i} p={[dx, 0.26, dz]} s={[0.07, 0.52, 0.07]} m={M('#6a4a2c')} />
        ))}
        {[-0.32, 0.3].map((dx, i) => (
          <group key={i} position={[dx, 0.56, 0]}>
            <Cy p={[0, 0.03, 0]} s={[0.42, 0.06, 0.42]} m={M('#fdf6e3')} shadow={false} />
            <Sp p={[0, 0.1, 0]} s={[0.3, 0.16, 0.3]} m={M('#ffffff')} shadow={false} />
            <Sp p={[0.14, 0.09, 0.1]} s={[0.16, 0.1, 0.16]} m={M('#d85a3e')} shadow={false} />
          </group>
        ))}
        <Cy p={[0.02, 0.66, -0.2]} s={[0.13, 0.22, 0.13]} m={M('#e88a3e', {flat: true})} shadow={false} />
      </group>
      {[Z.teman + 1.38, Z.teman + 1.84].map((sx, i) => (
        <group key={i} position={[sx, 0, 0.3]}>
          <Cy p={[0, 0.24, 0]} s={[0.46, 0.08, 0.46]} m={M('#c2571b')} />
          <Cy p={[0, 0.12, 0]} s={[0.09, 0.24, 0.09]} m={M('#6a4a2c')} />
        </group>
      ))}
      {/* office selfie photo frame pop */}
      {photoK > 0.01 && (
        <group position={[Z.teman + 0.12, 3.52 + 0.06 * Math.sin(t * 1.9), -0.7]} rotation={[0, 0.08, -0.04]} scale={photoK}>
          <B p={[0, 0, -0.03]} s={[1.72, 1.3, 0.06]} m={M('#ffffff')} />
          <Plane p={[0, 0.06, 0.01]} w={1.52} h={1.02} tex={facade} />
          <Sp p={[-0.34, -0.18, 0.06]} s={[0.34, 0.34, 0.08]} m={M('#f2b234', {flat: true})} shadow={false} />
          <Sp p={[0.3, -0.18, 0.06]} s={[0.34, 0.34, 0.08]} m={M('#3f9a8c', {flat: true})} shadow={false} />
          <Plane p={[0.58, 0.38, 0.06]} w={0.34} h={0.34} tex={heart} />
        </group>
      )}
      {[0, 1, 2].map((i) => {
        const u = ((t * 0.3 + i / 3) % 1);
        return <Plane key={i} p={[Z.teman + 0.55 + i * 0.55, 2.5 + u * 1.15, -0.2]} w={0.3} h={0.3} tex={heart} op={0.9 * (1 - u)} />;
      })}
      <Label p={[Z.teman + 0.1, 4.32, 0.2]} main="SUDAH KERJA!" sub="posting foto di kantor" s={2.65} k={fadeWin(t, 52.9, 56.7)} accent="#7fe8a8" />
    </>
  );
};

// ---------- zone: uang (counting coins) ----------
const UangZone: React.FC<{t: number}> = ({t}) => {
  const note = useMemo(noteTex, []);
  const tilt = 0.16 * Math.sin(t * 0.9) * sm(59.85, 60.6, t);
  return (
    <>
      <KosRoom x={Z.uang} t={t} shot="uang" />
      {/* low table with coins, wallet, notes */}
      <group position={[Z.uang - 0.05, 0, 1.08]}>
        <B p={[0, 0.44, 0]} s={[1.55, 0.08, 0.8]} m={M('#7d5630')} />
        {[[-0.68, -0.3], [0.68, -0.3], [-0.68, 0.3], [0.68, 0.3]].map(([dx, dz], i) => (
          <B key={i} p={[dx, 0.22, dz]} s={[0.08, 0.44, 0.08]} m={M('#5f4023')} />
        ))}
        {/* coin stacks */}
        {[[-0.45, 0.12, 5], [-0.22, -0.14, 3], [0.02, 0.16, 7], [0.26, -0.1, 4]].map(([dx, dz, n], i) => (
          <group key={i} position={[dx, 0.48, dz]}>
            {Array.from({length: n}, (_, k) => (
              <Cy key={k} p={[(k % 2) * 0.012 - 0.006, 0.018 + k * 0.032, 0]} s={[0.17, 0.03, 0.17]}
                m={M(k % 2 ? '#c8ccd8' : '#e8c85a', {flat: true})} shadow={false} />
            ))}
          </group>
        ))}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Cy key={i} p={[-0.55 + i * 0.19, 0.5, 0.3 - (i % 3) * 0.07]} s={[0.15, 0.025, 0.15]}
            m={M(i % 2 ? '#e8c85a' : '#c8ccd8', {flat: true})} shadow={false} />
        ))}
        {/* open wallet + banknote */}
        <group position={[0.52, 0.5, 0.14]} rotation={[0, -0.35, 0]}>
          <B p={[-0.14, 0.02, 0]} s={[0.3, 0.045, 0.42]} m={M('#5a3a22')} r={[0, 0, 0.1]} />
          <B p={[0.14, 0.02, 0]} s={[0.3, 0.045, 0.42]} m={M('#6a4630')} r={[0, 0, -0.1]} />
          <Plane p={[0.1, 0.09, 0]} w={0.44} h={0.22} tex={note} r={[-Math.PI / 2.4, 0, 0.15]} />
        </group>
        <Plane p={[-0.5, 0.52, -0.24]} w={0.46} h={0.23} tex={note} r={[-Math.PI / 2, 0, 0.3]} />
      </group>
      {/* balance scale above the table: plate vs coins */}
      <group position={[Z.uang - 0.05, 2.34, 0.05]}>
        <Cy p={[0, -0.42, 0]} s={[0.07, 0.85, 0.07]} m={M('#8a6a3a')} />
        <Cy p={[0, -0.86, 0]} s={[0.44, 0.07, 0.44]} m={M('#6a4a2c')} />
        <group rotation={[0, 0, tilt]}>
          <B p={[0, 0, 0]} s={[1.75, 0.06, 0.06]} m={M('#a8843e')} />
          {[-1, 1].map((sgn) => (
            <group key={sgn} position={[sgn * 0.82, 0, 0]}>
              <Tube a={[0, 0, 0]} b={[-0.2, -0.42, 0]} r={0.014} m={M('#5a6274')} />
              <Tube a={[0, 0, 0]} b={[0.2, -0.42, 0]} r={0.014} m={M('#5a6274')} />
              <Cy p={[0, -0.46, 0]} s={[0.56, 0.07, 0.56]} m={M('#c8a84e')} />
            </group>
          ))}
          {/* left pan: plate of rice; right pan: coins */}
          <group position={[-0.82, -0.42, 0]}>
            <Sp p={[0, 0.1, 0]} s={[0.42, 0.24, 0.42]} m={M('#ffffff')} shadow={false} />
            <Sp p={[0.16, 0.08, 0.1]} s={[0.2, 0.13, 0.2]} m={M('#d85a3e')} shadow={false} />
          </group>
          <group position={[0.82, -0.42, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <Cy key={i} p={[(i % 2 - 0.5) * 0.2, 0.05 + Math.floor(i / 2) * 0.045, (i % 3 - 1) * 0.1]}
                s={[0.19, 0.04, 0.19]} m={M('#e8c85a', {flat: true})} shadow={false} />
            ))}
          </group>
        </group>
        <Sp p={[0, 0.1, 0]} s={[0.14, 0.14, 0.14]} m={M('#e8c85a', {flat: true})} shadow={false} />
      </group>
      {/* plate of rice on a stool (left) + motorbike in the kos corner (right) */}
      <group position={[Z.uang - 1.05, 0, 0.62]}>
        <Cy p={[0, 0.26, 0]} s={[0.5, 0.08, 0.5]} m={M('#2f7f8c')} />
        <Cy p={[0, 0.13, 0]} s={[0.1, 0.26, 0.1]} m={M('#6a4a2c')} />
        <Cy p={[0, 0.36, 0]} s={[0.62, 0.07, 0.62]} m={M('#fdf6e3')} />
        <Sp p={[0, 0.48, 0]} s={[0.48, 0.3, 0.48]} m={M('#ffffff')} />
        <Sp p={[0.2, 0.44, 0.14]} s={[0.24, 0.16, 0.24]} m={M('#d85a3e')} shadow={false} />
        <Sp p={[-0.18, 0.46, -0.12]} s={[0.2, 0.14, 0.2]} m={M('#e8a51c')} shadow={false} />
        {[0, 1, 2].map((i) => (
          <Sp key={i} p={[0.05 * Math.sin(t * 2.2 + i * 2.1), 0.78 + ((t * 0.35 + i / 3) % 1) * 0.42, 0]}
            s={[0.13, 0.2, 0.13]} m={M('#ffffff', {flat: true})} shadow={false} />
        ))}
      </group>
      <Bike p={[Z.uang + 1.42, 0, 0.18]} ry={-1.05} col="#2a5aa8" />
      <Label p={[Z.uang - 0.74, 2.88, 0.4]} main="MAKAN SIANG?" s={1.3} k={fadeWin(t, 59.85, 63.0)} accent="#ffb85e" />
      <Label p={[Z.uang + 0.76, 2.88, 0.4]} main="ONGKOS LAMARAN?" s={1.42} k={fadeWin(t, 60.7, 63.0)} accent="#7fd4ff" />
      <Label p={[Z.uang - 0.05, 3.42, 0.3]} main="NGITUNG SISA UANG" s={2.15} k={fadeWin(t, ss(10) + 1.4, 59.7)} accent="#ffd94d" />
    </>
  );
};

// ---------- zone: teras (porch night) ----------
const TerasZone: React.FC<{t: number}> = ({t}) => {
  const moon = useMemo(moonTex, []);
  const shootU = cl((t - 68.4) / 1.1);
  return (
    <>
      <Ground x={Z.teras} kind="grass" />
      <KosExterior x={Z.teras} t={t} night />
      <Stars x={Z.teras} />
      <group position={[Z.teras + 2.7, 11.6, -19]}>
        <Glow p={[0, 0, 0]} s={7.5} col="#ffe9b0" op={0.4} />
        <mesh>
          <sphereGeometry args={[1.35, 32, 24]} />
          <meshBasicMaterial map={moon} fog={false} />
        </mesh>
      </group>
      {/* shooting star */}
      {shootU > 0 && shootU < 1 && (
        <group position={[lerp(Z.teras + 2.6, Z.teras - 1.8, shootU), lerp(5.6, 4.1, shootU), -13]}>
          <Sp p={[0, 0, 0]} s={[0.16, 0.16, 0.16]} m={M('#ffffff', {flat: true})} shadow={false} />
          <Glow p={[0.35, 0.14, 0]} s={1.7} col="#cfe4ff" op={0.65 * (1 - shootU)} />
        </group>
      )}
      <Tree x={Z.teras - 3.4} z={-1.4} s={1.05} seed={6} dark />
      <Tree x={Z.teras + 3.7} z={-0.8} s={0.9} seed={12} dark />
      <Bike p={[Z.teras + 2.15, 0, 0.75]} ry={0.35} />
      <LampPost x={Z.teras - 2.9} z={1.6} />
      {/* mug on the bench + sandals */}
      <Cy p={[Z.teras + 0.42, 0.49, 0.18]} s={[0.14, 0.17, 0.14]} m={M('#c23a30')} />
      {[Z.teras - 0.62, Z.teras - 0.36].map((sx, i) => (
        <B key={i} p={[sx, 0.035, 0.78 + i * 0.05]} s={[0.13, 0.045, 0.34]} m={M('#2a5aa8')} r={[0, 0.15 - i * 0.3, 0]} shadow={false} />
      ))}
      {/* fireflies */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Sp key={i} p={[Z.teras - 2.4 + i * 0.95 + 0.3 * Math.sin(t * 0.9 + i * 2.4),
          1.15 + 0.4 * Math.sin(t * 1.3 + i * 1.7), 1.3 + 0.4 * Math.cos(t * 0.7 + i)]}
          s={[0.055, 0.055, 0.055]} m={M('#ffe98a', {flat: true})} shadow={false} />
      ))}
      <Bubble p={[Z.teras - 0.3, 2.78, 0.55]} lines={['aku ini', 'kurang apa sih…']} w={1.85} k={fadeWin(t, 70.65, 72.9)} />
    </>
  );
};

// ---------- zone: pagi (dawn, shower, best shirt, walk out) ----------
const PagiZone: React.FC<{t: number}> = ({t}) => {
  const showerK = sm(ss(13), ss(13) + 0.25, t) * (1 - sm(77.9, 78.15, t));
  const drops = useMemo(() => Array.from({length: 42}, (_, i) => ({
    dx: Math.sin(i * 12.9898) * 0.34, dz: Math.cos(i * 7.233) * 0.3, ph: (i * 0.37) % 1,
  })), []);
  return (
    <>
      <Ground x={Z.pagi} kind="grass" />
      <KosExterior x={Z.pagi} t={t} />
      <HouseFront x={Z.pagi - 7.6} z={-5.5} wall="#c8b490" roof={['#96503c', '#6e3828']} lit={false} s={0.92} />
      <HouseFront x={Z.pagi + 7.9} z={-5.8} wall="#a8c0b8" roof={['#8a4a3a', '#653226']} lit={false} s={0.98} />
      <Tree x={Z.pagi - 3.6} z={-1.2} s={1.0} seed={3} />
      <Tree x={Z.pagi + 3.9} z={-1.5} s={1.1} seed={8} />
      <LampPost x={Z.pagi + 2.9} z={1.5} lit={false} />
      <Bike p={[Z.pagi + 3.2, 0, -0.3]} ry={0.3} col="#2a5aa8" />
      {/* sunrise glow east */}
      <Glow p={[Z.pagi + 9, 3.4, -15]} s={17} col="#ffb070" op={0.55} />
      <Sp p={[Z.pagi + 9, 3.1, -16]} s={[3.4, 3.4, 0.6]} m={M('#ffd9a0', {flat: true})} shadow={false} />
      {/* outdoor shower over Rama's start spot */}
      <group position={[Z.pagi - 0.55, 0, 0.35]}>
        <Tube a={[0, 2.5, -1.25]} b={[0, 2.52, 0]} r={0.035} m={M('#8a94ac')} />
        <Cy p={[0, 2.44, 0]} s={[0.3, 0.09, 0.3]} m={M('#c8ccd8')} />
        <Cy p={[-0.72, 0.3, -0.3]} s={[0.56, 0.6, 0.56]} m={M('#2a5aa8')} />
        <Cy p={[-0.72, 0.62, -0.3]} s={[0.48, 0.05, 0.48]} m={M('#7fb2e8', {flat: true})} shadow={false} />
        <Cy p={[1.02, 0.14, 0.12]} s={[0.26, 0.28, 0.26]} m={M('#d85a6a')} />
        {showerK > 0.01 && drops.map((d, i) => {
          const u = ((t * 1.15 + d.ph) % 1);
          return <Sp key={i} p={[d.dx, 2.38 - u * 2.05, d.dz]} s={[0.045, 0.11, 0.045]}
            m={M('#bfe4ff', {flat: true})} shadow={false} />;
        })}
        {showerK > 0.01 && <Glow p={[0, 1.7, 0.25]} s={1.9} col="#bfe4ff" op={0.3 * showerK} />}
      </group>
      {/* best shirt on the line until he wears it */}
      {t < 78.05 && (
        <group position={[Z.pagi - 2.0, 2.05, 0.58]} rotation={[0.06 * Math.sin(t * 1.6), 0, 0.04 * Math.sin(t * 1.3)]}>
          <B p={[0, -0.34, 0]} s={[0.56, 0.68, 0.04]} m={M('#f6f0e0')} shadow={false} />
          <B p={[-0.36, -0.18, 0]} s={[0.17, 0.36, 0.04]} m={M('#f6f0e0')} r={[0, 0, 0.45]} shadow={false} />
          <B p={[0.36, -0.18, 0]} s={[0.17, 0.36, 0.04]} m={M('#f6f0e0')} r={[0, 0, -0.45]} shadow={false} />
          <B p={[0, -0.34, 0.03]} s={[0.045, 0.6, 0.02]} m={M('#c8b490')} shadow={false} />
          <Glow p={[0, -0.34, 0.3]} s={1.25} col="#ffe9b0" op={0.4} />
        </group>
      )}
      {/* application folder in hand while walking */}
      {t >= 79.7 && (
        <group position={[pagiX(t) + 0.38, 0.78 + 0.03 * Math.sin(t * 7), 0.46]} rotation={[0, 0.15, -0.12]}>
          <B p={[0, 0, 0]} s={[0.42, 0.56, 0.06]} m={M('#c8a878')} />
          <B p={[0, 0.08, 0.04]} s={[0.34, 0.26, 0.02]} m={M('#fdf6e3')} shadow={false} />
          <B p={[0, 0.16, 0.06]} s={[0.3, 0.05, 0.01]} m={M('#2a5aa8', {flat: true})} shadow={false} />
          <B p={[0, 0.05, 0.06]} s={[0.34, 0.04, 0.01]} m={M('#8a94ac')} shadow={false} />
        </group>
      )}
      <Label p={[Z.pagi - 0.35, 3.18, 0.35]} main="BANGUN LAGI" s={2.0} k={fadeWin(t, 75.3, 76.7)} accent="#ffd94d" />
      <Label p={[Z.pagi + 0.55, 3.18, 0.35]} main="KEMEJA TERBAIKNYA" s={2.25} k={fadeWin(t, 78.1, 80.15)} accent="#ffe9b0" />
      <Label p={[Z.pagi + 1.15, 3.18, 0.35]} main="KIRIM LAMARAN LAGI" s={2.25} k={fadeWin(t, 80.45, 82.6)} accent="#7fd4ff" />
    </>
  );
};

// ---------- zone: pintu (tekad + dewasa) ----------
const PintuZone: React.FC<{t: number; shot: string}> = ({t, shot}) => {
  const stamp = useMemo(() => stampTex('DITOLAK'), []);
  const tutup = useMemo(() => signTex('TUTUP', '#4a3f38', '#e8dcc8'), []);
  const lowongan = useMemo(() => posterTex('LOWONGAN', 'kirim CV kamu!', '#2a5aa8', '#eaf2ff'), []);
  const doors = [-2.85, -1.5, -0.15, 1.05, 2.45];
  const stampAt = [83.7, 85.3, 86.9, 999, 96.6];
  const litK = sm(ss(16) - 0.1, ss(16) + 0.9, t);
  return (
    <>
      <Ground x={Z.pintu} kind="tile" />
      <group position={[Z.pintu, 0, 0]}>
        <B p={[0, 1.95, -1.72]} s={[11.5, 3.9, 0.22]} m={wallMat('#cfc4ae')} />
        <B p={[0, 0.16, -1.58]} s={[11.5, 0.32, 0.06]} m={M('#7a6a52')} shadow={false} />
        <B p={[0, 3.98, -1.1]} s={[11.5, 0.24, 1.5]} m={M('#8a7a5c')} shadow={false} />
        {/* hanging corridor lamps */}
        {[-3.4, -0.7, 2.0].map((dx, i) => (
          <group key={i} position={[dx, 0, -0.55]}>
            <Cy p={[0, 3.62, 0]} s={[0.03, 0.55, 0.03]} m={M('#2c2f3a')} shadow={false} />
            <Co p={[0, 3.3, 0]} s={[0.46, 0.3, 0.46]} m={M('#2c6e5a')} />
            <Sp p={[0, 3.17, 0]} s={[0.14, 0.14, 0.14]} m={M('#ffe6b0', {flat: true})} shadow={false} />
            <Glow p={[0, 3.17, 0.15]} s={1.55} op={0.4} />
          </group>
        ))}
        {/* job posters between doors */}
        {[-2.18, 0.45, 1.78].map((dx, i) => (
          <group key={i} position={[dx, 2.35, -1.58]} rotation={[0, 0, (i - 1) * 0.045]}>
            <Plane p={[0, 0, 0]} w={0.62} h={0.83} tex={lowongan} basic={false} />
          </group>
        ))}
        {doors.map((dx, i) => {
          const isLit = i === 3;
          return (
            <group key={i} position={[dx, 0, -1.58]}>
              <B p={[0, 1.22, 0]} s={[1.12, 2.5, 0.14]} m={M('#5a4632')} />
              {isLit ? (
                <>
                  {/* doorway glow + ajar door */}
                  <B p={[0, 1.18, 0.045]} s={[0.94, 2.36, 0.04]} m={M(litK > 0.05 ? '#ffd98a' : '#6a5a48', {flat: true})} shadow={false} />
                  <group position={[-0.47, 0, 0.1]} rotation={[0, -0.85 * litK, 0]}>
                    <B p={[0.47, 1.18, 0]} s={[0.94, 2.36, 0.07]} m={M('#7d4e30')} />
                    <B p={[0.47, 1.72, 0.05]} s={[0.62, 0.8, 0.03]} m={M('#6a4028')} shadow={false} />
                    <Sp p={[0.8, 1.15, 0.09]} s={[0.09, 0.09, 0.09]} m={M('#e8c85a', {flat: true})} shadow={false} />
                  </group>
                  {litK > 0.03 && (
                    <>
                      <Glow p={[0, 1.5, 0.55]} s={3.4 * litK + 0.4} col="#ffca7a" op={0.62 * litK} />
                      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.15, 0.025, 0.95]} scale={[0.85, 1.7, 1]} renderOrder={2}>
                        <circleGeometry args={[0.85, 24]} />
                        <meshBasicMaterial map={glow()} color="#ffbe62" transparent opacity={0.5 * litK} depthWrite={false} blending={THREE.AdditiveBlending} />
                      </mesh>
                    </>
                  )}
                </>
              ) : (
                <>
                  <B p={[0, 1.18, 0.05]} s={[0.94, 2.36, 0.08]} m={M(i % 2 ? '#6a5a48' : '#5f5040')} />
                  <B p={[0, 1.74, 0.1]} s={[0.62, 0.82, 0.03]} m={M('#4f4234')} shadow={false} />
                  <B p={[0, 0.66, 0.1]} s={[0.62, 0.72, 0.03]} m={M('#4f4234')} shadow={false} />
                  <Sp p={[0.34, 1.15, 0.13]} s={[0.085, 0.085, 0.085]} m={M('#a8aebc', {flat: true})} shadow={false} />
                  <Plane p={[0, 2.02, 0.13]} w={0.66} h={0.3} tex={tutup} r={[0, 0, (i % 2 ? -1 : 1) * 0.05]} />
                  {t > stampAt[i] && (
                    <Plane p={[0, 1.28, 0.16]} w={1.25 * popK(t, stampAt[i])} h={0.54 * popK(t, stampAt[i])} tex={stamp} />
                  )}
                </>
              )}
              <B p={[0, 0.05, 0.32]} s={[1.25, 0.1, 0.62]} m={M('#8a8a98')} shadow={false} />
            </group>
          );
        })}
        {/* potted plants + waiting bench */}
        {[-3.7, 3.35].map((dx, i) => (
          <group key={i} position={[dx, 0, -1.05]}>
            <Cy p={[0, 0.28, 0]} s={[0.52, 0.56, 0.52]} m={M('#b8543e')} />
            <Sp p={[0, 0.85, 0]} s={[0.85, 0.75, 0.8]} m={M('#3f9658')} />
          </group>
        ))}
        <group position={[-3.55, 0, 0.35]}>
          <B p={[0, 0.46, 0]} s={[1.5, 0.08, 0.48]} m={M('#8a6238')} />
          {[-0.62, 0.62].map((dx) => <B key={dx} p={[dx, 0.23, 0]} s={[0.09, 0.46, 0.42]} m={M('#6a4a2c')} />)}
        </group>
      </group>
      {/* folder in hand */}
      <group position={[(shot === 'tekad' ? tekadX(t) : dewasaX(t)) + 0.38, 0.78 + 0.03 * Math.sin(t * 7), 0.44]} rotation={[0, 0.15, -0.12]}>
        <B p={[0, 0, 0]} s={[0.42, 0.56, 0.06]} m={M('#c8a878')} />
        <B p={[0, 0.08, 0.04]} s={[0.34, 0.26, 0.02]} m={M('#fdf6e3')} shadow={false} />
        <B p={[0, 0.16, 0.06]} s={[0.3, 0.05, 0.01]} m={M('#2a5aa8', {flat: true})} shadow={false} />
      </group>
      {shot === 'tekad' && (
        <Label p={[Z.pintu - 0.45, 3.5, 0.3]} main="BERHENTI LEBIH MENAKUTKAN" sub="daripada ditolak lagi" s={2.3} k={fadeWin(t, 85.1, 88.4)} accent="#ffd94d" />
      )}
      {shot === 'dewasa' && (
        <>
          <Label p={[Z.pintu + 0.55, 3.55, 0.3]} main="DEWASA YANG SEBENARNYA" s={2.55} k={fadeWin(t, 89.9, 92.2)} accent="#ffe9b0" />
          <Label p={[Z.pintu + 1.05, 3.55, 0.3]} main="TETAP JALAN" sub="walau pintunya belum kebuka" s={2.4} k={fadeWin(t, 94.35, 98.2)} accent="#7fe8a8" />
        </>
      )}
    </>
  );
};

// ---------- zone: penutup (sunrise) ----------
const PenutupZone: React.FC<{t: number}> = ({t}) => {
  const heart = useMemo(heartTex, []);
  return (
    <>
      <Ground x={Z.sunrise} kind="grass" />
      {/* far mountains + sunrise */}
      {[[-13, -30, 9, 7.5], [-3, -34, 12, 9.5], [8, -31, 10, 8], [17, -33, 11, 9]].map(([dx, dz, w, h], i) => (
        <Co key={i} p={[Z.sunrise + dx, h / 2 - 0.5, dz]} s={[w, h, w * 0.55]} m={M(i % 2 ? '#5a6aa8' : '#4a5c96')} shadow={false} />
      ))}
      <Glow p={[Z.sunrise + 5.2, 3.1, -19]} s={24} col="#ffb070" op={0.62} />
      <Sp p={[Z.sunrise + 5.2, 2.85, -20]} s={[4.6, 4.6, 0.7]} m={M('#ffd9a0', {flat: true})} shadow={false} />
      <Sp p={[Z.sunrise + 5.2, 2.85, -19.6]} s={[3.5, 3.5, 0.7]} m={M('#fff0c8', {flat: true})} shadow={false} />
      {/* pink dawn clouds */}
      {[[-7.5, 6.8, -24, 5.5], [0.5, 8.1, -27, 7], [9.5, 7.2, -25, 6], [-13, 8.6, -28, 6.5]].map(([dx, dy, dz, s], i) => (
        <group key={i} position={[Z.sunrise + dx + 0.22 * Math.sin(t * 0.24 + i * 2), dy, dz]}>
          <Sp p={[0, 0, 0]} s={[s, s * 0.26, s * 0.4]} m={M('#f2b8c8')} shadow={false} />
          <Sp p={[s * 0.3, s * 0.08, 0]} s={[s * 0.62, s * 0.22, s * 0.34]} m={M('#f8ccd4')} shadow={false} />
          <Sp p={[-s * 0.32, s * 0.06, 0]} s={[s * 0.55, s * 0.2, s * 0.3]} m={M('#eaa8bc')} shadow={false} />
        </group>
      ))}
      <HouseFront x={Z.sunrise - 6.4} z={-5.6} wall="#d8c8a8" roof={['#b85a38', '#8a3f26']} lit />
      <HouseFront x={Z.sunrise + 6.9} z={-6.0} wall="#b8c8d8" roof={['#96503c', '#6e3828']} lit s={1.05} />
      <HouseFront x={Z.sunrise - 2.6} z={-8.6} w={6.2} wall="#c0d0a8" roof={['#8a5a34', '#64401f']} lit s={1.12} />
      <Tree x={Z.sunrise - 3.5} z={-1.5} s={1.05} seed={5} />
      <Tree x={Z.sunrise + 4.7} z={-2.7} s={0.95} seed={10} />
      <Tree x={Z.sunrise - 5.6} z={0.4} s={0.85} seed={14} />
      <LampPost x={Z.sunrise - 2.6} z={1.55} lit={false} />
      <Bike p={[Z.sunrise - 2.35, 0, 0.78]} ry={0.32} />
      {/* birds */}
      {[0, 1, 2, 3].map((i) => {
        const bx = Z.sunrise - 4.5 + ((t * 0.55 + i * 1.7) % 11);
        const by = 5.4 + i * 0.42 + 0.16 * Math.sin(t * 2.6 + i * 1.9);
        const flap = 0.5 * Math.sin(t * 9 + i * 2.2);
        return (
          <group key={i} position={[bx, by, -11 - i * 1.4]}>
            <Tube a={[0, 0, 0]} b={[-0.34, 0.14 + flap * 0.16, 0]} r={0.028} m={M('#2c3248')} />
            <Tube a={[0, 0, 0]} b={[0.34, 0.14 + flap * 0.16, 0]} r={0.028} m={M('#2c3248')} />
          </group>
        );
      })}
      {/* folder until the wave */}
      {t < 100.55 && (
        <group position={[sunriseX(t) + 0.38, 0.78 + 0.03 * Math.sin(t * 7), 0.44]} rotation={[0, 0.15, -0.12]}>
          <B p={[0, 0, 0]} s={[0.42, 0.56, 0.06]} m={M('#c8a878')} />
          <B p={[0, 0.08, 0.04]} s={[0.34, 0.26, 0.02]} m={M('#fdf6e3')} shadow={false} />
          <B p={[0, 0.16, 0.06]} s={[0.3, 0.05, 0.01]} m={M('#2a5aa8', {flat: true})} shadow={false} />
        </group>
      )}
      {[0, 1, 2].map((i) => {
        const u = ((t * 0.32 + i / 3) % 1);
        return <Plane key={i} p={[Z.sunrise + 0.9 + i * 0.6, 2.3 + u * 1.2, 0.1]} w={0.32} h={0.32} tex={heart} op={0.9 * (1 - u) * sm(99.8, 100.3, t)} />;
      })}
      <Label p={[Z.sunrise + 0.35, 2.92, 0.2]} main="KAYAK BANYAK DARI KITA" s={2.75} k={sm(99.85, 100.35, t)} accent="#ffd94d" />
    </>
  );
};

// ---------- watermark + assembly ----------
const Watermark: React.FC<{cam: THREE.Vector3}> = ({cam}) => {
  const tex = useMemo(() => canvasTex(512, 110, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = '900 62px "Arial Black", Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(10,12,30,.85)'; g.lineWidth = 10;
    g.strokeText('ruang kertas', w / 2, h / 2);
    g.fillStyle = 'rgba(255,255,255,.92)';
    g.fillText('ruang kertas', w / 2, h / 2);
  }), []);
  const fwd = new THREE.Vector3(0, -0.04, -1).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const p = cam.clone().addScaledVector(fwd, 12).addScaledVector(right, -2.5).addScaledVector(up, -4.95);
  return (
    <sprite ref={fxRef} frustumCulled={false} position={p} scale={[2.5, 0.54, 1]} renderOrder={9}>
      <spriteMaterial map={tex} transparent opacity={0.55} depthWrite={false} fog={false} />
    </sprite>
  );
};

const ZONE_X: Record<string, number> = {
  bangun: Z.kos, nganggur: Z.kos, hp: Z.hp, lamaran: Z.lamaran, ibu: Z.ibu,
  teman: Z.teman, uang: Z.uang, teras: Z.teras, pagi: Z.pagi,
  tekad: Z.pintu, dewasa: Z.pintu, penutup: Z.sunrise,
};

export const SetBefore: React.FC<Props> = ({f, cam}) => {
  const t = f / 30;
  const shot = shotAt(f).name;
  const zx = ZONE_X[shot] ?? 0;
  const interior = ['bangun', 'nganggur', 'hp', 'lamaran', 'ibu', 'uang'].includes(shot);
  return (
    <>
      {(shot === 'bangun' || shot === 'nganggur') && <KosZone t={t} shot={shot} />}
      {shot === 'hp' && <HpZone t={t} />}
      {shot === 'lamaran' && <LamaranZone t={t} />}
      {shot === 'ibu' && <IbuZone t={t} />}
      {shot === 'teman' && <TemanZone t={t} />}
      {shot === 'uang' && <UangZone t={t} />}
      {shot === 'teras' && <TerasZone t={t} />}
      {shot === 'pagi' && <PagiZone t={t} />}
      {(shot === 'tekad' || shot === 'dewasa') && <PintuZone t={t} shot={shot} />}
      {shot === 'penutup' && <PenutupZone t={t} />}
      {interior && (
        <pointLight position={[zx + 0.4, 2.5, 2.1]} intensity={3.6} distance={11} decay={1.7} color="#ffb060" />
      )}
      {shot === 'teras' && (
        <pointLight position={[Z.teras - 1.2, 2.5, 0.9]} intensity={5.5} distance={11} decay={1.7} color="#ffb060" />
      )}
      {shot === 'dewasa' && (
        <pointLight position={[Z.pintu + 1.05, 1.9, 0.4]} intensity={9 * sm(ss(16), ss(16) + 1, t) + 1.5} distance={9} decay={1.7} color="#ffca7a" />
      )}
      <Watermark cam={cam} />
    </>
  );
};
export const SetAfter: React.FC<Props> = () => null;
