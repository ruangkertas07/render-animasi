// JAPAN45 map cards: a paper map lying on a wooden drafting table (seen top-down), redrawn per frame from its state.
//  kind 'japan': SW Japan (Kyushu, Shikoku, west Honshu), Nagasaki + Hiroshima, the railway line drawn progressively with a
//               train icon, mushroom icons that pop, a label.
//  kind 'hiro' / 'naga': the city plan with the blast star, HIS dot, the dashed 3 km ring + line, a walking man + "30 MIN".
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {toon} from '../stormtown/ink';
import {EN, JP, JPS} from './tex';
import type {V3} from '../../core/clock';

export const MAP_W = 2.0, MAP_H = 3.0;   // metres on the table (portrait)
const CW = 1024, CH = 1536;
const LON0 = 129.3, LON1 = 133.5, LAT0 = 31.0, LAT1 = 35.6;
const P = (lon: number, lat: number): [number, number] => [(lon - LON0) / (LON1 - LON0) * CW, (LAT1 - lat) / (LAT1 - LAT0) * CH];
const KYUSHU: [number, number][] = [[130.4, 33.6], [130.9, 33.95], [131.05, 33.85], [131.4, 33.55], [131.9, 33.2], [131.8, 32.9], [131.7, 32.55], [131.5, 31.95], [131.35, 31.4], [131.0, 31.3], [130.75, 31.0], [130.6, 31.2], [130.3, 31.25], [130.15, 31.6], [130.2, 31.85], [130.45, 32.15], [130.2, 32.35], [130.0, 32.2], [129.95, 32.45], [130.4, 32.6], [130.5, 32.95], [130.2, 32.95], [130.3, 32.7], [130.1, 32.6], [129.95, 32.6], [129.8, 32.7], [129.72, 32.95], [129.6, 33.15], [129.75, 33.35], [130.0, 33.45], [130.2, 33.55]];
const HONSHU: [number, number][] = [[130.9, 34.0], [130.85, 34.3], [131.1, 34.45], [131.4, 34.6], [131.75, 34.7], [132.0, 34.9], [132.35, 35.1], [132.7, 35.35], [133.1, 35.55], [133.6, 35.6], [133.6, 34.5], [133.2, 34.42], [132.9, 34.3], [132.6, 34.25], [132.46, 34.32], [132.3, 34.2], [132.2, 34.05], [131.9, 34.0], [131.6, 34.0], [131.3, 33.93], [131.05, 33.98]];
const SHIKOKU: [number, number][] = [[132.0, 33.35], [132.35, 33.75], [132.7, 33.95], [133.0, 34.05], [133.6, 34.1], [133.6, 33.4], [133.2, 33.2], [133.0, 32.75], [132.75, 32.8], [132.5, 33.0], [132.35, 33.2]];
export const NAGA_LL: [number, number] = [129.87, 32.75], HIRO_LL: [number, number] = [132.46, 34.39];
const RAIL: [number, number][] = [NAGA_LL, [130.0, 32.95], [130.15, 33.15], [130.4, 33.35], [130.45, 33.58], [130.8, 33.88], [130.95, 33.97], [131.3, 34.02], [131.7, 34.05], [132.0, 34.1], [132.25, 34.25], HIRO_LL];

export type MapState = {
  kind: 'japan' | 'hiro' | 'naga';
  line?: number; lineFrom?: 'naga' | 'hiro'; train?: boolean;   // railway drawn 0..1 starting at lineFrom, train icon at the head
  cloudH?: number; cloudN?: number;                              // mushroom icons pop 0..1
  label?: string; labelK?: number;                               // e.g. '3 MONTHS'
  ring?: number; walk?: number; walkLabel?: number; dotK?: number; labelFade?: number; // city maps: ring drawn 0..1, walking man 0..1 along the line, '30 MIN' alpha
};
const cl = (x: number) => Math.min(1, Math.max(0, x));
const INK = '#2a1e2a';
function polyPath(g: CanvasRenderingContext2D, pts: [number, number][]) { g.beginPath(); pts.forEach(([lo, la], i) => { const [x, y] = P(lo, la); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); }
function paper(g: CanvasRenderingContext2D, sea = '#b8d4e8') {
  g.fillStyle = sea; g.fillRect(0, 0, CW, CH);   /* v11 (twobombs): no light paper margin - the sea runs to the edge, so no paper edge reads in a wide map frame */
  g.strokeStyle = 'rgba(60,90,140,.18)'; g.lineWidth = 2; for (let x = 28; x < CW; x += 96) { g.beginPath(); g.moveTo(x, 28); g.lineTo(x, CH - 28); g.stroke(); } for (let y = 28; y < CH; y += 96) { g.beginPath(); g.moveTo(28, y); g.lineTo(CW - 28, y); g.stroke(); }
}
function mushroom(g: CanvasRenderingContext2D, x: number, y: number, k: number, s = 1) {
  if (k <= 0) return; const sc = s * (k < 1 ? 0.3 + 0.7 * Math.sin(k * Math.PI / 2) * (1 + 0.15 * Math.sin(k * Math.PI)) : 1);
  g.save(); g.translate(x, y); g.scale(sc, sc);
  g.fillStyle = '#f6ead8'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-14, 0); g.lineTo(-10, -70); g.lineTo(10, -70); g.lineTo(14, 0); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); for (const [cx, cy, r] of [[-38, -88, 26], [-14, -104, 30], [16, -102, 30], [40, -86, 26], [0, -80, 34]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 7); } g.fill();
  g.beginPath(); for (const [cx, cy, r] of [[-38, -88, 26], [-14, -104, 30], [16, -102, 30], [40, -86, 26]]) { g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, 7); } g.stroke();
  g.fillStyle = '#f6ead8'; g.beginPath(); g.ellipse(0, -80, 58, 22, 0, 0, 7); g.fill();
  g.fillStyle = '#ff8a3a'; g.beginPath(); g.ellipse(0, -66, 40, 10, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(200,48,44,.9)'; g.beginPath(); g.ellipse(0, 0, 30, 9, 0, 0, 7); g.fill();
  g.restore();
}
function trainIcon(g: CanvasRenderingContext2D, x: number, y: number, a: number) {
  g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#1e1a24'; g.strokeStyle = '#fff'; g.lineWidth = 4;
  g.beginPath(); g.roundRect(-34, -18, 52, 36, 6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(18, -14, 20, 28, 4); g.fill(); g.stroke();
  g.fillStyle = '#c8302c'; g.fillRect(-26, -6, 36, 12); g.restore();
}
function walker(g: CanvasRenderingContext2D, x: number, y: number, ph: number) {
  g.save(); g.translate(x, y); g.strokeStyle = '#1e1a24'; g.fillStyle = '#1e1a24'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.arc(0, -62, 13, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, -48); g.lineTo(0, -18); g.stroke();
  const s = Math.sin(ph) * 0.6; g.beginPath(); g.moveTo(0, -18); g.lineTo(Math.sin(s) * 22, 8); g.moveTo(0, -18); g.lineTo(-Math.sin(s) * 22, 8); g.stroke();
  g.beginPath(); g.moveTo(0, -42); g.lineTo(-Math.sin(s) * 18, -22); g.moveTo(0, -42); g.lineTo(Math.sin(s) * 18, -22); g.stroke();
  g.restore();
}
function label(g: CanvasRenderingContext2D, txt: string, x: number, y: number, size: number, k = 1, bg = '#c8302c', fg = '#fff') {
  if (k <= 0) return; g.save(); g.globalAlpha = cl(k * 1.5); g.translate(x, y); const s = 0.6 + 0.4 * cl(k * 1.2); g.scale(s, s);
  g.font = `900 ${size}px ${EN}`; const w = g.measureText(txt).width + size * 0.8; g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -size * 0.75, w, size * 1.5, size * 0.3); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, size * 0.05); g.restore();
}
function cityDot(g: CanvasRenderingContext2D, x: number, y: number, jp: string, en: string, right = true) {
  g.fillStyle = '#c8302c'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.textBaseline = 'middle'; g.textAlign = right ? 'left' : 'right'; const dx = right ? 30 : -30;
  g.font = `bold 46px ${JP}`; g.fillText(jp, x + dx, y - 26); g.font = `900 40px ${EN}`; g.fillText(en, x + dx, y + 22);
}
function drawJapan(g: CanvasRenderingContext2D, s: MapState) {
  paper(g);
  for (const poly of [KYUSHU, HONSHU, SHIKOKU]) { polyPath(g, poly); g.fillStyle = '#e8dcb0'; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }
  // relief hatching (mountains) + region names
  g.fillStyle = 'rgba(110,140,80,.35)'; for (const [lo, la, r] of [[130.9, 32.5, 70], [131.2, 32.0, 60], [132.6, 34.7, 70], [133.1, 35.0, 60], [133.0, 33.6, 60]]) { const [x, y] = P(lo, la); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(42,30,42,.55)'; g.font = `bold 54px ${JP}`; g.textAlign = 'center';
  for (const [t, lo, la] of [['九州', 130.85, 31.6], ['本州', 132.9, 34.9], ['四国', 133.05, 33.55]] as [string, number, number][]) { const [x, y] = P(lo, la); g.fillText(t, x, y); }
  g.font = `bold 40px ${JPS}`; g.fillStyle = 'rgba(42,60,110,.6)'; g.fillText('日本 1945', 640, 1440);
  // railway: draw progressively from the chosen end
  const L = s.line ?? 0;
  if (L > 0) {
    const pts = (s.lineFrom === 'hiro' ? [...RAIL].reverse() : RAIL).map(([lo, la]) => P(lo, la));
    const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = seg.reduce((a, b) => a + b, 0); let d = L * tot;
    g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round';
    const path = () => { g.beginPath(); g.moveTo(...pts[0]); let left = d; let head = pts[0], ang = 0; for (let i = 0; i < seg.length; i++) { if (left <= 0) break; const k = Math.min(1, left / seg[i]); head = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; ang = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); g.lineTo(...head); left -= seg[i]; } return {head, ang}; };
    path(); g.stroke(); g.strokeStyle = '#c8302c'; g.lineWidth = 12; g.setLineDash([30, 16]); const {head, ang} = path(); g.stroke(); g.setLineDash([]);
    if (s.train && L < 1.0001) trainIcon(g, head[0], head[1], ang);
  }
  const [nx, ny] = P(...NAGA_LL), [hx, hy] = P(...HIRO_LL);
  cityDot(g, hx, hy, '広島', 'HIROSHIMA', false); cityDot(g, nx, ny, '長崎', 'NAGASAKI', true);
  mushroom(g, hx, hy - 10, s.cloudH ?? 0, 1.25); mushroom(g, nx, ny - 10, s.cloudN ?? 0, 1.25);
  if (s.label) label(g, s.label, hx - 60, hy + 150, 64, s.labelK ?? 1);
}
// ---- city plans (1 px ~ 7.8 m: 3 km = 384 px) ----
const KM = 128;
function drawCity(g: CanvasRenderingContext2D, s: MapState) {
  const hiro = s.kind === 'hiro';
  paper(g, '#e8dcb8');
  const C: [number, number] = hiro ? [560, 560] : [520, 470], D: [number, number] = hiro ? [C[0] - 3 * KM * 0.62, C[1] + 3 * KM * 0.78] : [C[0] + 40, C[1] + 3 * KM];
  g.save(); g.beginPath(); g.rect(28, 28, CW - 56, CH - 56); g.clip();
  if (hiro) {   // delta: sea at the bottom, 6 river branches fanning out of the north
    g.fillStyle = '#9cc4e4'; g.beginPath(); g.moveTo(0, 1180); g.bezierCurveTo(300, 1120, 700, 1240, 1024, 1150); g.lineTo(1024, 1536); g.lineTo(0, 1536); g.fill();
    g.strokeStyle = '#9cc4e4'; g.lineCap = 'round';
    for (const [x0, x1, w] of [[600, 120, 34], [610, 330, 30], [620, 520, 30], [640, 700, 28], [660, 880, 30], [700, 1000, 26]]) { g.lineWidth = w; g.beginPath(); g.moveTo(640, 0); g.bezierCurveTo(x0, 300, (x0 + x1) / 2, 700, x1, 1200); g.stroke(); }
  } else {      // Nagasaki: long harbour from the SW + Urakami river north, hills both sides
    g.fillStyle = 'rgba(110,150,80,.45)'; for (const [x, y, r] of [[180, 400, 220], [880, 420, 230], [150, 1000, 240], [900, 1050, 240], [520, 140, 160]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = '#9cc4e4'; g.beginPath(); g.moveTo(0, 1536); g.lineTo(0, 1300); g.bezierCurveTo(300, 1150, 460, 1000, 520, 860); g.bezierCurveTo(560, 760, 600, 760, 640, 860); g.bezierCurveTo(620, 1050, 400, 1300, 330, 1536); g.fill();
    g.strokeStyle = '#9cc4e4'; g.lineWidth = 22; g.beginPath(); g.moveTo(560, 800); g.bezierCurveTo(530, 600, 520, 400, 500, 60); g.stroke();
  }
  // streets: grid blocks with ink edges
  g.strokeStyle = 'rgba(42,30,42,.35)'; g.lineWidth = 3;
  for (let x = 60; x < CW; x += 58) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 30, CH - 40); g.stroke(); }
  for (let y = 60; y < CH; y += 52) { g.beginPath(); g.moveTo(40, y); g.lineTo(CW - 40, y + 20); g.stroke(); }
  g.fillStyle = 'rgba(160,110,80,.16)'; for (let x = 60; x < CW; x += 58) for (let y = 60; y < CH; y += 52) if ((x * 7 + y * 3) % 5 < 3) g.fillRect(x + 6, y + 8, 40, 32);
  g.restore();
  // 3 km ring + line
  const R = 3 * KM, ring = s.ring ?? 1;
  g.save(); g.setLineDash([26, 18]); g.strokeStyle = '#c8302c'; g.lineWidth = 10; g.beginPath(); g.arc(C[0], C[1], R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ring); g.stroke(); g.restore();
  // blast star
  g.save(); g.translate(C[0], C[1]); g.fillStyle = '#ff7a2a'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath();
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 40 : 92; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff4c0'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.restore();
  // line from blast to him, "3 KM"
  const lk = Math.min(1, ring * 1.4);
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(...C); g.lineTo(C[0] + (D[0] - C[0]) * lk, C[1] + (D[1] - C[1]) * lk); g.stroke();
  // his dot (blue, pulsing ring)
  const dk = s.dotK ?? 1;
  g.fillStyle = '#2f6fd0'; g.strokeStyle = '#fff'; g.lineWidth = 8; g.beginPath(); g.arc(D[0], D[1], 26 * dk, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(47,111,208,.6)'; g.lineWidth = 6; g.beginPath(); g.arc(D[0], D[1], 46 * dk, 0, 7); g.stroke();
  const lf = s.labelFade ?? 1; g.globalAlpha = lf; g.fillStyle = INK; g.font = `900 42px ${EN}`; g.textAlign = hiro ? 'right' : 'left'; g.fillText(hiro ? 'HIM' : 'OFFICE', D[0] + (hiro ? -60 : 60), D[1] + 14);
  const mx = (C[0] + D[0]) / 2, my = (C[1] + D[1]) / 2;
  g.globalAlpha = 1; label(g, '3 KM', mx + (hiro ? 110 : 120), my - 10, 70, cl(ring * 1.6 - 0.4) * lf);   /* v11: labelFade fades labels before a push-through crosses them */
  // walking man along the line + 30 MIN
  const wk = s.walk ?? 0;
  if (wk > 0) { const x = D[0] + (C[0] - D[0]) * wk * 0.92, y = D[1] + (C[1] - D[1]) * wk * 0.92; walker(g, x - 50, y, wk * 40); }
  label(g, '30 MIN WALK', D[0] + (hiro ? 170 : -40), D[1] + 150, 56, s.walkLabel ?? 0, '#2f6fd0');
  g.fillStyle = 'rgba(42,30,42,.7)'; g.font = `bold 58px ${JP}`; g.textAlign = 'center'; g.fillText(hiro ? '広島' : '長崎', 860, 130); g.font = `900 40px ${EN}`; g.fillText(hiro ? 'HIROSHIMA' : 'NAGASAKI', 840, 184);
}

/** the map on its table. origin = table top centre (map centre); map long side along -z (screen-up for a camera looking down with up = -z) */
export const MapTable: React.FC<{p: V3; s: MapState}> = ({p, s}) => {
  const g = useMemo(() => {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH; const ctx = c.getContext('2d')!;
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const grp = new THREE.Group();
    const mapM = new THREE.MeshToonMaterial({map: tex});
    const mapMesh = new THREE.Mesh(new THREE.PlaneGeometry(MAP_W, MAP_H).rotateX(-Math.PI / 2), mapM); mapMesh.position.y = 0.006; mapMesh.receiveShadow = true; grp.add(mapMesh);
    const wood = toon('j45tablesea', {color: '#b8d4e8'});   /* v12 (twobombs): the table under the map is sea-coloured - no band at the frame edge */
    const top = new THREE.Mesh(new THREE.BoxGeometry(MAP_W + 1.6, 0.08, MAP_H + 1.4), wood); top.position.y = -0.04; top.receiveShadow = true; grp.add(top);
    const add = (geo: THREE.BufferGeometry, col: string, pos: V3, rot: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(geo, toon('j45mp' + col, {color: col})); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; grp.add(m); };
    void add;   /* v7: pencil, ruler, cup, papers and pins removed - they read as a dark blob / dot in every map whip */
    grp.traverse((o) => { o.frustumCulled = false; });
    return {c, ctx, tex, grp, key: ''};
  }, []);
  const key = JSON.stringify(s);
  if (key !== g.key) { g.key = key; g.ctx.clearRect(0, 0, CW, CH); if (s.kind === 'japan') drawJapan(g.ctx, s); else drawCity(g.ctx, s); g.tex.needsUpdate = true; }
  return <primitive object={g.grp} position={p} />;
};
/** map-pixel -> world offset from the table centre (for camera aim) */
export const mapPt = (lon: number, lat: number): [number, number] => { const [x, y] = P(lon, lat); return [(x / CW - 0.5) * MAP_W, (y / CH - 0.5) * MAP_H]; };
export const mapPx = (x: number, y: number): [number, number] => [(x / CW - 0.5) * MAP_W, (y / CH - 0.5) * MAP_H];
