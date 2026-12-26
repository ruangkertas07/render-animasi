// BULAN set: a detailed 3D village street at night (houses with lit windows and
// tiled roofs, lamps, trees, power lines, mountains, stars, big cratered moon),
// a detailed motorbike the rig rider sits on, and the two diagram set-pieces.
// Real parallax: the camera tracks the bike, near trees stream past fast,
// houses slower, mountains barely, and the moon (fixed world direction,
// camera-relative position) does not move in frame at all.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LOOK_RAMP} from '../../engine/look/look';
import {LAYER_FX} from '../../engine/look/post';
const fxRef = (o: THREE.Object3D | null) => { if (o) o.layers.set(LAYER_FX); };
import {shotAt} from '../../engine/core/clock';
import type {Stage} from './stage';
import {bikeAt, GHOST, MOON_DIR, EARTH, EARTH_R, DIA_MOON, DIA_MOON_R, HOME, INT_X, STOP_SIGN, ss, sm, cl, lerp, type Bike} from './geo';
import type {V3} from '../../engine/core/clock';

export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'bulan/voice.mp3', bed: null};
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
const GHOST_MAT = new THREE.MeshBasicMaterial({color: '#7fd4ff', transparent: true, opacity: 0.32, depthWrite: false});

// ---------- canvas textures ----------
function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const asphaltTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#33384a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = ['#3d4358', '#2b3040', '#454c63', '#262b38'][i % 4];
    g.fillRect(rnd() * w, rnd() * h, 2, 2);
  }
  g.fillStyle = 'rgba(20,22,34,.35)';
  for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 18 + rnd() * 30, 8 + rnd() * 14, rnd() * 3, 0, 7); g.fill(); }
  // edge lines (v = across the road) + centre dash
  g.fillStyle = '#cfd4de'; g.fillRect(0, 7, w, 5); g.fillRect(0, h - 12, w, 5);
  g.fillStyle = '#e8c85a'; g.fillRect(18, h / 2 - 4, 118, 8);
});
const grassTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#1d3a34'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 3200; i++) {
    g.fillStyle = ['#24503f', '#17302b', '#2a5a45', '#1a4038'][i % 4];
    g.fillRect(rnd() * w, rnd() * h, 2, 3 + rnd() * 4);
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
  g.fillStyle = 'rgba(30,24,40,.16)';
  for (let y = 42; y < h; y += 42) g.fillRect(0, y, w, 2);   // plank seams
});
const moonTex = () => canvasTex(512, 512, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.42, h * 0.4, 40, w / 2, h / 2, w * 0.62);
  gr.addColorStop(0, '#fff6d8'); gr.addColorStop(0.7, '#f2e2b0'); gr.addColorStop(1, '#d9c184');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // maria (dark patches)
  g.fillStyle = 'rgba(168,150,104,.5)';
  for (const [x, y, r] of [[0.36, 0.34, 0.15], [0.58, 0.3, 0.11], [0.66, 0.52, 0.13], [0.4, 0.62, 0.1], [0.55, 0.72, 0.08]] as const) {
    g.beginPath(); g.ellipse(x * w, y * h, r * w, r * w * 0.8, x * 4, 0, 7); g.fill();
  }
  // craters
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w, y = rnd() * h, r = 4 + rnd() * 20;
    g.fillStyle = 'rgba(150,130,88,.55)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,250,224,.8)'; g.lineWidth = 2.4;
    g.beginPath(); g.arc(x, y, r, Math.PI * 0.9, Math.PI * 1.75); g.stroke();
    g.strokeStyle = 'rgba(120,100,64,.7)';
    g.beginPath(); g.arc(x, y, r, Math.PI * 0.05, Math.PI * 0.8); g.stroke();
  }
});
const earthTex = () => canvasTex(512, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#3a7bd8'); gr.addColorStop(0.5, '#2a63c4'); gr.addColorStop(1, '#1f4ea6');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3f9e57';
  for (const [x, y, r] of [[0.2, 0.36, 0.13], [0.3, 0.62, 0.09], [0.55, 0.3, 0.15], [0.68, 0.55, 0.1], [0.84, 0.68, 0.07], [0.45, 0.78, 0.06]] as const) {
    for (let k = 0; k < 7; k++) {
      g.beginPath();
      g.ellipse((x + (rnd() - 0.5) * r) * w, (y + (rnd() - 0.5) * r * 0.8) * h, r * w * (0.3 + rnd() * 0.35), r * h * (0.22 + rnd() * 0.3), rnd() * 3, 0, 7);
      g.fill();
    }
  }
  g.fillStyle = 'rgba(255,255,255,.85)';
  for (let i = 0; i < 34; i++) {
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 14 + rnd() * 34, 4 + rnd() * 7, 0, 0, 7); g.fill();
  }
  g.fillRect(0, 0, w, 12); g.fillRect(0, h - 14, w, 14);   // polar caps
});
const glowTex = () => canvasTex(128, 128, (g, w, h) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.32, 'rgba(255,255,255,.5)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
let GLOW: THREE.CanvasTexture | null = null;
const glow = () => (GLOW ??= glowTex());

/** pill label sprite texture: big word + small sub-line */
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
const heartTex = () => canvasTex(128, 128, (g) => {
  g.fillStyle = '#ff5a7a';
  g.beginPath(); g.arc(42, 44, 26, 0, 7); g.fill();
  g.beginPath(); g.arc(86, 44, 26, 0, 7); g.fill();
  g.beginPath(); g.moveTo(18, 56); g.lineTo(110, 56); g.lineTo(64, 116); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)';
  g.beginPath(); g.ellipse(40, 36, 11, 6, -0.6, 0, 7); g.fill();
});
const crossTex = () => canvasTex(128, 128, (g) => {
  g.strokeStyle = '#ff4040'; g.lineWidth = 17; g.lineCap = 'round';
  g.beginPath(); g.moveTo(26, 26); g.lineTo(102, 102); g.moveTo(102, 26); g.lineTo(26, 102); g.stroke();
});
/** moon face overlay: sly stalker eyes / in-love blush */
function moonFaceTex(kind: 'sly' | 'love'): THREE.CanvasTexture {
  return canvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    if (kind === 'sly') {
      g.fillStyle = '#2a2140';
      for (const x of [88, 168]) { g.beginPath(); g.ellipse(x, 108, 13, 17, 0, 0, 7); g.fill(); }
      g.fillStyle = '#fff';
      for (const x of [83, 163]) { g.beginPath(); g.arc(x, 116, 5, 0, 7); g.fill(); }  // pupils down-left, watching him
      g.strokeStyle = '#2a2140'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(66, 78); g.lineTo(110, 88); g.moveTo(190, 78); g.lineTo(146, 88); g.stroke();  // sly brows
      g.beginPath(); g.arc(128, 152, 26, Math.PI * 0.15, Math.PI * 0.75); g.stroke();   // smirk
    } else {
      g.fillStyle = 'rgba(255,120,150,.75)';
      for (const x of [62, 194]) { g.beginPath(); g.ellipse(x, 140, 24, 13, 0, 0, 7); g.fill(); }
      g.strokeStyle = '#2a2140'; g.lineWidth = 8; g.lineCap = 'round';
      for (const x of [88, 168]) { g.beginPath(); g.arc(x, 112, 15, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); }  // happy closed eyes
      g.beginPath(); g.arc(128, 146, 20, Math.PI * 0.1, Math.PI * 0.9); g.stroke();
    }
  });
}
const signTex = (txt: string, bg: string, fg = '#fff') => canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg; g.font = '900 56px "Arial Black", Arial, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, w / 2, h / 2 + 3);
});

// ---------- geometry helpers (shared unit geoms, scaled per mesh) ----------
const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
const CYL6 = new THREE.CylinderGeometry(0.5, 0.5, 1, 6);
const SPH = new THREE.SphereGeometry(0.5, 18, 14);
const CONE = new THREE.ConeGeometry(0.5, 1, 14);
type P3 = [number, number, number];
const B: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={BOX} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Cy: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean; seg6?: boolean}> = ({p, s, m, r, shadow = true, seg6}) => (
  <mesh geometry={seg6 ? CYL6 : CYL} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Sp: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={SPH} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
const Co: React.FC<{p: P3; s: P3; m: THREE.Material; r?: P3; shadow?: boolean}> = ({p, s, m, r, shadow = true}) => (
  <mesh geometry={CONE} material={m} position={p} scale={s} rotation={r} castShadow={shadow} receiveShadow />
);
/** tube between two points */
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
    // south slope
    -x, 0, z, x, 0, z, x, h, 0, -x, 0, z, x, h, 0, -x, h, 0,
    // north slope
    x, 0, -z, -x, 0, -z, -x, h, 0, x, 0, -z, -x, h, 0, x, h, 0,
    // east gable
    x, 0, z, x, 0, -z, x, h, 0,
    // west gable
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
const roofMats = new Map<string, THREE.Material>();
function roofMat(base: string, dark: string): THREE.Material {
  const k = base + dark;
  let m = roofMats.get(k);
  if (!m) {
    const t = roofTex(base, dark); t.wrapS = t.wrapT = THREE.RepeatWrapping;
    m = new THREE.MeshToonMaterial({map: t, gradientMap: LOOK_RAMP});
    roofMats.set(k, m);
  }
  return m;
}
const wallMats = new Map<string, THREE.Material>();
function wallMat(base: string): THREE.Material {
  let m = wallMats.get(base);
  if (!m) {
    const t = wallTex(base); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1);
    m = new THREE.MeshToonMaterial({map: t, gradientMap: LOOK_RAMP});
    wallMats.set(base, m);
  }
  return m;
}

// ---------- village pieces ----------
const WIN_LIT = () => M('#ffd98a', {flat: true});
const WIN_DARK = () => M('#1c2a4a', {e: '#2a3d66', ei: 0.5});

const Window: React.FC<{p: P3; ry?: number; lit?: boolean; w?: number; h?: number}> = ({p, ry = 0, lit = true, w = 0.72, h = 0.92}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <B p={[0, 0, 0]} s={[w + 0.14, h + 0.14, 0.07]} m={M('#4a3428')} />
    <B p={[0, 0, 0.045]} s={[w, h, 0.03]} m={lit ? WIN_LIT() : WIN_DARK()} shadow={false} />
    <B p={[0, 0, 0.065]} s={[0.05, h, 0.02]} m={M('#4a3428')} shadow={false} />
    <B p={[0, 0, 0.065]} s={[w, 0.05, 0.02]} m={M('#4a3428')} shadow={false} />
    {lit && <sprite position={[0, 0, 0.35]} scale={[1.9, 1.9, 1]}>
      <spriteMaterial map={glow()} color="#ffbe62" transparent opacity={0.32} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>}
  </group>
);

type HouseP = {x: number; z: number; ry?: number; w?: number; d?: number; h?: number; wall: string; roof: [string, string]; seed: number; lit?: number};
const House: React.FC<HouseP> = ({x, z, ry = 0, w = 5.6, d = 4.6, h = 2.9, wall, roof, seed: sd, lit = 0.75}) => {
  const rh = 1.5 + (sd % 3) * 0.22;
  const roofG = useMemo(() => roofGeo(w + 0.9, d + 0.9, rh), [w, d, rh]);
  const doorX = (sd % 2 ? -1 : 1) * w * 0.26;
  return (
    <group position={[x, 0, z]} rotation={[0, ry, 0]}>
      <B p={[0, 0.22, 0]} s={[w + 0.3, 0.44, d + 0.3]} m={M('#5a5a68')} />
      <B p={[0, 0.44 + h / 2, 0]} s={[w, h, d]} m={wallMat(wall)} />
      <mesh geometry={roofG} material={roofMat(roof[0], roof[1])} position={[0, 0.44 + h, 0]} castShadow receiveShadow />
      <Cy p={[0, 0.44 + h + rh + 0.03, 0]} s={[0.16, w + 0.95, 0.16]} m={M(roof[1])} r={[0, 0, Math.PI / 2]} />
      {/* door + porch */}
      <B p={[doorX, 1.32, d / 2 + 0.04]} s={[0.92, 1.95, 0.09]} m={M('#6a4028')} />
      <B p={[doorX, 1.32, d / 2 + 0.1]} s={[0.72, 1.75, 0.04]} m={M('#7d4e30')} shadow={false} />
      <Sp p={[doorX + 0.28, 1.3, d / 2 + 0.15]} s={[0.09, 0.09, 0.09]} m={M('#e8c85a', {flat: true})} shadow={false} />
      <B p={[doorX, 2.62, d / 2 + 0.62]} s={[2.1, 0.09, 1.35]} m={roofMat(roof[0], roof[1])} r={[0.24, 0, 0]} />
      {[-0.92, 0.92].map((dx) => <Cy key={dx} p={[doorX + dx, 1.28, d / 2 + 1.12]} s={[0.11, 2.56, 0.11]} m={M('#5a4030')} />)}
      <B p={[doorX, 0.09, d / 2 + 0.75]} s={[1.7, 0.18, 1.5]} m={M('#6a6a78')} />
      {/* porch bulb */}
      <Sp p={[doorX + 0.75, 2.42, d / 2 + 0.3]} s={[0.13, 0.13, 0.13]} m={M('#ffe2a0', {flat: true})} shadow={false} />
      <sprite position={[doorX + 0.75, 2.42, d / 2 + 0.45]} scale={[1.5, 1.5, 1]}>
        <spriteMaterial map={glow()} color="#ffb85e" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {/* windows front + side */}
      <Window p={[-doorX, 1.85, d / 2 + 0.03]} lit={lit > 0.2} />
      <Window p={[doorX * 0.15, 1.95, d / 2 + 0.03]} lit={lit > 0.55} w={0.6} h={0.78} />
      <Window p={[w / 2 + 0.03, 1.85, 0.4]} ry={Math.PI / 2} lit={lit > 0.4} />
      <Window p={[-w / 2 - 0.03, 1.85, -0.5]} ry={-Math.PI / 2} lit={lit > 0.7} />
      {/* fence + gate gap + bushes + path */}
      {[-1, 1].map((sgn) => (
        <group key={sgn}>
          <B p={[sgn * (w / 2 - 0.55), 0.52, d / 2 + 2.5]} s={[w / 2 - 0.9, 0.07, 0.06]} m={M('#7a6248')} shadow={false} />
          <B p={[sgn * (w / 2 - 0.55), 0.3, d / 2 + 2.5]} s={[w / 2 - 0.9, 0.07, 0.06]} m={M('#7a6248')} shadow={false} />
          {Array.from({length: 5}, (_, i) => (
            <B key={i} p={[sgn * (0.85 + i * ((w / 2 - 1.1) / 4)), 0.42, d / 2 + 2.5]} s={[0.09, 0.84, 0.05]} m={M('#8a7050')} shadow={false} />
          ))}
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <Cy key={i} p={[doorX + (i % 2 ? 0.16 : -0.16), 0.03, d / 2 + 1.7 + i * 0.62]} s={[0.62, 0.06, 0.5]} m={M('#7c7c8c')} shadow={false} />
      ))}
      <Sp p={[-w / 2 + 0.4, 0.42, d / 2 + 0.55]} s={[1.15, 0.85, 0.9]} m={M('#1f4a3a')} />
      <Sp p={[w / 2 - 0.35, 0.36, d / 2 + 0.5]} s={[0.95, 0.72, 0.8]} m={M('#26543f')} />
      <Sp p={[-w / 2 + 0.85, 0.55, d / 2 + 0.75]} s={[0.7, 0.6, 0.6]} m={M('#2c6248')} />
      {/* antenna */}
      <Cy p={[w * 0.3, 0.44 + h + rh + 0.75, 0]} s={[0.045, 1.7, 0.045]} m={M('#3a3f52')} shadow={false} />
      {[0, 1, 2].map((i) => (
        <B key={i} p={[w * 0.3, 0.44 + h + rh + 1.05 + i * 0.3, 0]} s={[0.85 - i * 0.18, 0.035, 0.035]} m={M('#3a3f52')} shadow={false} />
      ))}
    </group>
  );
};

const HOUSES: HouseP[] = [
  {x: -38, z: -13.5, wall: '#c8b490', roof: ['#a84a34', '#7e3424'], seed: 1},
  {x: -24.5, z: -14.5, wall: '#a8c0b8', roof: ['#8a4a3a', '#653226'], seed: 2, w: 6.4},
  {x: -11, z: -13, wall: '#d8c8a8', roof: ['#b85a38', '#8a3f26'], seed: 3},
  {x: 2, z: -14, wall: '#b8c8d8', roof: ['#96503c', '#6e3828'], seed: 4, w: 6.2, d: 5},
  {x: 12.5, z: -13.2, wall: '#d0b8c0', roof: ['#a84a34', '#7e3424'], seed: 5, w: 5},
  {x: 33, z: -14.2, wall: '#c0d0a8', roof: ['#8a5a34', '#64401f'], seed: 6},
  {x: 46.5, z: -13.4, wall: '#d8c8a8', roof: ['#b85a38', '#8a3f26'], seed: 7, w: 6.4},
  {x: 60, z: -14.6, wall: '#a8b8d0', roof: ['#96503c', '#6e3828'], seed: 8},
  {x: 73.5, z: -13.6, wall: '#c8b490', roof: ['#a84a34', '#7e3424'], seed: 9, w: 6},
  {x: 86, z: -14.4, wall: '#b8c8b0', roof: ['#8a4a3a', '#653226'], seed: 10},
  // east side of the cross road, facing west
  {x: 27.5, z: -24, ry: -Math.PI / 2, wall: '#d0c0a0', roof: ['#a84a34', '#7e3424'], seed: 11},
  {x: 27.5, z: -37, ry: -Math.PI / 2, wall: '#a8c0b8', roof: ['#96503c', '#6e3828'], seed: 12},
  // far south houses (background for turn / wide shots)
  {x: -18, z: 15, ry: Math.PI, wall: '#c0b098', roof: ['#8a4a3a', '#653226'], seed: 13},
  {x: 38, z: 15.5, ry: Math.PI, wall: '#b0c0c8', roof: ['#a84a34', '#7e3424'], seed: 14},
];

const Tree: React.FC<{x: number; z: number; s?: number; palm?: boolean; seed: number}> = ({x, z, s = 1, palm, seed: sd}) => {
  if (palm) {
    const lean = ((sd % 5) - 2) * 0.05;
    return (
      <group position={[x, 0, z]} scale={s} rotation={[0, sd * 1.7, lean]}>
        <Cy p={[0.24, 1.9, 0]} s={[0.34, 3.9, 0.34]} m={M('#5a4632')} r={[0, 0, -0.13]} />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const a = i * Math.PI / 3 + sd;
          return <Co key={i} p={[0.52 + Math.cos(a) * 1.05, 4.15, Math.sin(a) * 1.05]} s={[0.55, 2.5, 0.16]}
            m={M(i % 2 ? '#1f5a40' : '#27684a')} r={[Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15]} />;
        })}
        <Sp p={[0.52, 3.95, 0]} s={[0.42, 0.36, 0.42]} m={M('#6a5232')} />
      </group>
    );
  }
  const c1 = ['#265a42', '#2a6248', '#22523e'][sd % 3], c2 = ['#357a56', '#3d8560', '#316e50'][sd % 3];
  return (
    <group position={[x, 0, z]} scale={s} rotation={[0, sd * 2.3, 0]}>
      <Cy p={[0, 1.15, 0]} s={[0.42, 2.3, 0.42]} m={M('#4e3a28')} />
      <Tube a={[0, 1.9, 0]} b={[0.75, 2.75, 0.2]} r={0.09} m={M('#4e3a28')} />
      <Tube a={[0, 2.05, 0]} b={[-0.7, 2.9, -0.15]} r={0.08} m={M('#4e3a28')} />
      <Sp p={[0, 3.65, 0]} s={[2.35, 2.05, 2.2]} m={M(c1)} />
      <Sp p={[0.8, 3.15, 0.3]} s={[1.55, 1.35, 1.45]} m={M(c2)} />
      <Sp p={[-0.8, 3.25, -0.25]} s={[1.45, 1.3, 1.4]} m={M(c2)} />
      <Sp p={[0.12, 4.4, -0.15]} s={[1.55, 1.25, 1.45]} m={M(c1)} />
    </group>
  );
};

const Lamp: React.FC<{x: number; z: number; flip?: boolean}> = ({x, z, flip}) => (
  <group position={[x, 0, z]} rotation={[0, flip ? Math.PI : 0, 0]}>
    <Cy p={[0, 2.15, 0]} s={[0.13, 4.3, 0.13]} m={M('#39415a')} />
    <Tube a={[0, 4.28, 0]} b={[0, 4.52, 1.05]} r={0.045} m={M('#39415a')} />
    <Co p={[0, 4.58, 1.12]} s={[0.62, 0.34, 0.62]} m={M('#2c6e5a')} />
    <Sp p={[0, 4.42, 1.12]} s={[0.24, 0.24, 0.24]} m={M('#ffe6b0', {flat: true})} shadow={false} />
    <sprite position={[0, 4.42, 1.12]} scale={[2.6, 2.6, 1]}>
      <spriteMaterial map={glow()} color="#ffb85e" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
    {/* warm pool on the road */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 1.5]} renderOrder={2}>
      <circleGeometry args={[2.5, 24]} />
      <meshBasicMaterial map={glow()} color="#ff9a3e" transparent opacity={0.34} depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  </group>
);

const Pole: React.FC<{x: number; z: number}> = ({x, z}) => (
  <group position={[x, 0, z]}>
    <Cy p={[0, 3.1, 0]} s={[0.2, 6.2, 0.2]} m={M('#4a3c2c')} />
    <B p={[0, 5.85, 0]} s={[1.7, 0.11, 0.11]} m={M('#4a3c2c')} />
    <B p={[0, 5.45, 0]} s={[1.3, 0.1, 0.1]} m={M('#4a3c2c')} />
  </group>
);

/** sagging power lines between poles along x at fixed z */
const Wires: React.FC<{xs: number[]; z: number}> = ({xs, z}) => {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (const [dy, dz] of [[5.85, 0], [5.45, 0.28], [5.45, -0.28]] as const) {
      for (let i = 0; i < xs.length - 1; i++) {
        let prev: P3 | null = null;
        for (let k = 0; k <= 10; k++) {
          const u = k / 10;
          const p: P3 = [lerp(xs[i], xs[i + 1], u), dy - Math.sin(u * Math.PI) * 0.55, z + dz];
          if (prev) pts.push(...prev, ...p);
          prev = p;
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pts), 3));
    return g;
  }, [xs, z]);
  return <lineSegments geometry={geo}><lineBasicMaterial color="#141828" transparent opacity={0.85} /></lineSegments>;
};

function ridgeGeo(peaks: [number, number][], z: number, depth: number): THREE.BufferGeometry {
  const pos: number[] = [];
  for (let i = 0; i < peaks.length - 1; i++) {
    const [x0, y0] = peaks[i], [x1, y1] = peaks[i + 1];
    pos.push(x0, -2, z, x1, -2, z, x1, y1, z, x0, -2, z, x1, y1, z, x0, y0, z);
    pos.push(x0, y0, z, x1, y1, z, x1, y1 - depth, z - depth * 2, x0, y0, z, x1, y1 - depth, z - depth * 2, x0, y0 - depth, z - depth * 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

const Mountains: React.FC = () => {
  const far = useMemo(() => ridgeGeo(
    [[-260, 13], [-190, 26], [-130, 17], [-70, 32], [-15, 20], [45, 36], [105, 22], [165, 30], [230, 18], [300, 25]], -185, 16), []);
  const near = useMemo(() => ridgeGeo(
    [[-240, 9], [-160, 22], [-95, 12], [-35, 26], [30, 13], [90, 24], [155, 11], [225, 20], [290, 10]], -118, 10), []);
  return (<>
    <mesh geometry={far} material={M('#26366a')} />
    <mesh geometry={near} material={M('#1c2b52')} />
    {/* mist band at the mountain foot */}
    <mesh position={[20, 5.5, -105]}>
      <planeGeometry args={[520, 11]} />
      <meshBasicMaterial map={glow()} color="#5a6fb8" transparent opacity={0.1} depthWrite={false} />
    </mesh>
  </>);
};

const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const n = 1100, pos = new Float32Array(n * 3);
    let s2 = 7; const r = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, e = Math.asin(r() * 0.92 + 0.06), R = 385;
      pos[i * 3] = Math.cos(a) * Math.cos(e) * R;
      pos[i * 3 + 1] = Math.sin(e) * R;
      pos[i * 3 + 2] = Math.sin(a) * Math.cos(e) * R;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return <points geometry={geo} frustumCulled={false}>
    <pointsMaterial color="#dfe8ff" size={1.7} sizeAttenuation={false} transparent opacity={0.9} fog={false} depthWrite={false} />
  </points>;
};

const Clouds: React.FC<{t: number}> = ({t}) => (<>
  {[[-95, 64, -175, 26], [-38, 73, -195, 34], [58, 80, -210, 40], [128, 66, -180, 28], [-150, 78, -205, 36]].map(([x, y, z, s], i) => (
    <group key={i} position={[x + ((t * 0.55 + i * 37) % 60) - 30, y, z]}>
      <Sp p={[0, 0, 0]} s={[s, s * 0.24, s * 0.4]} m={M('#1c2a5e')} shadow={false} />
      <Sp p={[s * 0.32, s * 0.07, 0]} s={[s * 0.62, s * 0.2, s * 0.34]} m={M('#22336e')} shadow={false} />
      <Sp p={[-s * 0.34, s * 0.05, 0]} s={[s * 0.55, s * 0.18, s * 0.3]} m={M('#182450')} shadow={false} />
    </group>
  ))}
</>);

const Fireflies: React.FC<{t: number}> = ({t}) => {
  const geo = useMemo(() => {
    const n = 130, pos = new Float32Array(n * 3);
    let s2 = 31; const r = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = -45 + r() * 135; pos[i * 3 + 1] = 0.3 + r() * 1.7; pos[i * 3 + 2] = -7 + r() * 12;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return <points geometry={geo} frustumCulled={false}>
    <pointsMaterial color="#ffe98a" size={0.055} transparent opacity={0.45 + 0.4 * Math.sin(t * 2.3)}
      depthWrite={false} blending={THREE.AdditiveBlending} />
  </points>;
};

const Village: React.FC<{camX: number; t: number}> = ({camX, t}) => {
  const roadT = useMemo(() => { const x = asphaltTex(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(64, 1); return x; }, []);
  const crossT = useMemo(() => { const x = asphaltTex(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(20, 1); return x; }, []);
  const grassT = useMemo(() => { const x = grassTex(); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(70, 40); return x; }, []);
  const near = (x: number, r = 52) => Math.abs(x - camX) < r;
  const poleXs = useMemo(() => Array.from({length: 12}, (_, i) => -52 + i * 17), []);
  return (<>
    {/* ground + roads */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, -0.02, -30]} receiveShadow>
      <planeGeometry args={[460, 300]} />
      <meshToonMaterial map={grassT} gradientMap={LOOK_RAMP} color="#9fb8a8" />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[15, 0, 0]} receiveShadow>
      <planeGeometry args={[250, 6.4]} />
      <meshToonMaterial map={roadT} gradientMap={LOOK_RAMP} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[INT_X, 0.005, -16]} receiveShadow>
      <planeGeometry args={[78, 6.4]} />
      <meshToonMaterial map={crossT} gradientMap={LOOK_RAMP} />
    </mesh>
    {/* dirt shoulders */}
    {[-4.05, 4.05].map((z) => (
      <B key={z} p={[15, 0.015, z]} s={[250, 0.03, 1.7]} m={M('#4a4038')} shadow={false} />
    ))}
    <Mountains />
    <Stars />
    <Clouds t={t} />
    <Fireflies t={t} />
    {/* houses (culled by camera x) + the rider's home */}
    {HOUSES.filter((h) => near(h.x)).map((h, i) => <House key={i} {...h} lit={0.45 + ((h.seed * 37) % 60) / 100} />)}
    <House x={HOME[0]} z={HOME[2]} w={7} d={5.4} h={3.3} wall="#e2d2ae" roof={['#b85a38', '#8a3f26']} seed={21} lit={1} />
    {/* home extras: clothesline + water tank + big tree */}
    <group position={[HOME[0] - 5.6, 0, HOME[2] + 3.4]}>
      <Cy p={[-1.6, 1.05, 0]} s={[0.09, 2.1, 0.09]} m={M('#5a4632')} />
      <Cy p={[1.6, 1.05, 0]} s={[0.09, 2.1, 0.09]} m={M('#5a4632')} />
      <Tube a={[-1.6, 2.05, 0]} b={[1.6, 2.05, 0]} r={0.012} m={M('#c8ccd8')} />
      {[['#d85a6a', -1.05], ['#f2e3c0', -0.35], ['#4a7ab8', 0.4], ['#e8a51c', 1.05]].map(([c, dx], i) => (
        <B key={i} p={[dx as number, 1.62, 0]} s={[0.58, 0.82, 0.03]} m={M(c as string)} r={[0.06 * Math.sin(t * 1.7 + i * 2), 0, 0.04 * Math.sin(t * 1.3 + i)]} shadow={false} />
      ))}
    </group>
    <Tree x={HOME[0] + 5.4} z={HOME[2] + 2.2} s={1.25} seed={8} />
    {/* warung at the intersection corner */}
    <group position={[11.6, 0, -7.4]} rotation={[0, 0.55, 0]}>
      <B p={[0, 1.25, 0]} s={[3.4, 2.5, 2.6]} m={wallMat('#c8a878')} />
      <B p={[0, 2.72, 0.5]} s={[3.9, 0.1, 3.4]} m={roofMat('#7a8a96', '#57656f')} r={[0.16, 0, 0]} />
      <B p={[0, 1.15, 1.32]} s={[2.9, 1.5, 0.08]} m={M('#ffe0a0', {flat: true})} shadow={false} />
      <B p={[0, 0.55, 1.55]} s={[3.1, 0.12, 0.6]} m={M('#6a4a30')} />
      <mesh position={[0, 2.28, 1.42]}>
        <planeGeometry args={[2.5, 0.62]} />
        <meshBasicMaterial map={signTex('WARUNG', '#b83a2e')} />
      </mesh>
      <Sp p={[-1.2, 2.1, 1.7]} s={[0.14, 0.14, 0.14]} m={M('#ffe6b0', {flat: true})} shadow={false} />
      <sprite position={[-1.2, 2.1, 1.85]} scale={[2.1, 2.1, 1]}>
        <spriteMaterial map={glow()} color="#ffb85e" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      {[0, 1, 2, 3].map((i) => (
        <B key={i} p={[-1.05 + i * 0.7, 0.82, 1.58]} s={[0.34, 0.42, 0.3]} m={M(['#d85a6a', '#4a9e57', '#e8a51c', '#4a7ab8'][i])} shadow={false} />
      ))}
    </group>
    {/* stop sign + direction board */}
    <group position={STOP_SIGN}>
      <Cy p={[0, 1.35, 0]} s={[0.09, 2.7, 0.09]} m={M('#8a90a4')} />
      <mesh position={[0, 2.85, 0]} rotation={[0, Math.PI, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.05, 8]} />
        <meshBasicMaterial map={signTex('STOP', '#c03028')} />
      </mesh>
    </group>
    <group position={[23.5, 0, -11.5]} rotation={[0, -0.45, 0]}>
      <Cy p={[0, 1.1, 0]} s={[0.1, 2.2, 0.1]} m={M('#5a4632')} />
      <mesh position={[0.45, 2.05, 0]}>
        <planeGeometry args={[1.9, 0.5]} />
        <meshBasicMaterial map={signTex('PULANG →', '#1f5a40')} side={THREE.DoubleSide} />
      </mesh>
    </group>
    {/* street lamps: north side arm over road, a few south */}
    {Array.from({length: 13}, (_, i) => -46 + i * 12).filter((x) => near(x)).map((x) => (
      <Lamp key={'n' + x} x={x} z={-3.9} />
    ))}
    {/* power poles + wires (north) */}
    {poleXs.filter((x) => near(x, 70)).map((x) => <Pole key={x} x={x} z={-5.6} />)}
    <Wires xs={poleXs} z={-5.6} />
    {/* near trees north (fast parallax layer) */}
    {Array.from({length: 26}, (_, i) => -58 + i * 6.3).filter((x) => near(x)).map((x, i) => (
      <Tree key={'tn' + x} x={x + ((i * 37) % 10) / 6 - 0.8} z={-4.9 - ((i * 53) % 10) / 7} s={0.72 + ((i * 29) % 10) / 34}
        palm={i % 4 === 2} seed={i + 2} />
    ))}
    {/* foreground trees south (fastest layer, trunks sweep past the camera) */}
    {Array.from({length: 11}, (_, i) => -52 + i * 16.5).filter((x) => near(x)).map((x, i) => (
      <Tree key={'ts' + x} x={x + 4} z={6.6} s={0.95} palm={i % 3 === 1} seed={i + 20} />
    ))}
    {/* bushes + grass clumps along the shoulders */}
    {Array.from({length: 40}, (_, i) => -60 + i * 3.9).filter((x) => near(x)).map((x, i) => (
      <Sp key={'b' + x} p={[x + ((i * 41) % 10) / 5, 0.24, i % 2 ? 4.6 : -4.55]}
        s={[0.85 + ((i * 17) % 10) / 14, 0.52, 0.7]} m={M(i % 3 ? '#24543f' : '#2f6a4a')} shadow={false} />
    ))}
  </>);
};

// ---------- the motorbike (bebek), facing +x, ground at y=0 ----------
const Wheel: React.FC<{x: number; spin: number; m: (c: string, o?: any) => THREE.Material}> = ({x, spin, m}) => (
  <group position={[x, 0.31, 0]} rotation={[0, 0, -spin]}>
    <mesh geometry={new THREE.TorusGeometry(0.245, 0.068, 10, 26)} material={m('#22242e')} castShadow />
    <Cy p={[0, 0, 0]} s={[0.34, 0.055, 0.34]} m={m('#9aa2b4')} r={[Math.PI / 2, 0, 0]} />
    {[0, 1, 2, 3, 4].map((i) => (
      <B key={i} p={[0, 0, 0.012]} s={[0.045, 0.47, 0.03]} m={m('#c6ccd9')} r={[0, 0, i * Math.PI / 5]} shadow={false} />
    ))}
    <Cy p={[0, 0, 0]} s={[0.13, 0.1, 0.13]} m={m('#5a6274')} r={[Math.PI / 2, 0, 0]} />
  </group>
);
const TORUS_F = new THREE.TorusGeometry(0.35, 0.045, 8, 14, 1.9);
const TORUS_R = new THREE.TorusGeometry(0.35, 0.04, 8, 12, 1.5);

const BikeMesh: React.FC<{b: Bike; t: number; helmet: boolean; beam?: boolean}> = ({b, t, helmet, beam = true}) => {
  const ghost = !!b.ghost;
  const m = (c: string, o?: any) => (ghost ? GHOST_MAT : M(c, o));
  const body = m('#c23a30'), bodyD = m('#96281f'), chrome = m('#c9d1de'), dark = m('#2c2f3a');
  const bob = b.speed > 0.3 ? Math.sin(t * 21) * 0.008 * Math.min(1, b.speed / 4) : 0;
  const pitch = b.brake * -0.018;
  return (
    <group position={b.p} rotation={[0, -b.a, 0]} scale={b.scale}>
      <group rotation={[b.lean, 0, pitch]} position={[0, bob, 0]}>
        <Wheel x={0.78} spin={b.spin} m={m} />
        <Wheel x={-0.72} spin={b.spin} m={m} />
        {/* front fork + fender + leg shield */}
        <Tube a={[0.78, 0.31, 0.07]} b={[0.52, 1.02, 0.05]} r={0.032} m={chrome} />
        <Tube a={[0.78, 0.31, -0.07]} b={[0.52, 1.02, -0.05]} r={0.032} m={chrome} />
        <mesh geometry={TORUS_F} material={body} position={[0.78, 0.34, 0]} rotation={[0, 0, -0.5]} castShadow />
        <B p={[0.47, 0.64, 0]} s={[0.15, 0.68, 0.38]} m={body} r={[0, 0, -0.2]} />
        <Sp p={[0.52, 0.92, 0]} s={[0.3, 0.42, 0.36]} m={body} />
        <B p={[0.57, 0.66, 0]} s={[0.05, 0.38, 0.28]} m={m('#f2e3c0')} r={[0, 0, -0.2]} shadow={false} />
        {/* floorboard + engine + frame spine */}
        <B p={[0.12, 0.34, 0]} s={[0.62, 0.07, 0.4]} m={dark} />
        <B p={[-0.02, 0.37, 0]} s={[0.46, 0.27, 0.3]} m={m('#4a5064')} />
        <Cy p={[-0.02, 0.37, 0.16]} s={[0.27, 0.05, 0.27]} m={chrome} r={[Math.PI / 2, 0, 0]} />
        <Tube a={[0.5, 0.95, 0]} b={[-0.28, 0.72, 0]} r={0.055} m={bodyD} />
        {/* seat + rear body + tail */}
        <B p={[-0.36, 0.75, 0]} s={[0.82, 0.11, 0.32]} m={m('#33303e')} r={[0, 0, 0.045]} />
        <Sp p={[0.04, 0.73, 0]} s={[0.28, 0.14, 0.31]} m={m('#33303e')} />
        <Sp p={[-0.6, 0.6, 0]} s={[0.62, 0.4, 0.36]} m={body} />
        <B p={[-0.58, 0.66, 0.17]} s={[0.44, 0.1, 0.03]} m={m('#f2e3c0')} r={[0, 0, 0.1]} shadow={false} />
        <B p={[-0.9, 0.68, 0]} s={[0.16, 0.2, 0.3]} m={bodyD} r={[0, 0, 0.22]} />
        <mesh geometry={TORUS_R} material={body} position={[-0.72, 0.36, 0]} rotation={[0, 0, 2.6]} castShadow />
        {/* swingarm, shock, exhaust, pegs, stand */}
        <Tube a={[-0.72, 0.31, 0.09]} b={[-0.15, 0.4, 0.09]} r={0.035} m={dark} />
        <Tube a={[-0.66, 0.34, 0.12]} b={[-0.48, 0.72, 0.12]} r={0.04} m={m('#c23a30')} />
        <Tube a={[-0.02, 0.26, 0.15]} b={[-0.78, 0.36, 0.17]} r={0.05} m={chrome} />
        <Cy p={[-0.84, 0.38, 0.17]} s={[0.13, 0.2, 0.13]} m={m('#8a92a6')} r={[0, 0, Math.PI / 2 - 0.16]} />
        <B p={[-0.2, 0.34, 0.27]} s={[0.22, 0.045, 0.15]} m={dark} />
        <B p={[-0.12, 0.36, -0.26]} s={[0.2, 0.045, 0.14]} m={dark} />
        {b.speed < 0.05 && !ghost && <Tube a={[-0.2, 0.34, 0.14]} b={[-0.34, 0.02, 0.34]} r={0.028} m={dark} />}
        {/* handlebar, grips, mirrors, speedo */}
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
        {/* headlight + beam + tail light */}
        <Cy p={[0.62, 1.04, 0]} s={[0.21, 0.17, 0.21]} m={chrome} r={[0, 0, Math.PI / 2 - 0.22]} />
        <Cy p={[0.7, 1.06, 0]} s={[0.17, 0.04, 0.17]} m={ghost ? GHOST_MAT : M('#fff3c4', {flat: true})} r={[0, 0, Math.PI / 2 - 0.22]} shadow={false} />
        <B p={[-0.97, 0.72, 0]} s={[0.07, 0.13, 0.2]}
          m={ghost ? GHOST_MAT : M(b.brake > 0.4 ? '#ff2a20' : '#a02020', {flat: true})} shadow={false} />
        {!ghost && beam && (<>
          <sprite position={[0.76, 1.06, 0]} scale={[1.15, 1.15, 1]}>
            <spriteMaterial map={glow()} color="#ffd98a" transparent opacity={0.75} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
          <sprite position={[-1.02, 0.72, 0]} scale={[0.55 + b.brake * 0.5, 0.55 + b.brake * 0.5, 1]}>
            <spriteMaterial map={glow()} color="#ff4030" transparent opacity={0.4 + b.brake * 0.45} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
          {/* beam cone + road pool */}
          <mesh position={[2.9, 0.78, 0]} rotation={[0, 0, Math.PI / 2 + 0.13]} renderOrder={4}>
            <coneGeometry args={[1.05, 4.6, 20, 1, true]} />
            <meshBasicMaterial color="#ffd9a0" transparent opacity={0.1} depthWrite={false}
              blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
          </mesh>
          <mesh position={[2.4, 0.84, 0]} rotation={[0, 0, Math.PI / 2 + 0.13]} renderOrder={4}>
            <coneGeometry args={[0.55, 3.6, 16, 1, true]} />
            <meshBasicMaterial color="#ffe9bc" transparent opacity={0.13} depthWrite={false}
              blending={THREE.AdditiveBlending} side={THREE.DoubleSide} fog={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.1, 0.04, 0]} scale={[1.7, 1, 1]} renderOrder={3}>
            <circleGeometry args={[1.55, 24]} />
            <meshBasicMaterial map={glow()} color="#ffc46a" transparent opacity={0.42} depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
          <spotLight position={[0.72, 1.06, 0]} angle={0.52} penumbra={0.65} intensity={26}
            distance={17} decay={1.6} color="#ffca7a" target-position={[7, 0, 0]} />
          {/* contact shadow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]} scale={[1.65, 0.62, 1]} renderOrder={1}>
            <circleGeometry args={[0.72, 24]} />
            <meshBasicMaterial map={glow()} color="#060818" transparent opacity={0.55} depthWrite={false} />
          </mesh>
        </>)}
        {/* helmet over the rider's head ball */}
        {helmet && !ghost && (
          <group position={[0.0, 1.585, 0]} rotation={[0, 0, -0.08]}>
            <mesh castShadow>
              <sphereGeometry args={[0.288, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
              <primitive object={M('#e8a51c')} attach="material" />
            </mesh>
            <mesh position={[0, 0.012, 0]}>
              <sphereGeometry args={[0.292, 22, 8, 0, Math.PI * 2, Math.PI * 0.46, Math.PI * 0.09]} />
              <primitive object={M('#c23a30')} attach="material" />
            </mesh>
            <B p={[0.25, 0.01, 0]} s={[0.18, 0.03, 0.3]} m={M('#2c2f3a')} r={[0, 0, -0.18]} />
            <B p={[0, 0.24, 0]} s={[0.34, 0.05, 0.1]} m={M('#f2e3c0')} shadow={false} />
          </group>
        )}
      </group>
    </group>
  );
};

// ---------- moon (fixed world direction, camera-relative = never moves in frame) ----------
const Moon: React.FC<{cam: THREE.Vector3; t: number; face: 'sly' | 'love' | null}> = ({cam, face}) => {
  const tex = useMemo(moonTex, []);
  const faceT = useMemo(() => ({sly: moonFaceTex('sly'), love: moonFaceTex('love')}), []);
  const pos = new THREE.Vector3(...MOON_DIR).multiplyScalar(300).add(cam);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1),
    cam.clone().sub(pos).normalize());
  return (
    <group position={pos} quaternion={q}>
      <sprite scale={[210, 210, 1]} renderOrder={-2}>
        <spriteMaterial map={glow()} color="#ffe9b0" transparent opacity={0.34} depthWrite={false}
          blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
      <sprite scale={[105, 105, 1]} renderOrder={-1}>
        <spriteMaterial map={glow()} color="#fff3c8" transparent opacity={0.5} depthWrite={false}
          blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
      <mesh>
        <sphereGeometry args={[24, 36, 26]} />
        <meshBasicMaterial map={tex} fog={false} />
      </mesh>
      {face && (
        <mesh position={[0, -1.5, 23.4]}>
          <planeGeometry args={[34, 34]} />
          <meshBasicMaterial map={faceT[face]} transparent depthWrite={false} fog={false} />
        </mesh>
      )}
    </group>
  );
};

const Hearts: React.FC<{cam: THREE.Vector3; t: number}> = ({cam, t}) => {
  const tex = useMemo(heartTex, []);
  const cross = useMemo(crossTex, []);
  const moon = new THREE.Vector3(...MOON_DIR).multiplyScalar(300).add(cam);
  const fwd = new THREE.Vector3(...MOON_DIR);
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const a = ss(4), pop = sm(a + 0.15, a + 0.55, t);
  const crossK = sm(a + 1.0, a + 1.25, t) * (1 - sm(ss(5) + 0.1, ss(5) + 0.5, t));
  const hearts: [number, number, number, number][] = [
    [-30, 16, 13, 0], [29, 20, 11, 1.4], [-24, -19, 9, 2.6], [26, -14, 12, 0.8], [2, 33, 10, 2.0],
  ];
  return (<>
    {hearts.map(([dx, dy, s, ph], i) => {
      const bob = Math.sin(t * 1.9 + ph * 2.2) * 2.2;
      const p = moon.clone().addScaledVector(right, dx * 0.52).addScaledVector(up, (dy + bob) * 0.52).addScaledVector(fwd, -150);
      const sc = s * pop * (1 + 0.1 * Math.sin(t * 3.4 + ph * 3));
      return (
        <mesh key={i} ref={fxRef} frustumCulled={false} renderOrder={9} position={p}
          rotation={[0, 0, 0]}>
          <planeGeometry args={[sc * 0.52, sc * 0.52]} />
          <meshBasicMaterial map={tex} transparent opacity={0.96 * pop} depthWrite={false} depthTest={false} fog={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      );
    })}
    {crossK > 0.01 && (
      <mesh ref={fxRef} frustumCulled={false} position={moon.clone().addScaledVector(up, 1).addScaledVector(fwd, -28)}
        quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), cam.clone().sub(moon).normalize())}>
        <planeGeometry args={[58 * crossK, 58 * crossK]} />
        <meshBasicMaterial map={cross} transparent opacity={0.92 * crossK} depthWrite={false} fog={false} side={THREE.DoubleSide} />
      </mesh>
    )}
  </>);
};

// ---------- labels ----------
const Label: React.FC<{p: P3; main: string; sub?: string; s?: number; k?: number; accent?: string; cam?: THREE.Vector3}> =
  ({p, main, sub = '', s = 3.2, k = 1, accent, cam}) => {
    const tex = useMemo(() => labelTex(main, sub, accent), [main, sub, accent]);
    if (k <= 0.01) return null;
    const sc = s * (0.7 + 0.3 * k);
    const ry = 0;   // south-facing like diagram labels (cam-facing yaw rendered dark in post)
    return (
      <mesh ref={fxRef} frustumCulled={false} position={p} rotation={[0, ry, 0]} renderOrder={8}>
        <planeGeometry args={[sc, sc * 168 / 512]} />
        <meshBasicMaterial map={tex} transparent opacity={k} depthWrite={false} depthTest={false} fog={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    );
  };
/** dashed leader line (small spheres) from label to anchor */
const Leader: React.FC<{a: P3; b: P3; k?: number; col?: string}> = ({a, b, k = 1, col = '#ffd94d'}) => {
  if (k <= 0.01) return null;
  const n = 9;
  return (<>
    {Array.from({length: n}, (_, i) => {
      const u = (i + 0.5) / n;
      return <Sp key={i} p={[lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]}
        s={[0.09, 0.09, 0.09]} m={M(col, {flat: true})} shadow={false} />;
    })}
    <Sp p={b} s={[0.17, 0.17, 0.17]} m={M(col, {flat: true})} shadow={false} />
  </>);
};
const fadeWin = (t: number, a: number, b: number) => sm(a, a + 0.35, t) * (1 - sm(b - 0.35, b, t));

// ---------- diagram: Earth <-> Moon distance ----------
const Diagram: React.FC<{t: number}> = ({t}) => {
  const eTex = useMemo(earthTex, []);
  const mTex = useMemo(moonTex, []);
  const labelK = sm(ss(6) + 2.0, ss(6) + 2.6, t);
  const nineK = sm(ss(7) + 0.2, ss(7) + 0.7, t);
  const A = new THREE.Vector3(EARTH[0] + 2.2, EARTH[1] + 1.9, EARTH[2]);
  const Bv = new THREE.Vector3(DIA_MOON[0] - 1.5, DIA_MOON[1] - 1.0, DIA_MOON[2]);
  const dashN = 26;
  return (<>
    {/* Earth */}
    <group position={EARTH}>
      <sprite scale={[13.5, 13.5, 1]}>
        <spriteMaterial map={glow()} color="#5a9ae8" transparent opacity={0.4} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
      <mesh castShadow>
        <sphereGeometry args={[EARTH_R, 36, 26]} />
        <meshToonMaterial map={eTex} gradientMap={LOOK_RAMP} />
      </mesh>
      {/* tiny house + tree on top, next to the rider */}
      <group position={[-1.9, EARTH_R - 0.32, 0.9]} rotation={[0, 0.4, 0.32]} scale={0.34}>
        <B p={[0, 0.75, 0]} s={[1.9, 1.5, 1.6]} m={wallMat('#e2d2ae')} />
        <mesh geometry={roofGeo(2.3, 2.0, 0.85)} material={roofMat('#b85a38', '#8a3f26')} position={[0, 1.5, 0]} castShadow />
        <B p={[0.35, 0.85, 0.82]} s={[0.5, 0.62, 0.06]} m={WIN_LIT()} shadow={false} />
      </group>
      <group position={[2.35, EARTH_R - 0.75, -0.7]} rotation={[0, 0, -0.42]} scale={0.42}>
        <Cy p={[0, 0.8, 0]} s={[0.3, 1.6, 0.3]} m={M('#4e3a28')} />
        <Sp p={[0, 2.15, 0]} s={[1.9, 1.7, 1.8]} m={M('#22523e')} />
      </group>
    </group>
    {/* diagram moon */}
    <group position={DIA_MOON}>
      <sprite scale={[10.5, 10.5, 1]}>
        <spriteMaterial map={glow()} color="#ffe9b0" transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </sprite>
      <mesh>
        <sphereGeometry args={[DIA_MOON_R, 32, 24]} />
        <meshBasicMaterial map={mTex} fog={false} />
      </mesh>
    </group>
    {/* dashed distance line, dashes march toward the moon */}
    {Array.from({length: dashN}, (_, i) => {
      const u = ((i / dashN + t * 0.045) % 1);
      const p = A.clone().lerp(Bv, u);
      const on = sm(0, 0.06, u) * (1 - sm(0.94, 1, u));
      return <Sp key={i} p={[p.x, p.y, p.z]} s={[0.17 * on + 0.001, 0.17 * on + 0.001, 0.17 * on + 0.001]}
        m={M('#ffd94d', {flat: true})} shadow={false} />;
    })}
    <Label p={[0.2, 10.4, -60]} main="384.000 km" sub="jarak bumi ke bulan" s={7.6} k={labelK} />
    {/* 9 mini Earths = keliling bumi x9 */}
    {Array.from({length: 9}, (_, i) => {
      const k = sm(ss(7) + 0.25 + i * 0.24, ss(7) + 0.6 + i * 0.24, t);
      if (k <= 0.01) return null;
      const x = -7.6 + i * 1.9, y = 0.85 + Math.sin(i * 0.9) * 0.12;
      return (
        <group key={i} position={[x, y, -56]} scale={k}>
          <mesh>
            <sphereGeometry args={[0.72, 24, 18]} />
            <meshToonMaterial map={eTex} gradientMap={LOOK_RAMP} />
          </mesh>
          <mesh rotation={[Math.PI / 2.25, 0, 0.3]}>
            <torusGeometry args={[0.78, 0.035, 8, 32]} />
            <meshBasicMaterial color="#ffd94d" />
          </mesh>
        </group>
      );
    })}
    <Label p={[0, 2.7, -56]} main="= keliling bumi × 9" s={7.2} k={nineK} accent="#7fd4ff" />
  </>);
};

// ---------- sudut overlay: ghost + parallel sight lines + 10 km segment ----------
const SudutFx: React.FC<{t: number; bike: Bike}> = ({t, bike}) => {
  const head = (b: Bike): P3 => [b.p[0] + 0.05, 1.52, b.p[2]];
  const line = (from: P3, col: string) => {
    const dir = new THREE.Vector3(...MOON_DIR);
    const n = 22;
    return Array.from({length: n}, (_, i) => {
      const u = (i + 0.5) / n, d = 2.2 + u * 46;
      const p = new THREE.Vector3(...from).addScaledVector(dir, d);
      const s = 0.07 + u * 0.3;
      return <Sp key={i} p={[p.x, p.y, p.z]} s={[s, s, s]} m={M(col, {flat: true})} shadow={false} />;
    });
  };
  const k = sm(ss(8) + 1.2, ss(8) + 1.9, t);
  return (<>
    <BikeMesh b={GHOST} t={t} helmet={false} />
    {/* ghost rider silhouette */}
    <group position={[GHOST.p[0] - 0.04, 0.3, GHOST.p[2]]}>
      <Sp p={[0, 1.2, 0]} s={[0.52, 0.52, 0.4]} m={GHOST_MAT} shadow={false} />
      <B p={[0.05, 0.72, 0]} s={[0.34, 0.62, 0.3]} m={GHOST_MAT} r={[0, 0, -0.15]} shadow={false} />
    </group>
    {k > 0.01 && line(head(GHOST), '#7fd4ff')}
    {k > 0.01 && line(head(bike), '#ffd94d')}
    {/* 10 km segment markers */}
    {[-5, 5].map((x) => (
      <group key={x} position={[x, 0, 2.9]}>
        <Cy p={[0, 0.85, 0]} s={[0.09, 1.7, 0.09]} m={M('#8a90a4')} />
        <B p={[0, 1.85, 0]} s={[0.55, 0.4, 0.06]} m={M('#ffd94d', {flat: true})} shadow={false} />
      </group>
    ))}
    <Tube a={[-5, 0.12, 2.9]} b={[5, 0.12, 2.9]} r={0.035} m={M('#ffd94d', {flat: true})} />
    <Label p={[0, 3.5, 2.9]} main="10 km" s={2.8} k={sm(ss(8) + 2.4, ss(8) + 3.0, t)} />
    <Label p={[-3.4, 6.4, -6]} main="sudutnya" sub="hampir sama" s={4.6} k={sm(ss(8) + 4.4, ss(8) + 5.1, t)} accent="#7fd4ff" />
  </>);
};

// ---------- parallax labels ----------
const ParallaxLabels: React.FC<{t: number; cam: THREE.Vector3}> = ({t, cam}) => {
  const moon = new THREE.Vector3(...MOON_DIR).multiplyScalar(300).add(cam);
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(...MOON_DIR), new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, new THREE.Vector3(...MOON_DIR)).normalize();
  const moonLabel = moon.clone().addScaledVector(up, -54).addScaledVector(right, -6);
  const items: {p: P3; a: P3; main: string; sub: string; s: number; win: [number, number]; accent?: string}[] = [
    {p: [-13.5, 4.95, -5.2], a: [-13.9, 3.9, -5.0], main: 'POHON', sub: 'dekat → cepat lewat', s: 3.4, win: [ss(10), ss(11) - 0.9]},
    {p: [8.5, 6.7, -12.5], a: [12.5, 5.4, -13.2], main: 'RUMAH', sub: 'agak jauh → lambat', s: 4.4, win: [ss(11), ss(12) - 0.3]},
    {p: [78, 26, -138], a: [85, 22, -150], main: 'GUNUNG', sub: 'jauh banget → diam', s: 21, win: [ss(12), ss(13) + 0.6]},
    {p: [moonLabel.x, moonLabel.y, moonLabel.z], a: [moon.x, moon.y - 25, moon.z],
      main: 'BULAN', sub: 'paling jauh → nempel terus', s: 62, win: [ss(13), ss(14) - 0.2], accent: '#ffe9b0'},
  ];
  return (<>
    {items.map((it, i) => {
      const k = fadeWin(t, it.win[0], it.win[1]);
      if (i >= 2) {   // far labels: same screen spot, nearer depth, scaled to match
        const wp = new THREE.Vector3(...it.p);
        const d = wp.distanceTo(cam), nd = i === 2 ? 30 : 14;
        const np = cam.clone().add(wp.sub(cam).multiplyScalar(nd / d));
        it = {...it, p: [np.x, np.y, np.z], s: it.s * nd / d};
      }
      return (
        <group key={i}>
          <Label p={it.p} main={it.main} sub={it.sub} s={it.s} k={k} accent={it.accent} cam={cam} />
          {i < 3 && <Leader a={[it.p[0], it.p[1] - it.s * 0.22, it.p[2]]} b={it.a} k={k} />}
        </group>
      );
    })}
  </>);
};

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
  // bottom-left of frame, camera-relative
  const fwd = new THREE.Vector3(0.42, -0.06, -0.9).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const p = cam.clone().addScaledVector(fwd, 12).addScaledVector(right, -3.3).addScaledVector(up, -5.35);
  return (
    <sprite ref={fxRef} frustumCulled={false} position={p} scale={[2.5, 0.54, 1]} renderOrder={9}>
      <spriteMaterial map={tex} transparent opacity={0.55} depthWrite={false} fog={false} />
    </sprite>
  );
};

export const SetBefore: React.FC<Props> = ({f, cam}) => {
  const t = f / 30;
  const shot = shotAt(f).name;
  const bike = bikeAt(t);
  const face = shot === 'ngintil' ? 'sly' as const : shot === 'naksir' ? 'love' as const : null;
  // warm lamp-pass light on the rider (brightens near each street lamp)
  const lampPhase = Math.abs(((bike.p[0] + 46) % 12 + 12) % 12 - 6) / 6;   // 0 at a lamp, 1 between
  return (<>
    <Village camX={cam.x} t={t} />
    {shot !== 'jarak' && <Moon cam={cam} t={t} face={face} />}
    {shot === 'naksir' && <Hearts cam={cam} t={t} />}
    {shot === 'jarak' && <Diagram t={t} />}
    {shot === 'sudut' && <SudutFx t={t} bike={bike} />}
    {shot === 'parallax' && <ParallaxLabels t={t} cam={cam} />}
    <BikeMesh b={bike} t={t} helmet={shot !== 'jarak' && !(shot === 'pulang' && t > ss(16) + 0.4)} beam={shot !== 'jarak'} />
    <pointLight position={[bike.p[0], 2.4, bike.p[2] + 1.6]} intensity={7 - lampPhase * 4}
      distance={10} decay={1.7} color="#ffb060" />
    <Watermark cam={cam} />
  </>);
};
export const SetAfter: React.FC<Props> = () => null;
