// KIT royalcourt: story extras from the director's build list (glassdrop/story/SHOTLIST.md §4):
// marble test pedestal, Delft bowl + wriggling tadpole, green grape, single wig hair, tailor's yard-rod + chalk "3 FT",
// lady's fan, "ROYAL SOCIETY 1661" crate, anvil-landing dust puff, smoke wisp, bullet smoke trail + ricochet streak,
// diagram stage (dark plinth), underwater bucket interior (caustics + bubbles).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {rcToon, rcGlowMat, rcAdd, Ink, M, Tb, G, Glow, Shaft, rng, cl, sm} from './mats';
import {paintWater, paintWood, rep} from './paint';
import {rcM, Contact} from './props';
import {RC_ANCHORS as A} from './anchors';

const cvT = (w: number, h: number, f: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let _x: ReturnType<typeof mkX> | null = null;
const mkX = () => ({
  marble: rcToon({color: '#f2ece0', ink: '#4a4060'}), marbleV: rcToon({color: '#3a3157', ink: '#100c24'}),
  delft: rcToon({map: cvT(512, 128, (g) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#2f4fa8'; g.fillStyle = '#2f4fa8'; g.lineWidth = 5; g.fillRect(0, 0, 512, 12); g.fillRect(0, 116, 512, 12);
    for (let i = 0; i < 8; i++) { const x = 32 + i * 64; g.beginPath(); g.arc(x, 64, 18, 0, 7); g.stroke(); for (let k = 0; k < 6; k++) { const a = k * 1.05; g.beginPath(); g.ellipse(x + Math.cos(a) * 26, 64 + Math.sin(a) * 26, 9, 4, a, 0, 7); g.fill(); } } }), ink: '#1a2a6a'}),
  water: (() => { const m = new THREE.MeshBasicMaterial({color: '#7ab8a0', transparent: true, opacity: 0.55, depthWrite: false}); m.userData.noInk = true; return m; })(), pond: rcToon({color: '#4a6a3a', ink: '#14240e'}),
  weed: rcToon({color: '#4f8a3a', ink: '#12300e'}), weedL: rcToon({color: '#7aae4a', ink: '#1a3a0e'}), lily: rcToon({color: '#5a9a44', ink: '#14300e', side: THREE.DoubleSide}),
  ripple: (() => { const m = new THREE.MeshBasicMaterial({color: '#e8fff4', transparent: true, opacity: 0.6, depthWrite: false}); m.userData.noInk = true; return m; })(),
  tad: rcToon({color: '#17131c', ink: '#050307'}), tadB: rcToon({color: '#2a2430', ink: '#050307'}), tadEye: rcGlowMat('#d8c88a', 1), gloss: rcGlowMat('#ffffff', 1.2),
  fin: (() => { const m = new THREE.MeshBasicMaterial({color: '#6a6a58', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false}); m.userData.noInk = true; return m; })(),
  grape: rcToon({color: '#9cc84a', ink: '#24400a'}), grapeHi: rcGlowMat('#f4ffd0', 1.1), stem: rcToon({color: '#7a5a2a'}),
  hair: rcToon({color: '#f0d27a', ink: '#6a4a10'}), chalk: (() => { const m = new THREE.MeshBasicMaterial({map: cvT(512, 128, (g) => { g.fillStyle = 'rgba(0,0,0,0)'; g.fillRect(0, 0, 512, 128); g.fillStyle = '#fbf8f0'; g.font = '900 96px "Archivo Black", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 0.95; g.fillText('3 FT', 256, 66);
    g.globalCompositeOperation = 'destination-out'; for (let k = 0; k < 400; k++) { g.fillRect(Math.random() * 512, Math.random() * 128, 3, 2); } }), transparent: true, depthWrite: false}); m.userData.noInk = true; return m; })(),
  rod: rcToon({map: cvT(1024, 32, (g) => { g.fillStyle = '#e8c88a'; g.fillRect(0, 0, 1024, 32); g.fillStyle = '#2a1b3d'; for (let i = 0; i <= 36; i++) { const x = 4 + i * (1016 / 36); g.fillRect(x, 0, 3, i % 12 === 0 ? 32 : i % 3 === 0 ? 20 : 12); } g.font = '900 18px Georgia'; for (const k of [12, 24]) g.fillText(String(k / 12), 4 + k * (1016 / 36) + 6, 28); }), ink: '#4a3010'}),
  fanA: rcToon({color: '#f2c6d0', ink: '#5a2a40', side: THREE.DoubleSide}), fanB: rcToon({color: '#9ad0e0', ink: '#1a4050', side: THREE.DoubleSide}),
  crate: rcToon({map: rep(paintWood('#c49a5e', 3, 88), 1, 1), ink: '#4a2a08'}), stencil: (() => { const m = new THREE.MeshBasicMaterial({map: cvT(512, 256, (g) => { g.clearRect(0, 0, 512, 256); g.fillStyle = 'rgba(40,24,30,.88)'; g.textAlign = 'center'; g.font = '900 64px Georgia, serif'; g.fillText('ROYAL', 256, 80); g.fillText('SOCIETY', 256, 150); g.font = '900 56px Georgia, serif'; g.fillText('1661', 256, 220); g.strokeStyle = 'rgba(40,24,30,.88)'; g.lineWidth = 6; g.strokeRect(20, 14, 472, 228); }), transparent: true, depthWrite: false}); m.userData.noInk = true; return m; })(),
  dust: rcToon({color: '#e8dcc8', ink: '#6a5a50'}), smoke: rcToon({color: '#dcd6e8', ink: '#5a5070'}), smokeD: rcToon({color: '#8a8498', ink: '#2a2440'}),
  plinth: rcToon({color: '#2c2640', ink: '#0a0816'}), plinthTop: rcToon({color: '#3a3352', ink: '#0a0816'}), backdrop: (() => { const m = new THREE.MeshBasicMaterial({map: cvT(256, 256, (g) => { const gr = g.createRadialGradient(128, 110, 10, 128, 128, 180); gr.addColorStop(0, '#4a4070'); gr.addColorStop(1, '#120e22'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); })}); m.userData.noInk = true; return m; })(),
  uwBack: (() => { const m = new THREE.MeshBasicMaterial({map: cvT(256, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#8fe0e0'); gr.addColorStop(0.35, '#2f9ab0'); gr.addColorStop(1, '#0e3a5a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 512); })}); m.userData.noInk = true; return m; })(),
  caustic: (() => { const t = cvT(256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = 'rgba(220,255,250,.55)'; g.lineWidth = 3; const r = rng(3); for (let k = 0; k < 40; k++) { const x = r() * 256, y = r() * 256, s = 14 + r() * 26; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + s, y - s * 0.4, x + s * 1.4, y + s * 0.5, x + s * 2, y + s * 0.1); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(),
  staves: rcToon({map: rep(paintWood('#5a7a6a', 10, 91, true), 2, 1), ink: '#0a2a2a', side: THREE.BackSide}), bubble: rcGlowMat('#ffffff', 1.3),
  bubbleB: (() => { const m = new THREE.MeshBasicMaterial({color: '#c8f6ff', transparent: true, opacity: 0.45, depthWrite: false}); m.userData.noInk = true; return m; })(),
  uwWall: (() => { const t = rep(paintWood('#6a5a3a', 5, 93, true), 3, 1); const m = new THREE.MeshBasicMaterial({map: t, color: '#4fa6b4', side: THREE.BackSide}); m.userData.noInk = true; return m; })(),
  uwHoop: (() => { const m = new THREE.MeshBasicMaterial({color: '#1e4a5a'}); m.userData.noInk = true; return m; })(),
  haze: (() => { const m = new THREE.MeshBasicMaterial({color: '#2f9aa8', transparent: true, opacity: 0.22, depthWrite: false}); m.userData.noInk = true; return m; })(),
  meniscus: rcGlowMat('#f0ffff', 1.5, {side: THREE.DoubleSide}),
  ripTex: (() => { const t = cvT(256, 256, (g) => { g.fillStyle = '#6fd2dc'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 4; const r = rng(9); for (let k = 0; k < 26; k++) { const x0 = r() * 256, y0 = r() * 256, w = 20 + r() * 40; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + w * 0.3, y0 - 8, x0 + w * 0.7, y0 + 8, x0 + w, y0); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t; })(),
});
export const XM = () => (_x ??= mkX());
const lathe = (pts: [number, number][], seg = 28) => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.userData.smooth = true; return g; };
const GC: Record<string, THREE.BufferGeometry> = {}; const lazy = (k: string, f: () => THREE.BufferGeometry) => (GC[k] ??= f());

/** marble test pedestal-table: baluster column, round top. origin = floor; top surface at PEDESTAL_TOP */
export const PEDESTAL_TOP = 0.62;
export const Pedestal: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const x = XM(), m = rcM();
  return <group position={p} rotation={[0, ry, 0]}>
    <M g={G.cyl} m={x.marbleV} p={[0, 0.04, 0]} s={[0.2, 0.08, 0.2]} />
    <mesh geometry={lazy('bal', () => lathe([[0.001, 0.08], [0.12, 0.08], [0.12, 0.12], [0.07, 0.16], [0.1, 0.3], [0.06, 0.46], [0.045, 0.52], [0.08, 0.56], [0.001, 0.56]]))} material={x.marble} castShadow />
    <mesh geometry={G.torus} material={m.gold} position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.1, 0.1, 0.3]} />
    <M g={G.cyl32} m={x.marbleV} p={[0, 0.575, 0]} s={[0.24, 0.03, 0.24]} /><M g={G.cyl32} m={x.marble} p={[0, 0.605, 0]} s={[0.22, 0.03, 0.22]} />
    <Contact r={0.26} />
  </group>;
};
/** blue-and-white Delft dish of POND water (green-tinted, weeds, a lily pad, ripples) with a tadpole that wriggles then holds the
 *  drop's pose (head-left, tail-right). t = seconds; hold = time it freezes. origin = dish foot. s = uniform scale */
export const DelftBowl: React.FC<{p: V3; t?: number; hold?: number; tadpole?: boolean; s?: number}> = ({p, t = 0, hold = 1.1, tadpole = true, s = 1}) => {
  const x = XM(), tt = Math.min(t, hold), w = t < hold ? 1 : Math.max(0, 1 - (t - hold) * 4), weeds: React.ReactNode[] = [], r = rng(17);
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = 0.07 + r() * 0.05, x0 = Math.cos(a) * d, z0 = Math.sin(a) * d; let q: V3 = [x0, 0.03, z0];
    for (let k = 1; k <= 4; k++) { const n: V3 = [x0 + Math.sin(k * 1.3 + i + t * 1.2) * 0.008, 0.03 + k * 0.013, z0 + Math.cos(k * 1.1 + i) * 0.006]; weeds.push(<Tb key={i + ':' + k} a={q} b={n} r={0.0022} m={k % 2 ? x.weed : x.weedL} sh={false} />); q = n; } }
  const rip = (t * 0.6) % 1;
  return <group position={p} scale={s}>
    <mesh geometry={lazy('bowl', () => lathe([[0.001, 0], [0.06, 0], [0.065, 0.015], [0.14, 0.07], [0.16, 0.1], [0.155, 0.105], [0.13, 0.075], [0.06, 0.025], [0.001, 0.025]]))} material={x.delft} castShadow />
    <M g={G.cyl} m={x.pond} p={[0, 0.026, 0]} s={[0.07, 0.004, 0.07]} sh={false} />
    {weeds}
    <M g={G.cyl} m={x.water} p={[0, 0.085, 0]} s={[0.142, 0.003, 0.142]} sh={false} />
    <mesh geometry={G.circ} material={x.lily} position={[-0.075, 0.0875, 0.05]} rotation={[-Math.PI / 2, 0, 0.6]} scale={[0.03, 0.03, 1]} />
    <mesh geometry={G.torus} material={x.ripple} position={[0.03, 0.0872, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[0.02 + rip * 0.07, 0.02 + rip * 0.07, 0.03]} />
    <mesh geometry={G.torus} material={x.ripple} position={[0.03, 0.0872, -0.01]} rotation={[Math.PI / 2, 0, 0]} scale={[0.01 + ((rip + 0.5) % 1) * 0.07, 0.01 + ((rip + 0.5) % 1) * 0.07, 0.03]} />
    {tadpole && <Tadpole p={[0.01 * Math.sin(tt * 3), 0.083, 0.01 * Math.cos(tt * 2)]} t={t} w={w} />}
  </group>;
};
/** tadpole: glossy BLACK round head-body, long wavy translucent finned tail (head -x, tail +x). w = wriggle amount (0 = frozen pose) */
export const Tadpole: React.FC<{p: V3; t?: number; w?: number; s?: number}> = ({p, t = 0, w = 1, s = 1}) => {
  const x = XM(), L = 0.075, N = 24;
  const geo = useMemo(() => { const g = new THREE.PlaneGeometry(1, 1, N, 1); g.userData.flat = true; return g; }, []);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) { const u = i % (N + 1) / N, top = i <= N ? 1 : -1, wid = 0.011 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - u * 0.4) + 0.002;
    const xx = 0.012 + u * L, zz = Math.sin(t * 13 - u * 6) * 0.012 * u * w + Math.sin(u * 5) * 0.004; pos.setXYZ(i, xx, top * wid, zz); }
  pos.needsUpdate = true; geo.computeVertexNormals();
  const spine: React.ReactNode[] = [];
  for (let i = 0; i < 10; i++) { const u0 = i / 10, u1 = (i + 1) / 10, z0 = Math.sin(t * 13 - u0 * 6) * 0.012 * u0 * w + Math.sin(u0 * 5) * 0.004, z1 = Math.sin(t * 13 - u1 * 6) * 0.012 * u1 * w + Math.sin(u1 * 5) * 0.004;
    spine.push(<Tb key={i} a={[0.012 + u0 * L, 0, z0]} b={[0.012 + u1 * L, 0, z1]} r={0.0035 * (1 - u0 * 0.85)} m={x.tad} sh={false} />); }
  return <group position={p} scale={s}>
    <M g={G.sph} m={x.tad} s={[0.017, 0.012, 0.015]} /><M g={G.sph} m={x.tad} p={[0.012, -0.001, 0]} s={[0.011, 0.008, 0.009]} />
    <M g={G.sph} m={x.gloss} p={[-0.006, 0.009, 0.004]} s={[0.006, 0.002, 0.004]} noInk /><M g={G.sph} m={x.gloss} p={[0.002, 0.0075, 0.006]} s={[0.002, 0.001, 0.0015]} noInk />
    {[-1, 1].map((sd) => <M key={sd} g={G.sph} m={x.tadEye} p={[-0.009, 0.005, sd * 0.009]} s={0.0028} noInk />)}
    <mesh geometry={geo} material={x.fin} rotation={[Math.PI / 2, 0, 0]} />
    {spine}
  </group>;
};
/** green grape (same size as the drop head by default: r = 0.0065). origin = bottom contact */
export const Grape: React.FC<{p: V3; r?: number; stem?: boolean; s?: number}> = ({p, r = 0.0068, stem = true, s = 1}) => {
  const x = XM();
  return <group position={p} scale={s}><M g={G.sph} m={x.grape} p={[0, r * 0.95, 0]} s={[r, r * 0.95, r]} sh /><M g={G.sph} m={x.grapeHi} p={[-r * 0.35, r * 1.35, r * 0.55]} s={[r * 0.22, r * 0.14, r * 0.1]} sh={false} noInk />
    {stem && <Tb a={[0, r * 1.85, 0]} b={[r * 0.3, r * 2.5, 0]} r={r * 0.09} m={x.stem} sh={false} />}</group>;
};
/** one wig hair (blond periwig curl), laid along +x. len m */
export const WigHair: React.FC<{p: V3; r?: V3; len?: number}> = ({p, r = [0, 0, 0], len = 0.11}) => {
  const x = XM(), segs: React.ReactNode[] = []; let a: V3 = [0, 0, 0];
  for (let i = 1; i <= 16; i++) { const u = i / 16, b: V3 = [u * len, Math.sin(u * 9) * 0.004 * u, Math.cos(u * 7) * 0.003]; segs.push(<Tb key={i} a={a} b={b} r={0.00045} m={x.hair} sh={false} />); a = b; }
  return <group position={p} rotation={r}>{segs}</group>;
};
/** tailor's yard-rod lying on the floor (3 ft = 0.914 m * scale k) + chalk "3 FT" beside it. a -> b along the floor */
export const YardRod: React.FC<{a: V3; b: V3; chalk?: boolean}> = ({a, b, chalk = true}) => {
  const x = XM(), d = new THREE.Vector3(b[0] - a[0], 0, b[2] - a[2]), len = d.length(), ang = Math.atan2(-d.z, d.x);
  return <group position={[a[0], 0, a[2]]} rotation={[0, ang, 0]}>
    <M m={x.rod} p={[len / 2, 0.008, 0]} s={[len, 0.014, 0.035]} />
    {[0, len].map((u) => <M key={u} m={rcM().gold} p={[u, 0.009, 0]} s={[0.02, 0.018, 0.04]} />)}
    {chalk && <M g={G.plane} m={x.chalk} p={[len / 2, 0.003, 0.11]} s={[0.36, 0.09, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />}
  </group>;
};
/** lady's folding fan. open 0..1 (0 = shut stick, 1 = full half-circle). origin = rivet, fan opens toward +y */
export const Fan: React.FC<{p: V3; r?: V3; open?: number; v?: 0 | 1; s?: number}> = ({p, r = [0, 0, 0], open = 1, v = 0, s = 1}) => {
  const x = XM(), m = rcM(), arc = 0.2 + open * 2.6, mat = v ? x.fanB : x.fanA;
  const g = useMemo(() => new THREE.RingGeometry(0.03, 0.13, 16, 1, Math.PI / 2 - arc / 2, arc), [arc]);
  return <group position={p} rotation={r} scale={s}>
    <mesh geometry={g} material={mat} castShadow />
    {Array.from({length: 9}, (_, i) => { const a2 = Math.PI / 2 - arc / 2 + (arc * i) / 8; return <Tb key={i} a={[0, 0, 0.002]} b={[Math.cos(a2) * 0.13, Math.sin(a2) * 0.13, 0.002]} r={0.0016} m={m.woodD} sh={false} />; })}
    <M g={G.sph} m={m.gold} s={0.007} />
  </group>;
};
/** wooden crate stencilled "ROYAL SOCIETY 1661". origin = floor centre, stencil faces +z */
export const RoyalSocietyCrate: React.FC<{p: V3; ry?: number; s?: number}> = ({p, ry = 0, s = 1}) => {
  const x = XM(), m = rcM();
  return <group position={p} rotation={[0, ry, 0]} scale={s}>
    <M m={x.crate} p={[0, 0.18, 0]} s={[0.55, 0.36, 0.4]} />
    {[-1, 1].map((sd) => <M key={sd} m={m.woodD} p={[sd * 0.26, 0.18, 0]} s={[0.04, 0.38, 0.42]} />)}
    <M m={m.woodD} p={[0, 0.37, 0]} s={[0.58, 0.03, 0.43]} />
    <M g={G.plane} m={x.stencil} p={[0, 0.18, 0.202]} s={[0.44, 0.22, 1]} sh={false} />
    <Contact r={0.38} />
  </group>;
};
/** dust puff ring when something heavy lands (anvil). t = s since impact */
export const DustPuff: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => {
  const x = XM(); if (t < 0 || t > 1.4) return null; const r = rng(7), out: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.28 + r() * 0.3, k = 1 - Math.exp(-t * 4), d = (0.2 + k * 0.6 * (0.7 + r() * 0.6)) * s, sz = (0.05 + r() * 0.05) * s * (0.5 + k) * Math.max(0, 1 - Math.max(0, t - 0.8) / 0.6);
    if (sz > 0.003) out.push(<M key={i} g={G.sph} m={x.dust} p={[p[0] + Math.cos(a) * d, p[1] + 0.04 * s + k * 0.08 * s * r(), p[2] + Math.sin(a) * d]} s={sz} sh={false} />); }
  return <group>{out}</group>;
};
/** thin rising smoke wisp (shot-off plume, gun barrel). t = seconds */
export const SmokeWisp: React.FC<{p: V3; t: number; s?: number; n?: number}> = ({p, t, s = 1, n = 8}) => {
  const x = XM(), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const ph = ((t * 0.7 + i / n) % 1), sz = 0.012 * s * (0.5 + ph * 2.2) * (1 - ph * 0.7);
    out.push(<M key={i} g={G.sph} m={i % 3 ? x.smoke : x.smokeD} p={[p[0] + Math.sin(ph * 6 + i) * 0.02 * s, p[1] + ph * 0.3 * s, p[2] + Math.cos(ph * 5 + i) * 0.01 * s]} s={sz} sh={false} />); }
  return <group>{out}</group>;
};
/** the shot in one piece for take 11: lead ball flies from `from` to the drop head `hit` (arrives at tHit), splats flat and
 *  ricochets toward `away`, with a smoke trail behind the incoming ball and a hot streak behind the ricochet. t = seconds (slow-mo friendly). */
export const BulletShot: React.FC<{from: V3; hit: V3; away: V3; t: number; tHit?: number; s?: number}> = ({from, hit, away, t, tHit = 0.5, s = 1}) => {
  const x = XM(), m = rcM(), out: React.ReactNode[] = [], k = 0.0065 * s;
  const L = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  if (t < tHit) { const u = cl(t / tHit), q = L(from, hit, u);
    out.push(<M key="b" g={G.sph} m={m.lead} p={q} s={k} />);
    for (let i = 1; i < 10; i++) { const uu = u - i * 0.035; if (uu < 0) break; const qq = L(from, hit, uu); out.push(<M key={'t' + i} g={G.sph} m={x.smoke} p={[qq[0], qq[1] + i * 0.0004, qq[2]]} s={k * (0.5 + i * 0.12)} sh={false} />); }
  } else { const u = t - tHit, q = L(hit, away, cl(u / 0.6)), flat = sm(0, 0.05, u);
    out.push(<group key="f" position={q} rotation={[u * 20, u * 14, 0.4]}><M g={G.sph} m={m.lead} s={[k * (1 + flat * 0.8), k * (1 - flat * 0.65), k * (1 + flat * 0.8)]} /></group>);
    for (let i = 1; i < 6; i++) { const uu = cl(u / 0.6) - i * 0.04; if (uu < 0) break; out.push(<Tb key={'s' + i} a={L(hit, away, uu)} b={L(hit, away, uu + 0.04)} r={k * 0.25 * (1 - i / 6)} m={m.flame} sh={false} />); }
    if (u < 0.35) { const r = rng(2); for (let i = 0; i < 8; i++) { const a = r() * 6.28, d = u * (0.05 + r() * 0.08) * s; out.push(<M key={'sp' + i} g={G.sph} m={m.flameW} p={[hit[0] + Math.cos(a) * d, hit[1] + Math.abs(Math.sin(a)) * d, hit[2] + (r() - 0.5) * d]} s={k * 0.2 * (1 - u / 0.35)} sh={false} noInk />); }
      out.push(<Glow key="fl" p={hit} s={0.06 * s * (1 - u / 0.35)} kind="star" />); }
  }
  return <group>{out}</group>;
};
/** neutral dark plinth for the half-section drop + the hammer test (takes 15-17). origin = floor; top at y = 0.8 */
export const DiagramStage: React.FC<{p?: V3}> = ({p = [A.macro[0], 0, A.macro[2]]}) => {
  const x = XM();
  return <Ink><group position={p}>
    <M g={G.plane} m={x.backdrop} p={[0, 1.0, -1.2]} s={[4, 3, 1]} sh={false} rc={false} />
    <M g={G.plane} m={x.plinth} p={[0, 0, 0]} s={[4, 4, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
    <M g={G.cyl32} m={x.plinth} p={[0, 0.39, 0]} s={[0.28, 0.78, 0.28]} /><M g={G.cyl32} m={x.plinthTop} p={[0, 0.79, 0]} s={[0.32, 0.03, 0.32]} />
    <pointLight position={[-0.4, 1.3, 0.6]} intensity={2.5} distance={4} color="#cfe0ff" />
  </group></Ink>;
};
/** underwater bucket interior (camera in the water): bright rippled SURFACE + meniscus line at the top, wide wet planks fading into
 *  blue-green depth haze, animated caustics on walls + floor, light rays from the surface, rising bubbles. The drop goes in separately
 *  (GlassDrop hot fading). origin = bucket bottom centre; surface at y = UW_SURFACE */
export const UW_SURFACE = 0.48;
export const UnderwaterStage: React.FC<{p?: V3; t?: number; bubbles?: number}> = ({p = [60, 0, 0], t = 0, bubbles = 1}) => {
  const x = XM(), R = 0.32, Y = UW_SURFACE, cau = useMemo(() => rcAdd(x.caustic, '#d8fff8', 0.75), []), rip = useMemo(() => { const m = new THREE.MeshBasicMaterial({map: x.ripTex, color: new THREE.Color(1.25, 1.35, 1.35), side: THREE.DoubleSide}); m.userData.noInk = true; return m; }, []);
  const r = rng(5), bb: React.ReactNode[] = [];
  (cau.map as THREE.Texture).offset.set(t * 0.05, t * 0.03); (cau.map as THREE.Texture).repeat.set(2, 2); x.ripTex.offset.set(t * 0.03, -t * 0.02);
  for (let i = 0; i < 30 * bubbles; i++) { const ph = (t * (0.25 + r() * 0.3) + r()) % 1, a = r() * 6.28, d = r() * R * 0.85, q: V3 = [Math.cos(a) * d + Math.sin(ph * 9 + i) * 0.006, 0.03 + ph * (Y - 0.04), Math.sin(a) * d], sz = 0.003 + r() * 0.006;
    bb.push(<group key={i} position={q}><mesh geometry={G.sph} material={x.bubbleB} scale={sz} /><mesh geometry={G.sph} material={x.bubble} position={[-sz * 0.35, sz * 0.4, sz * 0.6]} scale={sz * 0.35} /></group>); }
  return <Ink><group position={p}>
    <mesh geometry={lazy('uwB', () => new THREE.CylinderGeometry(R, R * 0.92, Y + 0.12, 40, 1, true))} material={x.uwWall} position={[0, (Y + 0.12) / 2, 0]} />
    {[0.12, 0.32].map((y) => <mesh key={y} geometry={G.torus} material={x.uwHoop} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[R * 0.985, R * 0.985, 0.25]} />)}
    <M g={G.cyl32} m={x.uwWall} p={[0, 0, 0]} s={[R * 0.92, 0.01, R * 0.92]} />
    <mesh geometry={G.plane} material={cau} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[R * 1.8, R * 1.8, 1]} />
    <mesh geometry={G.plane} material={cau} position={[0, Y * 0.5, -R * 0.88]} scale={[R * 1.8, Y, 1]} />
    {/* depth haze: blue-green veils between the camera and the far wall */}
    {[-0.6, -0.25, 0.1].map((z) => <mesh key={z} geometry={G.plane} material={x.haze} position={[0, Y * 0.5, z * R]} scale={[R * 2, Y, 1]} />)}
    {/* the surface seen from below: bright ripples, meniscus line where it meets the wall, air above */}
    <mesh geometry={G.circ} material={rip} position={[0, Y, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[R, R, 1]} />
    <mesh geometry={G.torus} material={x.meniscus} position={[0, Y - 0.004, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[R * 0.99, R * 0.99, 0.45]} />
    <mesh geometry={G.plane} material={x.meniscus} position={[0, Y - 0.003, -R * 0.86]} scale={[R * 1.9, 0.006, 1]} />
    {[-0.12, 0.0, 0.14].map((xx, i) => <Shaft key={i} from={[xx, Y, -0.05 * i]} to={[xx + 0.05, 0.02, 0.04 - 0.05 * i]} w={0.06} op={0.18} c="#dffffa" />)}
    {bb}
    <pointLight position={[0, Y + 0.1, 0.2]} intensity={2} distance={2} color="#9ff0ff" />
  </group></Ink>;
};
