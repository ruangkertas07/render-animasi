// KIT royalcourt: close-up MITTEN hands in the cast's style (cream/white rounded mitten, simple thumb, 3 finger lobes,
// thick ink outline, sleeve cuff in the owner's colours). For macro inserts where the cast's 2D ball hands are too small.
//   <Mitten kind="palm" />  open palm up; origin = palm centre surface (put the drop / powder here); fingers toward +x
//   <Mitten kind="pinch" /> thumb + forefinger tips meet at the origin pointing -x (hold the drop's tail tip: place at dropPt('tip'))
//   <Mitten kind="fist" />  punching toward +x; origin = knuckle face centre
// owner: 'rupert' (buff gauntlet, dark coat) | 'duke' (blue + lace) | 'king' (red + ermine) | 'jester' (motley) | 'plain'
import React from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {rcToon, M, G} from './mats';

export type Owner = 'rupert' | 'duke' | 'king' | 'jester' | 'captain' | 'plain';
let _h: ReturnType<typeof mkH> | null = null;
const mkH = () => ({
  skin: rcToon({color: '#fdf6ee', emissive: '#8a8078', ink: '#231a1c'}),
  lace: rcToon({color: '#ffffff', emissive: '#504a56', ink: '#231a1c'}), ermine: rcToon({color: '#fffaf2', emissive: '#504a46', ink: '#231a1c'}), spot: rcToon({color: '#1a1418', ink: '#0a0608'}),
  buff: rcToon({color: '#d6ad70', emissive: '#2a1a08', ink: '#231a1c'}), coatD: rcToon({color: '#3a3448', ink: '#120e18'}),
  blue: rcToon({color: '#2f5cc0', emissive: '#0a1430', ink: '#0c1440'}), red: rcToon({color: '#c4222e', emissive: '#300408', ink: '#3e0612'}),
  motR: rcToon({color: '#d8302e', ink: '#3e0612'}), motY: rcToon({color: '#f4c43a', ink: '#5a3a08'}), gold: rcToon({color: '#f0c050', ink: '#5a3410'}),
  buffCoat: rcToon({color: '#c49a62', ink: '#3a2408'}), sash: rcToon({color: '#c0202a', ink: '#3e0612'}),
});
export const HM = () => (_h ??= mkH());
const INKW = 3.6;
/** rounded lobe between a and b (ellipsoid capsule), radius r */
const Lobe: React.FC<{a: V3; b: V3; r: number; m: THREE.Material}> = ({a, b, r, m}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={G.sph} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={[r, len / 2 + r, r]} castShadow userData={{inkW: INKW}} />;
};
const Ball: React.FC<{p: V3; s: V3; m: THREE.Material}> = ({p, s, m}) => <mesh geometry={G.sph} material={m} position={p} scale={s} castShadow userData={{inkW: INKW}} />;
/** sleeve + cuff along -x from x0 (the wrist), in the owner's colours */
const Cuff: React.FC<{x0: number; owner: Owner; dir?: 1 | -1}> = ({x0, owner, dir = -1}) => {
  const h = HM(), at = (d: number): V3 => [x0 + dir * d, 0, 0], rot: V3 = [0, 0, Math.PI / 2];
  const sleeve = {rupert: h.coatD, duke: h.blue, king: h.red, jester: h.motR, captain: h.buffCoat, plain: h.coatD}[owner];
  const out: React.ReactNode[] = [<M key="sl" g={G.cyl} m={sleeve} p={at(0.1)} s={[0.036, 0.13, 0.036]} r={rot} inkW={INKW} />];
  if (owner === 'rupert' || owner === 'captain') out.push(<mesh key="g" geometry={GAUNT} material={h.buff} position={at(0.028)} rotation={[0, 0, dir * Math.PI / 2]} scale={1} castShadow userData={{inkW: INKW}} />);
  if (owner === 'duke' || owner === 'plain') { out.push(<M key="c" g={G.cyl} m={h.lace} p={at(0.018)} s={[0.034, 0.02, 0.034]} r={rot} inkW={INKW} />);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; out.push(<M key={'l' + i} g={G.sph} m={h.lace} p={[at(0.004)[0], Math.cos(a) * 0.032, Math.sin(a) * 0.032]} s={[0.006, 0.012, 0.012]} inkW={1.6} />); } }
  if (owner === 'king') { out.push(<M key="e" g={G.cyl} m={h.ermine} p={at(0.022)} s={[0.04, 0.03, 0.04]} r={rot} inkW={INKW} />);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3; out.push(<M key={'s' + i} g={G.sph} m={h.spot} p={[at(0.022)[0], Math.cos(a) * 0.041, Math.sin(a) * 0.041]} s={[0.004, 0.007, 0.003]} noInk />); } }
  if (owner === 'jester') { out.push(<M key="j" g={G.cyl} m={h.motY} p={at(0.02)} s={[0.036, 0.025, 0.036]} r={rot} inkW={INKW} />); }
  return <group>{out}</group>;
};
const GAUNT = (() => { const g = new THREE.CylinderGeometry(0.044, 0.031, 0.05, 20, 1, true); g.userData.smooth = true; return g; })();

export const Mitten: React.FC<{p: V3; r?: V3; s?: number; kind?: 'palm' | 'pinch' | 'fist'; owner?: Owner; cup?: number}> = ({p, r = [0, 0, 0], s = 1, kind = 'palm', owner = 'plain', cup = 0.3}) => {
  const h = HM(), k = h.skin;
  if (kind === 'palm') return <group position={p} rotation={r} scale={s}>
    <Ball p={[0, -0.014, 0]} s={[0.042, 0.015, 0.038]} m={k} />
    {[-0.022, 0, 0.022].map((z, i) => <Lobe key={i} a={[0.03, -0.012, z * 0.9]} b={[0.068 - Math.abs(z) * 0.3, -0.006 + cup * 0.02, z]} r={0.0118} m={k} />)}
    <Lobe a={[0.0, -0.012, 0.03]} b={[0.026, -0.002 + cup * 0.01, 0.05]} r={0.012} m={k} />
    <Ball p={[-0.04, -0.016, 0]} s={[0.02, 0.016, 0.028]} m={k} />
    <Cuff x0={-0.048} owner={owner} />
  </group>;
  if (kind === 'pinch') return <group position={p} rotation={r} scale={s}>
    <Lobe a={[0.05, 0.024, 0]} b={[0.006, 0.0075, 0]} r={0.0105} m={k} />
    <Lobe a={[0.044, -0.024, 0.008]} b={[0.006, -0.0075, 0]} r={0.011} m={k} />
    <Ball p={[0.066, 0.0, -0.01]} s={[0.036, 0.032, 0.026]} m={k} />
    <Ball p={[0.05, 0.004, -0.028]} s={[0.016, 0.012, 0.011]} m={k} /><Ball p={[0.054, -0.01, -0.034]} s={[0.014, 0.011, 0.01]} m={k} />
    <Cuff x0={0.1} owner={owner} dir={1} />
  </group>;
  return <group position={p} rotation={r} scale={s}>
    <Ball p={[-0.03, 0, 0]} s={[0.04, 0.036, 0.034]} m={k} />
    {[0.019, 0, -0.019].map((y) => <Ball key={y} p={[0.004, y, 0.004]} s={[0.014, 0.0115, 0.026]} m={k} />)}
    <Lobe a={[-0.02, -0.03, 0.022]} b={[0.004, -0.028, 0.03]} r={0.011} m={k} />
    <Cuff x0={-0.066} owner={owner} />
  </group>;
};
/** jester's three-pointed motley cap with bells (a prop for a cast member's head). origin = head top centre, s = 1 fits a 0.5 m head */
export const JesterHat: React.FC<{p: V3; r?: V3; s?: number; t?: number}> = ({p, r = [0, 0, 0], s = 1, t = 0}) => {
  const h = HM(), pts: [V3, THREE.Material][] = [[[-0.28, 0.12, 0], h.motR], [[0, 0.3, 0], h.motY], [[0.28, 0.12, 0], h.motR]];
  return <group position={p} rotation={r} scale={s}>
    <mesh geometry={G.hemi} material={h.motY} position={[0, -0.06, 0]} scale={[0.27, 0.14, 0.24]} castShadow userData={{inkW: 2}} />
    <M g={G.cyl} m={h.motR} p={[0, -0.06, 0]} s={[0.275, 0.04, 0.245]} inkW={2} />
    {pts.map(([q, m], i) => { const sw = Math.sin(t * 4 + i) * 0.03; const tip: V3 = [q[0] * 1.15 + sw, q[1] + 0.04, 0];
      return <group key={i}><Lobe a={[q[0] * 0.25, 0.0, 0]} b={tip} r={0.06} m={m} /><M g={G.sph} m={h.gold} p={tip} s={0.035} inkW={2} /></group>; })}
  </group>;
};
