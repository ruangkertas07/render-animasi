// KIT royalcourt: props. Sized to the engine cast (heads ~1.35 m up, hands = 3 cm balls at ~0.45 m).
// Every prop: origin = its natural contact point (floor / grip / base), +y up, faces +z unless stated.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {drawMatcap} from '../../look/draw';
import {rcToon, rcGlowMat, M, Tb, G, Glow, rng, cl, sm} from './mats';
import {paintVelvet, paintWood, paintRings, paintGilt, paintLinen, rep} from './paint';

// ---------- shared materials (lazy singleton; canvas painters need the DOM) ----------
let _m: ReturnType<typeof mk> | null = null;
const mk = () => {
  const mc = (k: 'chrome' | 'brass', ink: string) => { const m = new THREE.MeshMatcapMaterial({matcap: drawMatcap(k)}); m.userData.ink = ink; return m; };
  const wd = (c: string, pl = 4, seed = 3, v = false, rx = 1, ry = 1) => { const t = paintWood(c, pl, seed, v); t.repeat.set(rx, ry); return rcToon({map: t, ink: new THREE.Color(c).multiplyScalar(0.3).getStyle()}); };
  return {
    gold: mc('brass', '#4a2a10'), steel: mc('chrome', '#1e2238'),
    goldT: rcToon({color: '#e8b445', ink: '#5a3410'}), giltT: rcToon({map: rep(paintGilt(), 1, 1), ink: '#5a3410'}),
    iron: rcToon({color: '#62687a', ink: '#16142a'}), ironD: rcToon({color: '#41454f', ink: '#100e20'}), ironHot: rcToon({color: '#9aa0b0', ink: '#16142a'}),
    wood: wd('#9a6034', 3, 11, true), woodD: wd('#5e3420', 3, 12, true), woodL: wd('#c48a52', 3, 13, true), walnut: wd('#6e3a22', 2, 21),
    bark: rcToon({map: rep(paintWood('#7a4a2a', 6, 31, true), 2, 1), ink: '#2a1408'}), rings: rcToon({map: paintRings(), ink: '#4a2a10'}),
    velvet: rcToon({map: rep(paintVelvet(), 2, 2), ink: '#4a0a18'}), velvetB: rcToon({map: rep(paintVelvet('#283f8f'), 2, 2), ink: '#0e1440'}), velvetK: rcToon({color: '#26202e', ink: '#08060e'}), redV: rcToon({color: '#b3202e', ink: '#3e0612'}),
    linen: rcToon({map: rep(paintLinen(), 2, 1), ink: '#5a5070'}), cream: rcToon({color: '#f4ead2', ink: '#5a4a50'}), wax: rcToon({color: '#fbf1d8', ink: '#6a5a50'}),
    ermine: rcToon({color: '#fbf6ee', ink: '#4a4050'}), black: rcToon({color: '#242030', ink: '#0a0812'}),
    ruby: rcToon({color: '#e0283a', ink: '#40060e'}), sapph: rcToon({color: '#2c5ae0', ink: '#0a1450'}), emer: rcToon({color: '#2aa860', ink: '#06301a'}), pearl: rcToon({color: '#fff8f0', ink: '#5a5060'}),
    apple: rcToon({color: '#d83a2a'}), orange: rcToon({color: '#f2962a'}), grape: rcToon({color: '#7a3a8a'}), grapeG: rcToon({color: '#a8c24a'}), pear: rcToon({color: '#c8c84a'}), lemon: rcToon({color: '#f2d84a'}),
    pie: rcToon({color: '#d9a04a'}), bread: rcToon({color: '#c98a3a'}), wine: rcToon({color: '#6a0e22', ink: '#200008'}), pewter: rcToon({color: '#a6acc0', ink: '#2a2c40'}),
    leaf: rcToon({color: '#5f9a48', ink: '#1a3a1a'}), leafL: rcToon({color: '#8ab84a', ink: '#24401a'}), soil: rcToon({color: '#4a3020'}),
    delft: rcToon({color: '#f2f0ea', ink: '#24306a'}), delftB: rcToon({color: '#2f4fa8', ink: '#0e1440'}),
    lead: rcToon({color: '#8d9098', emissive: '#22242a', ink: '#24263a'}), leadHi: rcGlowMat('#f4f6fa', 1.1), brass: rcToon({color: '#e8b440', emissive: '#3a2400', ink: '#4a2a08'}), flintS: rcToon({color: '#3a3440'}),
    flame: rcGlowMat('#ffd36a', 2.2), flameW: rcGlowMat('#fff6d8', 2.6),
    blob: (() => { const m = new THREE.MeshBasicMaterial({color: '#1b1033', transparent: true, opacity: 0.32, depthWrite: false}); m.userData.noInk = true; return m; })(),
  };
};
export const rcM = () => (_m ??= mk());
export type RcMats = ReturnType<typeof rcM>;

const lathe = (pts: [number, number][], seg = 28) => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg); g.userData.smooth = true; return g; };
const GC: Record<string, THREE.BufferGeometry> = {}; const lazy = (k: string, f: () => THREE.BufferGeometry) => (GC[k] ??= f());

/** soft contact shadow under props (always on — beats Rick) */
export const Contact: React.FC<{p?: V3; r: number; op?: number}> = ({p = [0, 0, 0], r, op = 1}) => { const m = rcM(); return <mesh geometry={G.circ} material={m.blob} position={[p[0], p[1] + 0.004, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r, 1]} renderOrder={1} userData={{noInk: true}} visible={op > 0} />; };

// ======================= ANVIL on a wooden block =======================
/** London-pattern anvil on a banded tree-stump block (block=false: straight on the floor). Origin = floor centre, horn points +x.
 *  Top face at anvilTop(block). crack 0..1 = a straight crack line draws across the face and down the waist (front + back);
 *  split 0..1 = the two halves (heel | horn) tip apart and fall (clean break, no shrapnel); chips = s since the blow (a few small chips). */
export const ANVIL_TOP = 0.52;
const anvilShape = (pts: [number, number][]) => { const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.ExtrudeGeometry(sh, {depth: 0.12, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 4}); g.translate(0, 0, -0.06); return g; };
const anvilHalfL = () => lazy('anvL', () => anvilShape([[-0.15, 0], [0, 0], [0, 0.245], [-0.24, 0.245], [-0.255, 0.215], [-0.13, 0.19], [-0.07, 0.15], [-0.075, 0.07], [-0.15, 0.04]]));
const anvilHalfR = () => lazy('anvR', () => anvilShape([[0, 0], [0.15, 0], [0.15, 0.04], [0.075, 0.07], [0.068, 0.15], [0.17, 0.165], [0.37, 0.215], [0.17, 0.245], [0, 0.245]]));
export const anvilTop = (block = true) => (block ? 0.28 : 0) + 0.24;
export const Anvil: React.FC<{p?: V3; ry?: number; crack?: number; split?: number; chips?: number; block?: boolean}> = ({p = [0, 0, 0], ry = 0, crack = 0, split = 0, chips = -1, block = true}) => {
  const m = rcM(), bh = block ? 0.28 : 0, top = bh + 0.24, sp = cl(split);
  const hornG = lazy('horn', () => { const g = new THREE.ConeGeometry(0.06, 0.2, 18); g.rotateZ(-Math.PI / 2); return g; });
  // each half pivots about its outer bottom edge (x = +-0.13 at the base) and drops a little
  const half = (side: number) => { const piv = side * 0.15, ang = -side * sm(0, 0.8, sp) * 1.45, fall = sm(0.35, 1, sp);
    return <group position={[piv + side * fall * (block ? 0.16 : 0.04), bh * (1 - fall), 0]} rotation={[0, 0, ang]}><group position={[-piv, 0, 0]}>
      <mesh geometry={side < 0 ? anvilHalfL() : anvilHalfR()} material={m.iron} castShadow receiveShadow />
      <M m={m.ironHot} p={[side * (side < 0 ? 0.12 : 0.08), 0.2465, 0]} s={[side < 0 ? 0.24 : 0.16, 0.003, 0.11]} sh={false} noInk />
      {side < 0 && <M m={m.black} p={[-0.17, 0.248, 0]} s={[0.022, 0.002, 0.022]} sh={false} noInk />}
      {sp > 0 && <M m={m.ironHot} p={[side * 0.001, 0.12, 0]} s={[0.002, 0.24, 0.12]} sh={false} noInk />}
    </group></group>; };
  const k = cl(crack), ln: React.ReactNode[] = [];
  if (k > 0 && sp < 0.05) { const zag = (y: number) => (Math.sin(y * 180) * 0.004);
    const yEnd = top - k * (top - bh); for (const z of [0.066, -0.066]) { let y0 = top; while (y0 > yEnd + 0.001) { const y1 = Math.max(yEnd, y0 - 0.02); ln.push(<Tb key={z + ':' + y0} a={[zag(y0), y0, z]} b={[zag(y1), y1, z]} r={0.0035} m={m.black} sh={false} />); y0 = y1; } }
    ln.push(<Tb key="top" a={[0, top + 0.002, -0.066]} b={[0, top + 0.002, 0.066]} r={0.0035} m={m.black} sh={false} />);
    if (k < 1) ln.push(<Glow key="g" p={[0, yEnd, 0.07]} s={0.12} kind="star" />); }
  const r = rng(9), ch: React.ReactNode[] = [];
  if (chips >= 0 && chips < 1.4) for (let i = 0; i < 6; i++) { const vx = (r() - 0.5) * 1.2, vy = 0.6 + r() * 1.0, vz = 0.3 + r() * 0.6, t = chips, y = top + vy * t - 4.9 * t * t;
    if (y > 0.01) ch.push(<M key={i} m={m.ironD} p={[vx * t, y, 0.07 + vz * t]} s={0.007 + r() * 0.008} r={[t * 9 + i, t * 7, i]} sh={false} />); }
  return <group position={p} rotation={[0, ry, 0]}>
    {block && <><M g={G.cyl} m={m.bark} p={[0, 0.14, 0]} s={[0.2, 0.28, 0.2]} /><M g={G.cyl} m={m.rings} p={[0, 0.281, 0]} s={[0.19, 0.004, 0.19]} sh={false} />
      {[0.05, 0.23].map((y) => <M key={y} g={G.cyl} m={m.ironD} p={[0, y, 0]} s={[0.205, 0.022, 0.205]} sh={false} />)}</>}
    {half(-1)}{half(1)}
    {ln}{ch}
    <Contact r={0.32 + sp * 0.1} />
  </group>;
};

// ======================= HAMMERS =======================
/** hammer. Origin = grip (end of the handle), handle along +y, striking face toward +x. kind 'hand' (0.32 m) or 'sledge' (0.62 m, the duke's "bigger hammer") */
export const Hammer: React.FC<{p?: V3; r?: V3; kind?: 'hand' | 'sledge'; s?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], kind = 'hand', s = 1}) => {
  const m = rcM(), big = kind === 'sledge', L = big ? 0.62 : 0.32, hw = big ? 0.2 : 0.12, hh = big ? 0.085 : 0.045;
  return <group position={p} rotation={r} scale={s}>
    <Tb a={[0, 0, 0]} b={[0, L, 0]} r={big ? 0.016 : 0.011} m={m.woodL} />
    <M g={G.cyl} m={m.woodD} p={[0, 0.02, 0]} s={[big ? 0.019 : 0.013, 0.04, big ? 0.019 : 0.013]} />
    <M m={m.iron} p={[0, L + hh * 0.3, 0]} s={[hw, hh, hh]} />
    <M g={G.cyl} m={m.ironHot} p={[hw / 2 + 0.006, L + hh * 0.3, 0]} s={[hh * 0.62, 0.014, hh * 0.62]} r={[0, 0, Math.PI / 2]} />
    {big ? <M g={G.cyl} m={m.ironHot} p={[-hw / 2 - 0.006, L + hh * 0.3, 0]} s={[hh * 0.62, 0.014, hh * 0.62]} r={[0, 0, Math.PI / 2]} />
      : <M m={m.iron} p={[-hw / 2 - 0.02, L + hh * 0.3 + 0.008, 0]} s={[0.045, hh * 0.5, hh * 0.7]} r={[0, 0, -0.4]} />}
    <M m={m.ironD} p={[0, L + hh * 0.3, 0]} s={[hh * 0.6, hh + 0.006, hh + 0.006]} />
  </group>;
};
/** swing curve for a hammer strike: returns rotation (rad, about the swing axis) at time t (s) with impact at tHit.
 *  wind-up back (+1.6 rad) -> fast strike to 0 at tHit -> BOUNCE back up (the drop does not break) -> settle. */
export function hammerSwing(t: number, tHit: number, bounce = 1) {
  const u = t - tHit;
  if (u < -0.55) return 0.2 * sm(-1.2, -0.55, u) + 1.4 * sm(-0.9, -0.55, u);
  if (u < 0) { const k = cl((u + 0.55) / 0.55); return 1.6 * (1 - k * k * k); }
  const b = Math.exp(-u * 5) * Math.sin(Math.min(u * 14, Math.PI)) * 0.9 * bounce; return b + (u > 0.22 ? 0.25 * sm(0.22, 0.7, u) : 0);
}

// ======================= SPARKS (hammer / bullet impact) =======================
/** chunky toon sparks + white flash star. t = seconds since impact. n sparks, size s. Time-driven, deterministic (seed). */
export const Sparks: React.FC<{p: V3; t: number; n?: number; s?: number; seed?: number; up?: V3}> = ({p, t, n = 16, s = 1, seed = 3, up = [0, 1, 0]}) => {
  const m = rcM(); if (t < 0 || t > 0.9) return null;
  const r = rng(seed), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, el = 0.15 + r() * 1.1, sp = (1.6 + r() * 2.2) * s, d: V3 = [Math.cos(a) * Math.cos(el), Math.sin(el) * (up[1] >= 0 ? 1 : -1), Math.sin(a) * Math.cos(el)];
    const tt = t * (0.9 + r() * 0.3), q: V3 = [p[0] + d[0] * sp * tt, p[1] + d[1] * sp * tt - 3 * tt * tt * s, p[2] + d[2] * sp * tt];
    const tail: V3 = [q[0] - d[0] * 0.09 * s, q[1] - d[1] * 0.09 * s + 0.03 * s * tt, q[2] - d[2] * 0.09 * s], life = 1 - tt / (0.45 + r() * 0.35);
    if (life <= 0) continue;
    out.push(<Tb key={i} a={tail} b={q} r={0.0011 * s * (0.5 + life)} m={life > 0.5 ? m.flameW : m.flame} sh={false} />);
    if (i % 3 === 0) out.push(<Glow key={'g' + i} p={q} s={0.05 * s * life} c="#ffcf6a" kind="glowO" op={life} />);
  }
  const fl = Math.max(0, 1 - t / 0.12);
  return <group>{out}{fl > 0 && <><Glow p={p} s={0.35 * s * (0.6 + fl)} kind="star" op={fl} c="#fff6d0" /><Glow p={p} s={0.5 * s} kind="glowO" op={fl * 0.8} /></>}</group>;
};

// ======================= FLINTLOCK PISTOL =======================
/** 1660s flintlock. Origin = grip centre, barrel along +x, muzzle at PISTOL_MUZZLE. fire = seconds since the shot (-1 = not fired):
 *  cock snaps forward, flash-pan puff, muzzle flash (2 frames white star + orange cone) and a toon smoke puff that grows and drifts. */
export const PISTOL_MUZZLE: V3 = [0.42, 0.064, 0];
export const Pistol: React.FC<{p?: V3; r?: V3; s?: number; fire?: number}> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, fire = -1}) => {
  const m = rcM(), cock = fire >= 0 ? 0.0 : 0.7;
  const gripG = lazy('grip', () => { const sh = new THREE.Shape(); sh.moveTo(-0.02, 0.05); sh.quadraticCurveTo(-0.05, -0.02, -0.075, -0.09); sh.quadraticCurveTo(-0.06, -0.125, -0.02, -0.115); sh.quadraticCurveTo(0.0, -0.06, 0.04, 0.02); sh.lineTo(0.2, 0.04); sh.lineTo(0.2, 0.065); sh.lineTo(-0.02, 0.065); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: 0.032, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 10}); g.translate(0, 0, -0.016); return g; });
  return <group position={p} rotation={r} scale={s}>
    <mesh geometry={gripG} material={m.walnut} castShadow />
    <M g={G.sph} m={m.brass} p={[-0.07, -0.108, 0]} s={[0.028, 0.025, 0.024]} />
    <Tb a={[0.02, 0.066, 0]} b={[PISTOL_MUZZLE[0] - 0.02, PISTOL_MUZZLE[1], 0]} r={0.0135} m={m.ironD} />
    <M g={G.cyl} m={m.brass} p={[PISTOL_MUZZLE[0] - 0.012, PISTOL_MUZZLE[1], 0]} s={[0.019, 0.024, 0.019]} r={[0, 0, Math.PI / 2]} />
    <M g={G.cone} m={m.brass} p={[PISTOL_MUZZLE[0] - 0.004, PISTOL_MUZZLE[1], 0]} s={[0.022, 0.016, 0.022]} r={[0, 0, -Math.PI / 2]} />
    {[0.13, 0.24].map((x) => <M key={x} g={G.cyl} m={m.brass} p={[x, 0.062, 0]} s={[0.016, 0.01, 0.016]} r={[0, 0, Math.PI / 2]} />)}
    <M m={m.walnut} p={[0.17, 0.047, 0]} s={[0.26, 0.022, 0.03]} />
    <M g={G.cyl} m={m.gold} p={[0.05, 0.066, 0]} s={[0.0125, 0.016, 0.0125]} r={[0, 0, Math.PI / 2]} />
    <Tb a={[0.06, 0.034, 0]} b={[0.38, 0.034, 0]} r={0.005} m={m.woodD} />
    {/* lock: plate, cock with flint, frizzen, pan */}
    <M m={m.steel} p={[0.03, 0.055, 0.017]} s={[0.07, 0.022, 0.004]} />
    <group position={[0.005, 0.07, 0.024]} rotation={[0, 0, cock]}><M m={m.steel} p={[0.006, 0.02, 0]} s={[0.012, 0.042, 0.008]} r={[0, 0, 0.3]} /><M m={m.flintS} p={[0.018, 0.04, 0]} s={[0.02, 0.012, 0.012]} /><M m={m.steel} p={[0.018, 0.048, 0]} s={[0.022, 0.006, 0.012]} /></group>
    <M m={m.steel} p={[0.045, 0.078, 0.02]} s={[0.006, 0.026, 0.008]} r={[0, 0, fire >= 0 ? -0.6 : 0]} />
    <M m={m.gold} p={[0.045, 0.064, 0.02]} s={[0.016, 0.005, 0.01]} />
    {/* trigger + guard */}
    <M m={m.gold} p={[0.012, 0.03, 0]} s={[0.004, 0.022, 0.004]} r={[0, 0, 0.3]} />
    <mesh geometry={G.torus} material={m.gold} position={[0.015, 0.03, 0]} scale={[0.022, 0.018, 0.04]} rotation={[0, 0, Math.PI]} castShadow />
    {fire >= 0 && <MuzzleFlash p={PISTOL_MUZZLE} t={fire} />}
    {fire >= 0 && fire < 0.4 && <Glow p={[0.045, 0.085, 0.02]} s={0.06 * (1 - fire / 0.4)} kind="glowO" />}
  </group>;
};
/** muzzle flash + toon smoke puff, along +x. t = seconds since the shot */
export const MuzzleFlash: React.FC<{p: V3; t: number; s?: number}> = ({p, t, s = 1}) => {
  const m = rcM(), smoke = useMemo(() => rcToon({color: '#f6f4f0', emissive: '#8a8680', ink: '#6a6670'}), []);
  const fl = t < 0.1 ? 1 - t / 0.1 : 0, puffs: React.ReactNode[] = [], r = rng(17);
  for (let i = 0; i < 14; i++) { const d = r() * 0.3 + 0.04, a = (r() - 0.5) * 0.9, b = (r() - 0.5) * 0.9, g = Math.min(1, t / (0.15 + r() * 0.2)), sz = (0.025 + r() * 0.04) * (0.4 + 1.6 * g) * (1 + t * 0.5);
    if (t > 2.4) continue;
    puffs.push(<M key={i} g={G.sph} m={smoke} p={[p[0] + d * g * 1.2 + t * 0.05, p[1] + a * d * g * 0.7 + t * 0.06, p[2] + b * d * g * 0.7]} s={sz * Math.max(0, 1 - Math.max(0, t - 1.6) / 0.8)} sh={false} />); }
  return <group scale={s}>
    {fl > 0 && <><mesh geometry={lazy('mzc', () => { const g = new THREE.ConeGeometry(0.05, 0.22, 12, 1, true); g.rotateZ(-Math.PI / 2); g.translate(0.11, 0, 0); return g; })} material={m.flameW} position={p} scale={[fl, 1, 1]} />
      <Glow p={[p[0] + 0.06, p[1], p[2]]} s={0.45 * fl + 0.1} kind="star" c="#fff4d0" /><Glow p={[p[0] + 0.08, p[1], p[2]]} s={0.6} kind="glowO" op={fl} /></>}
    {puffs}
  </group>;
};
/** 1660s LEAD BALL (round, dull grey, a small casting nub + soft highlight). flat 0..1 = splats into an irregular grey disc (soft lead) */
export const Bullet: React.FC<{p: V3; flat?: number; spin?: number; s?: number}> = ({p, flat = 0, spin = 0, s = 1}) => {
  const m = rcM(), k = 0.0065 * s, f = cl(flat);
  return <group position={p} rotation={[spin, spin * 0.7, 0]}>
    <M g={G.sph} m={m.lead} s={[k * (1 + f * 0.9), k * (1 - f * 0.7), k * (1 + f * 0.9)]} />
    {f < 0.3 && <M g={G.cyl} m={m.lead} p={[0, k * 0.95, 0]} s={[k * 0.22, k * 0.2, k * 0.22]} sh={false} />}
    {f > 0.3 && [0, 1, 2, 3, 4].map((i) => { const a = i * 1.26 + 0.3; return <M key={i} g={G.sph} m={m.lead} p={[Math.cos(a) * k * 1.55 * f, 0, Math.sin(a) * k * 1.55 * f]} s={[k * 0.5 * f, k * 0.22, k * 0.45 * f]} sh={false} />; })}
    <M g={G.sph} m={m.leadHi} p={[-k * 0.35, k * (0.55 - f * 0.25), k * 0.55]} s={[k * 0.22, k * 0.14, k * 0.1]} sh={false} noInk />
  </group>;
};
export {Bullet as LeadBall};

// ======================= REGALIA =======================
/** St Edward's-style crown. Origin = bottom of the band, ~0.2 m tall (fits the engine heads ~0.5 m wide when s ~1.6) */
export const Crown: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r, s = 1}) => {
  const m = rcM(), R0 = 0.085, out: React.ReactNode[] = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, x = Math.sin(a) * R0, z = Math.cos(a) * R0;
    if (i % 2 === 0) out.push(<group key={i} position={[x, 0.07, z]} rotation={[0, a, 0]}><M m={m.gold} p={[0, 0.025, 0]} s={[0.014, 0.05, 0.008]} /><M m={m.gold} p={[0, 0.03, 0]} s={[0.04, 0.014, 0.008]} /><M g={G.sph} m={m.pearl} p={[0, 0.058, 0]} s={0.008} /></group>);
    else out.push(<group key={i} position={[x, 0.07, z]} rotation={[0, a, 0]}><M g={G.cone} m={m.gold} p={[0, 0.02, 0]} s={[0.016, 0.04, 0.008]} /><M g={G.sph} m={m.pearl} p={[0, 0.045, 0]} s={0.007} /></group>);
    out.push(<M key={'j' + i} g={G.sph} m={[m.ruby, m.sapph, m.emer, m.sapph][i % 4]} p={[x * 1.07, 0.035, z * 1.07]} s={[0.012, 0.014, 0.008]} />); }
  return <group position={p} rotation={r} scale={s}>
    <mesh geometry={G.hemi} material={m.redV} position={[0, 0.06, 0]} scale={[0.082, 0.1, 0.082]} castShadow />
    <M g={G.cyl32} m={m.gold} p={[0, 0.035, 0]} s={[R0, 0.07, R0]} />
    <mesh geometry={G.torus} material={m.ermine} position={[0, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[R0 * 1.02, R0 * 1.02, 0.18]} castShadow />
    {[0, Math.PI / 2].map((a) => <mesh key={a} geometry={lazy('arch', () => { const g = new THREE.TorusGeometry(1, 0.08, 8, 30, Math.PI); g.userData.smooth = true; return g; })} material={m.gold} position={[0, 0.07, 0]} rotation={[0, a, 0]} scale={[R0 * 0.95, R0 * 1.3, R0 * 0.95]} castShadow />)}
    <M g={G.sph} m={m.gold} p={[0, 0.2, 0]} s={0.018} /><M m={m.gold} p={[0, 0.23, 0]} s={[0.008, 0.034, 0.008]} /><M m={m.gold} p={[0, 0.235, 0]} s={[0.026, 0.008, 0.008]} />
    {out}
  </group>;
};
/** sceptre with the cross. Origin = grip centre, along +y, 0.55 m */
export const Sceptre: React.FC<{p?: V3; r?: V3; s?: number}> = ({p = [0, 0, 0], r, s = 1}) => {
  const m = rcM();
  return <group position={p} rotation={r} scale={s}>
    <Tb a={[0, -0.18, 0]} b={[0, 0.36, 0]} r={0.009} m={m.gold} />
    {[-0.18, -0.05, 0.12, 0.3].map((y, i) => <M key={y} g={G.sph} m={i % 2 ? m.gold : m.ruby} p={[0, y, 0]} s={[0.016, 0.013, 0.016]} />)}
    <M g={G.sph} m={m.gold} p={[0, 0.39, 0]} s={0.028} /><mesh geometry={G.torus} material={m.pearl} position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.029, 0.029, 0.15]} />
    <M m={m.gold} p={[0, 0.44, 0]} s={[0.008, 0.05, 0.008]} /><M m={m.gold} p={[0, 0.45, 0]} s={[0.032, 0.008, 0.008]} /><M g={G.sph} m={m.sapph} p={[0, 0.4, 0.026]} s={0.009} />
  </group>;
};
/** goblet (gold / pewter). Origin = foot. wine: fill level 0..1 */
export const Goblet: React.FC<{p?: V3; s?: number; kind?: 'gold' | 'pewter'; wine?: number}> = ({p = [0, 0, 0], s = 1, kind = 'gold', wine = 0.7}) => {
  const m = rcM(), g = lazy('gob', () => lathe([[0.001, 0], [0.032, 0], [0.034, 0.006], [0.012, 0.014], [0.007, 0.03], [0.012, 0.05], [0.007, 0.06], [0.01, 0.075], [0.036, 0.09], [0.044, 0.13], [0.046, 0.15], [0.042, 0.152], [0.038, 0.12], [0.001, 0.09]]));
  return <group position={p} scale={s}><mesh geometry={g} material={kind === 'gold' ? m.gold : m.pewter} castShadow />
    {wine > 0 && <M g={G.cyl} m={m.wine} p={[0, 0.095 + wine * 0.045, 0]} s={[0.036 + wine * 0.006, 0.004, 0.036 + wine * 0.006]} sh={false} noInk />}
    <M g={G.sph} m={m.ruby} p={[0, 0.05, 0.012]} s={0.005} sh={false} noInk /></group>;
};
/** velvet cushion with gold tassels + piping. Origin = bottom centre. top surface at y ~ 0.07*s */
export const CUSHION_TOP = 0.087;   // top of the cushion at s = 1 (multiply by s)
export const Cushion: React.FC<{p?: V3; ry?: number; s?: number; blue?: boolean; black?: boolean}> = ({p = [0, 0, 0], ry = 0, s = 1, blue, black}) => {
  const m = rcM();
  return <group position={p} rotation={[0, ry, 0]} scale={s}>
    <M g={G.sph} m={black ? m.velvetK : blue ? m.velvetB : m.velvet} p={[0, 0.042, 0]} s={[0.17, 0.045, 0.17]} />
    <mesh geometry={lazy('pip', () => { const g = new THREE.TorusGeometry(1, 0.035, 6, 40); g.rotateX(Math.PI / 2); g.userData.smooth = true; return g; })} material={m.gold} position={[0, 0.042, 0]} scale={[0.165, 0.5, 0.165]} />
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => <group key={i} position={[a * 0.13, 0.04, b * 0.13]}><M g={G.sph} m={m.gold} s={0.009} /><M g={G.cone} m={m.gold} p={[a * 0.006, -0.016, b * 0.006]} s={[0.007, 0.024, 0.007]} r={[Math.PI + b * 0.3, 0, a * 0.3]} /></group>)}
  </group>;
};

// ======================= DRESSING =======================
/** candle with flame + halo. Origin = base. h = wax height */
export const Candle: React.FC<{p: V3; h?: number; r?: number; t?: number; halo?: number}> = ({p, h = 0.12, r = 0.014, t = 0, halo = 1}) => {
  const m = rcM(), fl = 1 + 0.08 * Math.sin(t * 17 + p[0] * 13 + p[2] * 7);
  return <group position={p}><M g={G.cyl} m={m.wax} p={[0, h / 2, 0]} s={[r, h, r]} sh={false} />
    <M g={G.sph} m={m.flame} p={[0, h + 0.022 * fl, 0]} s={[0.009, 0.022 * fl, 0.009]} sh={false} noInk /><M g={G.sph} m={m.flameW} p={[0, h + 0.014, 0]} s={[0.005, 0.011, 0.005]} sh={false} noInk />
    {halo > 0 && <Glow p={[0, h + 0.025, 0]} s={0.22 * halo * fl} op={0.85} />}</group>;
};
/** gilt chandelier, 2 tiers (8 + 6 candles). Origin = hanging point at the ceiling, drop = chain length */
export const Chandelier: React.FC<{p: V3; drop?: number; t?: number; s?: number; light?: number}> = ({p, drop = 1.6, t = 0, s = 1, light = 5}) => {
  const m = rcM(), y0 = -drop, c: React.ReactNode[] = [];
  const tiers: [number, number, number][] = [[8, 0.62, 0], [6, 0.36, 0.34]];
  tiers.forEach(([n, R, dy], ti) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ti * 0.3, x = Math.cos(a) * R, z = Math.sin(a) * R;
    c.push(<Tb key={ti + 'a' + i} a={[x * 0.2, y0 + dy - 0.02, z * 0.2]} b={[x, y0 + dy + 0.04, z]} r={0.012} m={m.gold} sh={false} />,
      <M key={ti + 'c' + i} g={G.cyl} m={m.gold} p={[x, y0 + dy + 0.05, z]} s={[0.04, 0.025, 0.04]} sh={false} />,
      <Candle key={ti + 'k' + i} p={[x, y0 + dy + 0.06, z]} h={0.16} r={0.016} t={t} halo={1.2} />); } });
  return <group position={p} scale={s}>
    <Tb a={[0, 0, 0]} b={[0, y0 + 0.5, 0]} r={0.012} m={m.ironD} sh={false} />
    {[0.25, 0.42, 0.6, 0.8].map((y, i) => <M key={i} g={G.sph} m={m.gold} p={[0, y0 + y, 0]} s={[0.06 - i * 0.01, 0.07, 0.06 - i * 0.01]} sh={false} />)}
    <M g={G.sph} m={m.gold} p={[0, y0 - 0.05, 0]} s={[0.1, 0.12, 0.1]} sh={false} /><M g={G.cone} m={m.gold} p={[0, y0 - 0.2, 0]} s={[0.05, 0.14, 0.05]} r={[Math.PI, 0, 0]} sh={false} />
    <mesh geometry={G.torus} material={m.gold} position={[0, y0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.62, 0.62, 0.3]} />
    <mesh geometry={G.torus} material={m.gold} position={[0, y0 + 0.34, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.36, 0.36, 0.3]} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2; return <M key={'pd' + i} g={G.sph} m={m.pearl} p={[Math.cos(a) * 0.62, y0 - 0.06, Math.sin(a) * 0.62]} s={[0.014, 0.026, 0.014]} sh={false} />; })}
    {c}
    {light > 0 && <pointLight position={[0, y0 + 0.25, 0]} intensity={light} distance={9} decay={1.6} color="#ffb35c" />}
    <Glow p={[0, y0 + 0.2, 0]} s={1.8} op={0.35} />
  </group>;
};
/** wall sconce: gilt back plate + 2 arms + candles. Origin = wall point, faces +z */
export const Sconce: React.FC<{p: V3; ry?: number; t?: number}> = ({p, ry = 0, t = 0}) => {
  const m = rcM();
  return <group position={p} rotation={[0, ry, 0]}>
    <M g={G.sph} m={m.gold} p={[0, 0, 0.01]} s={[0.07, 0.13, 0.025]} />
    {[-1, 1].map((sd) => <group key={sd}><Tb a={[0, -0.04, 0.02]} b={[sd * 0.12, 0.02, 0.14]} r={0.009} m={m.gold} sh={false} /><M g={G.cyl} m={m.gold} p={[sd * 0.12, 0.03, 0.14]} s={[0.03, 0.02, 0.03]} sh={false} /><Candle p={[sd * 0.12, 0.04, 0.14]} h={0.14} t={t} /></group>)}
  </group>;
};
/** floor candelabrum (torchère) with 5 candles. Origin = floor */
export const Torchere: React.FC<{p: V3; h?: number; t?: number}> = ({p, h = 1.25, t = 0}) => {
  const m = rcM();
  return <group position={p}>
    {[0, 1, 2].map((i) => { const a = (i / 3) * Math.PI * 2; return <Tb key={i} a={[0, 0.16, 0]} b={[Math.cos(a) * 0.16, 0.0, Math.sin(a) * 0.16]} r={0.012} m={m.gold} />; })}
    <Tb a={[0, 0.12, 0]} b={[0, h, 0]} r={0.018} m={m.gold} />
    {[0.3, 0.6, 0.9].map((y) => <M key={y} g={G.sph} m={m.gold} p={[0, y * h, 0]} s={[0.04, 0.035, 0.04]} />)}
    <M g={G.cyl} m={m.gold} p={[0, h, 0]} s={[0.2, 0.02, 0.2]} />
    {[[0, 0], [0.13, 0], [-0.13, 0], [0, 0.13], [0, -0.13]].map(([x, z], i) => <Candle key={i} p={[x, h + 0.01, z]} h={i ? 0.14 : 0.2} t={t} />)}
    <Contact r={0.2} />
  </group>;
};
/** potted orange tree: blue-and-white delft planter (or wooden Versailles box), ball canopy + oranges. Origin = floor */
export const OrangeTree: React.FC<{p: V3; s?: number; box?: boolean; seed?: number}> = ({p, s = 1, box, seed = 1}) => {
  const m = rcM(), r = rng(seed * 7 + 3), balls: React.ReactNode[] = [], fruit: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) { const a = r() * 6.28, rr = r() * 0.28, y = 1.05 + (r() - 0.3) * 0.38; balls.push(<M key={i} g={G.sph} m={i % 3 ? m.leaf : m.leafL} p={[Math.cos(a) * rr, y, Math.sin(a) * rr]} s={0.2 + r() * 0.1} />); }
  for (let i = 0; i < 14; i++) { const a = r() * 6.28, el = (r() - 0.35) * 1.3, R = 0.42; fruit.push(<M key={i} g={G.sph} m={m.orange} p={[Math.cos(a) * Math.cos(el) * R, 1.08 + Math.sin(el) * R * 0.8, Math.sin(a) * Math.cos(el) * R]} s={0.04} sh={false} />); }
  return <group position={p} scale={s}>
    {box ? <><M m={m.woodL} p={[0, 0.22, 0]} s={[0.46, 0.4, 0.46]} />{[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => <group key={i}><M m={m.woodD} p={[a * 0.24, 0.24, b * 0.24]} s={[0.05, 0.48, 0.05]} /><M g={G.sph} m={m.gold} p={[a * 0.24, 0.5, b * 0.24]} s={0.03} /></group>)}</>
      : <><mesh geometry={lazy('pot', () => lathe([[0.001, 0], [0.18, 0], [0.2, 0.05], [0.26, 0.3], [0.28, 0.4], [0.24, 0.42], [0.001, 0.42]]))} material={m.delft} castShadow />
        {[0.08, 0.36].map((y) => <M key={y} g={G.cyl} m={m.delftB} p={[0, y, 0]} s={[0.2 + y * 0.2, 0.03, 0.2 + y * 0.2]} sh={false} />)}</>}
    <M g={G.cyl} m={m.soil} p={[0, 0.42, 0]} s={[0.22, 0.02, 0.22]} sh={false} />
    <Tb a={[0, 0.4, 0]} b={[0.02, 0.95, 0]} r={0.035} m={m.woodD} />
    {balls}{fruit}
    <Contact r={0.35} />
  </group>;
};
/** suit of armour on a plinth (cavalier era three-quarter armour). Origin = floor, faces +z */
export const Armour: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => {
  const m = rcM(), st = m.steel;
  return <group position={p} rotation={[0, ry, 0]}>
    <M m={m.walnut} p={[0, 0.08, 0]} s={[0.5, 0.16, 0.4]} />
    {[-1, 1].map((sd) => <group key={sd}><Tb a={[sd * 0.08, 0.17, 0]} b={[sd * 0.08, 0.55, 0]} r={0.045} m={st} /><M g={G.sph} m={st} p={[sd * 0.08, 0.4, 0.02]} s={0.05} /><M m={m.ironD} p={[sd * 0.08, 0.18, 0.04]} s={[0.07, 0.04, 0.12]} />
      <M g={G.sph} m={st} p={[sd * 0.19, 0.98, 0]} s={[0.09, 0.07, 0.09]} /><Tb a={[sd * 0.21, 0.95, 0]} b={[sd * 0.24, 0.65, 0.04]} r={0.038} m={st} /><M g={G.sph} m={m.ironD} p={[sd * 0.24, 0.62, 0.05]} s={0.04} /></group>)}
    <M g={G.cyl} m={st} p={[0, 0.65, 0]} s={[0.16, 0.22, 0.12]} /><M g={G.sph} m={st} p={[0, 0.8, 0.0]} s={[0.17, 0.2, 0.13]} />
    <Tb a={[0, 0.8, 0.13]} b={[0, 0.6, 0.12]} r={0.008} m={m.gold} />
    <M g={G.sph} m={st} p={[0, 1.13, 0]} s={[0.1, 0.12, 0.1]} /><M m={m.ironD} p={[0, 1.12, 0.09]} s={[0.1, 0.015, 0.02]} /><M g={G.cone} m={m.redV} p={[0, 1.3, -0.02]} s={[0.03, 0.12, 0.03]} />
    <Tb a={[0.28, 0.17, 0.05]} b={[0.28, 1.75, 0.05]} r={0.012} m={m.woodD} /><M m={st} p={[0.28, 1.68, 0.05]} s={[0.16, 0.12, 0.01]} r={[0, 0, 0.0]} /><M g={G.cone} m={st} p={[0.28, 1.82, 0.05]} s={[0.02, 0.14, 0.02]} />
    <Contact r={0.36} />
  </group>;
};
/** fruit platter: gilt dish heaped with apples, oranges, grapes, pears. Origin = table top */
export const FruitBowl: React.FC<{p: V3; s?: number; seed?: number}> = ({p, s = 1, seed = 1}) => {
  const m = rcM(), r = rng(seed * 13 + 1), f: React.ReactNode[] = [];
  const kinds = [m.apple, m.orange, m.pear, m.apple, m.lemon];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28 + r(), rr = i < 6 ? 0.1 : 0.04, y = i < 6 ? 0.06 : 0.11; f.push(<M key={i} g={G.sph} m={kinds[i % 5]} p={[Math.cos(a) * rr, y, Math.sin(a) * rr]} s={[0.042, i % 5 === 2 ? 0.055 : 0.04, 0.042]} sh={false} />); }
  for (let i = 0; i < 12; i++) f.push(<M key={'g' + i} g={G.sphL} m={i % 2 ? m.grape : m.grape} p={[0.09 + (i % 3) * 0.018, 0.13 - Math.floor(i / 3) * 0.018, 0.04 + (i % 2) * 0.012]} s={0.014} sh={false} />);
  return <group position={p} scale={s}>
    <mesh geometry={lazy('dish', () => lathe([[0.001, 0], [0.06, 0], [0.06, 0.02], [0.03, 0.03], [0.16, 0.05], [0.18, 0.065], [0.17, 0.07], [0.001, 0.04]]))} material={m.gold} castShadow />
    {f}
  </group>;
};
/** small dressing kit for a banquet table: pewter jug, bread loaf, pie, candlestick */
export const Jug: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => { const m = rcM(); return <group position={p} scale={s}><mesh geometry={lazy('jug', () => lathe([[0.001, 0], [0.05, 0], [0.06, 0.06], [0.045, 0.14], [0.03, 0.17], [0.04, 0.2], [0.001, 0.19]]))} material={m.pewter} castShadow /><Tb a={[0.04, 0.16, 0]} b={[0.075, 0.08, 0]} r={0.008} m={m.pewter} /></group>; };
export const Pie: React.FC<{p: V3}> = ({p}) => { const m = rcM(); return <group position={p}><M g={G.cyl} m={m.pewter} p={[0, 0.008, 0]} s={[0.12, 0.016, 0.12]} sh={false} /><M g={G.sph} m={m.pie} p={[0, 0.02, 0]} s={[0.1, 0.045, 0.1]} /></group>; };
export const Candlestick: React.FC<{p: V3; t?: number}> = ({p, t = 0}) => { const m = rcM(); return <group position={p}><mesh geometry={lazy('cst', () => lathe([[0.001, 0], [0.05, 0], [0.05, 0.012], [0.015, 0.03], [0.012, 0.18], [0.03, 0.2], [0.001, 0.2]]))} material={m.gold} castShadow /><Candle p={[0, 0.2, 0]} h={0.13} t={t} /></group>; };
