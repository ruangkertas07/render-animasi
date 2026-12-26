// KIT royalcourt: glassmaker's mini-set for "made by dripping hot glass into cold water".
// Brick beehive furnace with a roaring mouth, a long iron rod with a glowing gob, a wooden bucket of cold water,
// steam, and the drip -> fall -> splash -> drop cooling from orange to glass (deterministic, time-driven).
// Lives at x ~ 40 (RC_ANCHORS.furnace / rodTip / bucket). <Glassworks t drip cutaway />
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {drawBrick} from '../../look/draw';
import {rcToon, rcGlowMat, Ink, M, Tb, G, Glow, rng, cl, sm} from './mats';
import {paintWood, paintFire, paintWater, paintWindow, rep} from './paint';
import {rcM, Contact, Candle} from './props';
import {GlassDrop} from './drop';
import {RC_ANCHORS as A, BUCKET_WATER_Y} from './anchors';

let _w: ReturnType<typeof mkW> | null = null;
const mkW = () => ({
  brick: rcToon({map: rep(drawBrick('#a8482a', '#d8c4a0'), 3, 1.2), ink: '#3a1408'}), brickW: rcToon({map: rep(drawBrick('#9a5a3a', '#cdb894'), 6, 3), ink: '#3a1408'}),
  planks: rcToon({map: rep(paintWood('#9a6a40', 6, 61), 4, 4), ink: '#3a1a08'}), staves: rcToon({map: rep(paintWood('#b07a44', 8, 71, true), 2, 1), ink: '#3a1a08', side: THREE.DoubleSide}),
  fire: rcGlowMat('#ffffff', 1.5, {map: paintFire()}), ember: rcGlowMat('#ff8a2a', 1.8), emberD: rcToon({color: '#3a2a2a'}), coal: rcToon({color: '#2a2230'}),
  gob: rcGlowMat('#ffb040', 2.0), gobW: rcGlowMat('#fff0b0', 2.6),
  waterTop: rcToon({color: '#4fa8d8', ink: '#0e2a5a'}), waterCut: (() => { const m = new THREE.MeshBasicMaterial({map: paintWater(), toneMapped: true}); m.userData.noInk = true; return m; })(),
  steam: rcToon({color: '#ffffff', emissive: '#7a7280', ink: '#6a6080'}), win: (() => { const m = new THREE.MeshBasicMaterial({map: paintWindow(), color: new THREE.Color(1.3, 1.3, 1.3)}); m.userData.noInk = true; return m; })(),
  glassG: rcToon({color: '#5fb88a', ink: '#0e3a24'}), glassB: rcToon({color: '#4a86d0', ink: '#0e1e50'}), glassA: rcToon({color: '#d8963a', ink: '#4a2408'}), glassC: rcToon({color: '#bfe8e4', ink: '#1e4a50'}),
  bubble: rcGlowMat('#e8fbff', 1.1),
});
const WM = () => (_w ??= mkW());
const lathe = (pts: [number, number][]) => { const g = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 20); g.userData.smooth = true; return g; };
const VESSELS = [lathe([[0.001, 0], [0.06, 0], [0.07, 0.08], [0.03, 0.16], [0.02, 0.24], [0.026, 0.25], [0.001, 0.25]]), lathe([[0.001, 0], [0.05, 0], [0.08, 0.06], [0.08, 0.12], [0.03, 0.16], [0.035, 0.18], [0.001, 0.18]]), lathe([[0.001, 0], [0.04, 0], [0.04, 0.2], [0.05, 0.22], [0.001, 0.21]])];

/** beehive brick furnace. origin = floor centre, mouth faces +z at FURNACE mouth height 0.78 */
export const Furnace: React.FC<{p?: V3; t?: number; heat?: number}> = ({p = A.furnace, t = 0, heat = 1}) => {
  const w = WM(), m = rcM(), fl = 1 + 0.07 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23.7), r = rng(4);
  const embers: React.ReactNode[] = [];
  for (let i = 0; i < 14; i++) { const ph = (t * (0.4 + r() * 0.5) + r()) % 1, x = (r() - 0.5) * 0.5, z = 0.6 + r() * 0.2; embers.push(<M key={i} g={G.sphL} m={w.ember} p={[x + Math.sin(ph * 6 + i) * 0.05, 0.85 + ph * 1.6, z + ph * 0.2]} s={0.012 * (1 - ph)} sh={false} noInk />); }
  return <group position={p}>
    <M g={G.cyl} m={w.brick} p={[0, 0.35, 0]} s={[0.95, 0.7, 0.95]} />
    <mesh geometry={G.hemi} material={w.brick} position={[0, 0.7, 0]} scale={[0.95, 0.9, 0.95]} castShadow receiveShadow />
    <M g={G.cyl} m={w.brick} p={[0, 1.9, -0.2]} s={[0.22, 1.2, 0.22]} /><M g={G.cyl} m={m.ironD} p={[0, 2.5, -0.2]} s={[0.26, 0.06, 0.26]} />
    {/* arched mouth: dark brick surround + fire disc + glow */}
    <group position={[0, 0.78, 0.84]} rotation={[-0.15, 0, 0]}>
      <M g={G.torus} m={m.ironD} s={[0.32, 0.32, 0.9]} />
      <mesh geometry={G.circ} material={w.fire} scale={[0.3 * fl, 0.3 * fl, 1]} position={[0, 0, 0.02]} />
      <Glow p={[0, 0, 0.15]} s={1.8 * heat * fl} kind="glowO" />
      <Glow p={[0, 0, 0.1]} s={0.9 * fl} kind="glow" c="#fff0c0" />
    </group>
    <M m={w.brick} p={[0, 0.45, 0.9]} s={[0.8, 0.12, 0.3]} />
    {[[-0.3, 0.52, 0.95], [0.25, 0.52, 0.98], [0, 0.53, 1.0]].map((q, i) => <M key={i} g={G.sphL} m={i % 2 ? w.ember : w.emberD} p={q as V3} s={0.05} sh={false} />)}
    {embers}
    <pointLight position={[0, 0.9, 1.3]} intensity={6 * heat * fl} distance={5} decay={1.5} color="#ff9a40" />
    <Contact r={1.1} />
  </group>;
};
/** wooden bucket of cold water. cutaway = front half removed, water shown in section (for the drop cooling inside). origin = floor centre */
export const Bucket: React.FC<{p?: V3; cutaway?: boolean}> = ({p = A.bucket, cutaway = false}) => {
  const w = WM(), m = rcM(), R = 0.26, H = 0.44;
  const shell = useMemo(() => new THREE.CylinderGeometry(R, R * 0.86, H, 28, 1, true, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2), [cutaway]);
  const hoop = useMemo(() => new THREE.TorusGeometry(1, 0.03, 6, 30, cutaway ? Math.PI : Math.PI * 2), [cutaway]);
  const waterHalf = useMemo(() => { const g = new THREE.CircleGeometry(R * 0.98, 28, Math.PI, Math.PI); g.userData.flat = true; return g; }, []);   // hooks: always called, same order
  const handle = useMemo(() => new THREE.TorusGeometry(R + 0.02, 0.008, 6, 24, Math.PI), []);
  return <group position={p}>
    <mesh geometry={shell} material={w.staves} position={[0, H / 2, 0]} castShadow receiveShadow userData={{noInk: false}} />
    <M g={G.cyl} m={w.staves} p={[0, 0.015, 0]} s={[R * 0.86, 0.03, R * 0.86]} />
    {[0.06, 0.38].map((y) => <mesh key={y} geometry={hoop} material={m.ironD} position={[0, y, 0]} rotation={[Math.PI / 2, 0, cutaway ? Math.PI : 0]} scale={[R * (1 - 0.14 * (1 - y / H)) + 0.008, R * (1 - 0.14 * (1 - y / H)) + 0.008, 1]} />)}
    {cutaway ? <>
      <mesh geometry={waterHalf} material={w.waterTop} position={[0, BUCKET_WATER_Y, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <M g={G.plane} m={w.waterCut} p={[0, (BUCKET_WATER_Y + 0.03) / 2, 0]} s={[R * 1.9, BUCKET_WATER_Y - 0.03, 1]} sh={false} />
      <M m={w.staves} p={[-R + 0.01, H / 2, 0]} s={[0.03, H, 0.03]} /><M m={w.staves} p={[R - 0.01, H / 2, 0]} s={[0.03, H, 0.03]} />
    </> : <M g={G.cyl} m={w.waterTop} p={[0, BUCKET_WATER_Y, 0]} s={[R * 0.97, 0.004, R * 0.97]} sh={false} />}
    <Tb a={[-R, H - 0.02, 0]} b={[-R - 0.02, H + 0.08, 0]} r={0.008} m={m.ironD} />
    <mesh geometry={handle} material={m.ironD} position={[0, H + 0.08, 0]} rotation={[0, 0, 0]} />
    <Contact r={0.34} />
  </group>;
};
/** steam puffs rising from the bucket. t = seconds since the hot drop hit the water */
export const Steam: React.FC<{p: V3; t: number; n?: number; s?: number}> = ({p, t, n = 12, s = 1}) => {
  const w = WM(); if (t < 0 || t > 3.5) return null; const r = rng(31), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) { const d = r() * 0.4, tt = t - d; if (tt <= 0) continue; const k = tt / (1.6 + r()), sz = (0.04 + r() * 0.05) * (0.4 + 2.2 * Math.min(1, k)) * Math.max(0, 1 - Math.max(0, k - 0.75) * 4);
    if (sz <= 0.002) continue; out.push(<M key={i} g={G.sph} m={w.steam} p={[p[0] + (r() - 0.5) * 0.25 + Math.sin(tt * 2 + i) * 0.05, p[1] + tt * (0.35 + r() * 0.3), p[2] + (r() - 0.5) * 0.2]} s={sz * s} sh={false} />); }
  return <group>{out}</group>;
};
/** the iron rod (punty) with the glowing gob. origin = the glassmaker's hands; tip = rodTip. gob = 1 glowing blob on the tip */
export const Rod: React.FC<{hand?: V3; tip?: V3; gob?: number; t?: number}> = ({hand = [39.35, 0.5, 0.25], tip = A.rodTip, gob = 1, t = 0}) => {
  const m = rcM(), w = WM();
  return <group>
    <Tb a={[hand[0] - 0.25, hand[1] - 0.04, hand[2] - 0.02]} b={tip} r={0.011} m={m.ironD} />
    <Tb a={[tip[0] - 0.25 * (tip[0] - hand[0]), tip[1], tip[2]]} b={tip} r={0.014} m={w.ember} />
    {gob > 0 && <><M g={G.sph} m={w.gob} p={tip} s={0.05 * gob} sh={false} /><M g={G.sph} m={w.gobW} p={[tip[0] - 0.01, tip[1] + 0.012, tip[2] + 0.02]} s={0.025 * gob} sh={false} />
      <Glow p={tip} s={0.6 * gob * (1 + 0.05 * Math.sin(t * 9))} kind="glowO" /></>}
  </group>;
};
/** the whole drip -> fall -> splash -> cool sequence. t = seconds since the drip starts (-1 = idle: gob on the rod).
 *  0..1.0 gob sags and stretches into a teardrop; 1.0 it lets go; falls ~0.4 s; hits the water (splash + steam); sinks and cools orange -> clear glass by ~3 s.
 *  Times are exported in DRIP. */
export const DRIP = {letGo: 1.0, hit: 1.3, cool: 3.2};
export const DripSequence: React.FC<{t: number; tip?: V3; scale?: number}> = ({t, tip = A.rodTip, scale = 2.2}) => {
  const w = WM(), wy = BUCKET_WATER_Y, out: React.ReactNode[] = [];
  if (t < DRIP.letGo) { const k = sm(0, DRIP.letGo, Math.max(0, t)), sag = 0.02 + 0.09 * k;   // gob stretching: blob + thread
    out.push(<Tb key="th" a={tip} b={[tip[0], tip[1] - sag, tip[2]]} r={0.012 * (1 - 0.6 * k)} m={w.gob} sh={false} />,
      <M key="bl" g={G.sph} m={w.gob} p={[tip[0], tip[1] - sag - 0.02, tip[2]]} s={[0.03, 0.038 + 0.01 * k, 0.03]} sh={false} />,
      <Glow key="gl" p={[tip[0], tip[1] - sag, tip[2]]} s={0.35} kind="glowO" />); }
  else { const u = t - DRIP.letGo, fallH = tip[1] - 0.12 - wy, tf = DRIP.hit - DRIP.letGo, y = u < tf ? tip[1] - 0.12 - fallH * (u / tf) * (u / tf) : wy - 0.06 - 0.1 * sm(0, 1.5, u - tf);
    const hot = 1 - sm(DRIP.hit + 0.2, DRIP.cool, t);
    out.push(<GlassDrop key="d" p={[tip[0], y, tip[2]]} r={[0, 0, Math.PI / 2 + Math.sin(u * 6) * 0.15]} s={scale} hot={hot} glint={1 - hot} t={t} />);
    const te = t - DRIP.hit;
    if (te >= 0 && te < 0.8) { const r = rng(12); for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28, v = 0.6 + r() * 0.5, h = 1.4 * te - 4.9 * te * te; if (h > -0.02) out.push(<M key={'sp' + i} g={G.sph} m={w.waterTop} p={[tip[0] + Math.cos(a) * v * te * 0.5, wy + h * 0.8, tip[2] + Math.sin(a) * v * te * 0.5]} s={0.012} sh={false} />); }
      out.push(<mesh key="ring" geometry={G.torus} material={w.waterTop} position={[tip[0], wy + 0.003, tip[2]]} rotation={[Math.PI / 2, 0, 0]} scale={[0.03 + te * 0.25, 0.03 + te * 0.25, 0.06]} />); }
    if (te >= 0) { out.push(<Steam key="st" p={[tip[0], wy + 0.05, tip[2]]} t={te} />);
      const r = rng(77); for (let i = 0; i < 8; i++) { const ph = (te * 1.4 + r()) % 1; if (te < 2.4) out.push(<M key={'b' + i} g={G.sphL} m={w.bubble} p={[tip[0] + (r() - 0.5) * 0.06, y + ph * (wy - y), tip[2] + 0.02]} s={0.006 + 0.006 * r()} sh={false} noInk />); } }
  }
  return <group>{out}</group>;
};
/** the whole workshop: furnace, rod, bucket, shelves of glassware, marver, tools, coal, window, lantern */
export const Glassworks: React.FC<{t?: number; drip?: number; cutaway?: boolean; rod?: boolean}> = ({t = 0, drip = -1, cutaway = false, rod = true}) => {
  const w = WM(), m = rcM(), X = 40, r = rng(9), shelf: React.ReactNode[] = [];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) { const g = VESSELS[(i + row) % 3], mt = [w.glassG, w.glassB, w.glassA, w.glassC][(i * 3 + row) % 4], sc = 0.8 + r() * 0.5;
    shelf.push(<mesh key={row + ':' + i} geometry={g} material={mt} position={[X - 2.2 + i * 0.32 + r() * 0.05, 1.12 + row * 0.5, -2.35]} scale={sc} castShadow />); }
  return <Ink>
    <group>
      <M g={G.plane} m={w.planks} p={[X, 0, 0]} s={[8, 7, 1]} r={[-Math.PI / 2, 0, 0]} sh={false} />
      <M m={w.brickW} p={[X, 2, -2.65]} s={[8, 4, 0.2]} />
      <M m={w.brickW} p={[X - 3.2, 2, 0]} s={[0.2, 4, 6]} /><M m={w.brickW} p={[X + 3.2, 2, 0]} s={[0.2, 4, 6]} />
      {/* night-fire: roof + front wall (behind camera) block the sun so the furnace is the light */}
      <M m={m.woodD} p={[X, 3.45, 0]} s={[8, 0.2, 7]} rc={false} /><M m={w.brickW} p={[X, 2, 3.4]} s={[8, 4, 0.2]} />
      {/* beams */}
      {[-1.5, 0, 1.5].map((z) => <M key={z} m={m.woodD} p={[X, 3.2, z]} s={[6.6, 0.2, 0.2]} sh={false} />)}
      <M g={G.plane} m={w.win} p={[X + 2.2, 1.9, -2.54]} s={[0.9, 1.3, 1]} sh={false} /><M m={m.woodD} p={[X + 2.2, 1.9, -2.52]} s={[1.0, 0.06, 0.06]} sh={false} /><M m={m.woodD} p={[X + 2.2, 1.9, -2.52]} s={[0.06, 1.4, 0.06]} sh={false} />
      {/* shelves of finished glassware */}
      {[0, 1, 2].map((row) => <group key={row}><M m={m.wood} p={[X - 0.9, 1.08 + row * 0.5, -2.4]} s={[3.0, 0.05, 0.36]} />{[-2.35, 0.55].map((x) => <M key={x} m={m.woodD} p={[X + x, 0.9 + row * 0.5, -2.4]} s={[0.05, 0.4, 0.3]} sh={false} />)}</group>)}
      {shelf}
      <Furnace t={t} />
      {/* marver (steel slab on a wooden bench) + tools */}
      <group position={[X - 1.6, 0, -0.6]}><M m={m.wood} p={[0, 0.3, 0]} s={[0.9, 0.6, 0.5]} /><M m={m.steel} p={[0, 0.62, 0]} s={[0.86, 0.04, 0.46]} />
        <Tb a={[-0.3, 0.65, 0.1]} b={[0.2, 0.65, 0.14]} r={0.008} m={m.ironD} /><Tb a={[-0.2, 0.65, -0.1]} b={[0.3, 0.66, -0.05]} r={0.007} m={m.ironD} /><M m={m.woodL} p={[0.25, 0.68, -0.12]} s={[0.18, 0.08, 0.1]} /><Contact r={0.6} /></group>
      {/* coal pile + shovel */}
      {Array.from({length: 22}, (_, i) => <M key={'c' + i} g={G.sphL} m={w.coal} p={[X - 1.0 + (i % 6) * 0.08 + r() * 0.04, 0.04 + Math.floor(i / 6) * 0.05, -1.4 + r() * 0.2]} s={0.05 + r() * 0.03} />)}
      <Tb a={[X - 1.3, 0.02, -1.2]} b={[X - 0.9, 0.7, -1.5]} r={0.014} m={m.woodL} />
      {/* water barrel + hanging lantern + bellows */}
      <group position={[X + 2.2, 0, -1.8]}><M g={G.cyl} m={w.staves} p={[0, 0.4, 0]} s={[0.35, 0.8, 0.35]} />{[0.1, 0.7].map((y) => <M key={y} g={G.cyl} m={m.ironD} p={[0, y, 0]} s={[0.36, 0.04, 0.36]} sh={false} />)}<M g={G.cyl} m={w.waterTop} p={[0, 0.78, 0]} s={[0.33, 0.01, 0.33]} sh={false} /><Contact r={0.4} /></group>
      <group position={[X + 1.2, 2.4, 0.8]}><Tb a={[0, 0, 0]} b={[0, 0.8, 0]} r={0.006} m={m.ironD} sh={false} /><M m={m.ironD} p={[0, -0.15, 0]} s={[0.16, 0.24, 0.16]} sh={false} /><Candle p={[0, -0.25, 0]} h={0.1} t={t} halo={2} /></group>
      <group position={[X - 0.9, 0.35, -0.9]} rotation={[0, 0.6, 0]}><M m={m.wood} p={[0, 0, 0]} s={[0.4, 0.06, 0.25]} r={[0, 0, 0.15]} /><M m={m.wood} p={[0, -0.12, 0]} s={[0.4, 0.06, 0.25]} r={[0, 0, -0.1]} /><M m={m.velvet} p={[-0.02, -0.06, 0]} s={[0.36, 0.1, 0.22]} /><Tb a={[0.2, -0.06, 0]} b={[0.42, -0.06, 0]} r={0.015} m={m.gold} /></group>
      <Bucket cutaway={cutaway} />
      {rod && <Rod t={t} gob={drip < 0 ? 1 : drip < DRIP.letGo ? 1 - 0.5 * sm(0, DRIP.letGo, drip) : 0.5} />}
      {drip >= 0 && <DripSequence t={drip} />}
      <hemisphereLight args={['#ffb070', '#3a2a60', 0.35]} />
    </group>
  </Ink>;
};
