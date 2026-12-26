// KIT royalcourt: THE KEY OBJECT — Prince Rupert's drop. A glass tadpole: grape-size head, hair-thin curling tail.
// Glassy toon shader (pale aqua body, darker teal edges, bright rim, hard specular + 4-point glint, dark ink hull), macro-ready.
// Local frame: head centre at origin, tail leaves along +x and curls in the XY plane. R = head radius (0.014 m * s).
// States (all time-driven, deterministic, slow-mo friendly: pass slowed seconds):
//   wobble  = s since a hammer/bullet hit -> tiny jiggle, ZERO damage
//   snap    = s since the tail snapped -> tail tip breaks off and tumbles away
//   burst   = s since the drop exploded -> glittering powder cloud (400 shards + glints), the drop is gone
//   hot     = 0..1 glowing orange (fresh from the furnace / falling into the water)
//   cut     = cutaway: half drop, blue outer shell (squeezing) + red core (pulling); crack = 0..1 crack racing from the tail into the head
import React, {useMemo} from 'react';
import * as THREE from 'three';
import type {V3} from '../../core/clock';
import {Glow, rcGlowMat, rcToon, Tb, G, rng, cl, sm} from './mats';

export const DROP_R = 0.0065;   // head radius: ~1.3 cm head (grape-size) next to the cast's 6 cm ball hands
const LTOT = 11;                 // total centreline length in R units
const N1 = 1.9;                  // end of the neck taper (R units)
export const SNAP_AT = 7.2;      // where the tail breaks (R units along the centreline)
// ---------- centreline + radius profile (unit R) ----------
const prof = (s: number) => {
  if (s < 0) return Math.sqrt(Math.max(0, 1 - s * s));
  const rt = 0.13; if (s < N1) return rt + (1 - rt) * Math.pow(Math.cos((s / N1) * Math.PI / 2), 1.25);
  const u = (s - N1) / (LTOT - N1); return rt * (1 - 0.72 * u);
};
type CL = {s: number[]; c: THREE.Vector2[]; t: THREE.Vector2[]};
const CENTER: CL = (() => {
  const s: number[] = [], c: THREE.Vector2[] = [], t: THREE.Vector2[] = []; let x = -1, y = 0, a = 0; const ds = 0.02, s0 = 1.2;
  for (let q = -1; q <= LTOT + 1e-6; q += ds) {
    const u = cl((q - s0) / (LTOT - s0)); a = q < s0 ? 0 : 0.55 * u - 3.4 * u * u * u;   // gentle lift, then a hard curl at the tip
    s.push(q); c.push(new THREE.Vector2(x, y)); t.push(new THREE.Vector2(Math.cos(a), Math.sin(a))); x += Math.cos(a) * ds; y += Math.sin(a) * ds;
  }
  return {s, c, t};
})();
const at = (q: number) => { const i = Math.min(CENTER.s.length - 1, Math.max(0, Math.round((q + 1) / 0.02))); return {c: CENTER.c[i], t: CENTER.t[i]}; };
/** sweep the profile between centreline params [q0,q1], angular range [p0,p1] (full = 0..2pi). k = radius factor (core) */
function sweep(q0: number, q1: number, p0 = 0, p1 = Math.PI * 2, k = 1, rad = 22) {
  const qs: number[] = []; for (let q = q0; q <= q1 + 1e-6;) { qs.push(q); q += q < 0 ? 0.08 : q < N1 ? 0.1 : 0.18; }
  if (qs[qs.length - 1] < q1) qs.push(q1);
  const pos: number[] = [], idx: number[] = [], nr = rad + 1;
  for (const q of qs) { const {c, t} = at(q), n = new THREE.Vector2(-t.y, t.x), r = prof(q) * k;
    for (let j = 0; j <= rad; j++) { const ph = p0 + ((p1 - p0) * j) / rad, cs = Math.cos(ph), sn = Math.sin(ph); pos.push(c.x + n.x * r * cs, c.y + n.y * r * cs, r * sn); } }
  for (let i = 0; i < qs.length - 1; i++) for (let j = 0; j < rad; j++) { const a = i * nr + j, b = a + nr; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // tip cap: a tiny sphere-ish close is unnecessary (radius -> ~0.04 R); the head back closes itself (r = 0 at q = -1)
  return g;
}
/** flat cut-face (z = 0) silhouette of the drop between [q0,q1], radius factor k */
function face(q0: number, q1: number, k = 1) {
  const up: THREE.Vector2[] = [], dn: THREE.Vector2[] = [];
  for (let q = q0; q <= q1 + 1e-6; q += q < N1 ? 0.04 : 0.15) { const {c, t} = at(q), n = new THREE.Vector2(-t.y, t.x), r = prof(q) * k; up.push(c.clone().addScaledVector(n, r)); dn.push(c.clone().addScaledVector(n, -r)); }
  const sh = new THREE.Shape([...up, ...dn.reverse()]); const g = new THREE.ShapeGeometry(sh, 2); g.userData.flat = true; return g;
}
const GEO: Record<string, THREE.BufferGeometry> = {}; const geo = (k: string, f: () => THREE.BufferGeometry) => (GEO[k] ??= f());

// ---------- glass shader ----------
const LW = new THREE.Vector3(-0.55, 0.75, 0.45).normalize(), LW2 = new THREE.Vector3(0.7, 0.2, 0.6).normalize();
export function glassMat(o: {tint?: string; deep?: string; hot?: number} = {}) {
  const u = {uL: {value: new THREE.Vector3()}, uL2: {value: new THREE.Vector3()}, uTint: {value: new THREE.Color(o.tint ?? '#dcfff6')}, uDeep: {value: new THREE.Color(o.deep ?? '#3aa6b0')}, uHot: {value: o.hot ?? 0}, uOp: {value: 1}};
  const m = new THREE.ShaderMaterial({uniforms: u, vertexShader: `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform vec3 uL; uniform vec3 uL2; uniform vec3 uTint; uniform vec3 uDeep; uniform float uHot; uniform float uOp; varying vec3 vN; varying vec3 vV;
    void main(){
      vec3 n = normalize(vN); vec3 v = normalize(vV); if (!gl_FrontFacing) n = -n;
      float nv = max(dot(n,v),0.0), f = 1.0 - nv;
      vec3 col = mix(uTint * 1.08, uDeep, smoothstep(0.58, 0.74, f));                              // toon: pale body, teal edge band
      col = mix(col, uDeep*0.5, smoothstep(0.84, 0.91, f));                                  // dark inner edge before the rim
      float back = max(dot(n, -uL), 0.0);
      col += vec3(0.55,0.95,0.9) * smoothstep(0.55, 0.8, back) * smoothstep(0.55, 0.3, f) * 0.6; // refracted caustic on the far side
      float lit = dot(n, uL);
      col = mix(col, vec3(1.3), smoothstep(0.91, 0.95, f) * smoothstep(-0.6, 0.2, lit));       // bright rim on the lit side
      vec3 h = normalize(uL + v); float sp = pow(max(dot(n,h),0.0), 60.0);
      col = mix(col, vec3(1.5), smoothstep(0.3, 0.45, sp));                                   // hard specular window
      vec3 h2 = normalize(uL2 + v); float sp2 = pow(max(dot(n,h2),0.0), 220.0);
      col = mix(col, vec3(1.1), smoothstep(0.3, 0.45, sp2));
      vec3 hot = mix(vec3(1.0,0.38,0.06), vec3(1.6,1.25,0.6), nv*nv);
      vec3 dull = mix(vec3(0.45,0.08,0.06), vec3(0.85,0.22,0.12), nv);
      vec3 hc = mix(dull, hot, smoothstep(0.35, 0.9, uHot));
      col = mix(col, hc, smoothstep(0.0, 0.35, uHot));
      gl_FragColor = vec4(col, uOp);
      #include <colorspace_fragment>
    }`});
  m.userData.glass = true; m.userData.ink = '#123044'; m.userData.u = u;
  return m;
}
const aim = (m: THREE.ShaderMaterial) => (o: THREE.Object3D | null) => { if (o) (o as THREE.Mesh).onBeforeRender = (_r, _s, cam) => { const u = (m as any).userData.u; u.uL.value.copy(LW).transformDirection(cam.matrixWorldInverse); u.uL2.value.copy(LW2).transformDirection(cam.matrixWorldInverse); }; };

let _dm: ReturnType<typeof mkDM> | null = null;
const mkDM = () => ({
  shellB: rcToon({color: '#2f6fe8', ink: '#0c1a5a'}), coreR: rcToon({color: '#e8382c', ink: '#4a0808'}),
  faceB: rcGlowMat('#3a7af0', 1.0, {side: THREE.DoubleSide}), faceB2: rcGlowMat('#6fa4ff', 1.0, {side: THREE.DoubleSide}), faceR: rcGlowMat('#f0402e', 1.0, {side: THREE.DoubleSide}), faceR2: rcGlowMat('#ff8a5a', 1, {side: THREE.DoubleSide}),
  crack: rcGlowMat('#ffffff', 2.4), crackX: rcGlowMat('#ffffff', 2.4, {depthTest: false}), strand: rcGlowMat('#c8141e', 1.0), crackO: rcGlowMat('#ffd25a', 2.0), arrowB: rcGlowMat('#8fd0ff', 1.3, {side: THREE.DoubleSide}), arrowR: rcGlowMat('#ffe8c8', 1.1, {side: THREE.DoubleSide}),
  shard: rcGlowMat('#e8fffb', 1.25), shardB: rcGlowMat('#8fe6e0', 1.1),
  inkLine: rcGlowMat('#0c1a3a', 1, {side: THREE.DoubleSide}),
});
const DM = () => (_dm ??= mkDM());

export type DropP = {p?: V3; r?: V3; s?: number; wobble?: number; snap?: number; burst?: number; hot?: number; cut?: boolean; race?: number; glint?: number; t?: number; halo?: number; palm?: number} & CutP;
/** the glass drop. see the header for the states */
export const GlassDrop: React.FC<DropP> = ({p = [0, 0, 0], r = [0, 0, 0], s = 1, wobble = -1, snap = -1, burst = -1, hot = 0, cut = false, race = 0, glint = 1, t = 0, halo = 1, palm = 0, ...cp}) => {
  const mat = useMemo(() => glassMat(), []), matT = useMemo(() => glassMat(), []), matF = useMemo(() => glassMat(), []);
  (mat as any).userData.u.uHot.value = hot; (matT as any).userData.u.uHot.value = hot; (matF as any).userData.u.uHot.value = hot;
  const R = DROP_R * s;
  const jig = wobble >= 0 && wobble < 0.8 ? Math.exp(-wobble * 7) * Math.sin(wobble * 70) * 0.05 : 0;
  if (burst >= 0) return <group position={p} rotation={r}><Powder R={R} t={burst} palm={palm} /></group>;
  const broke = snap >= 0;
  const full = geo('full', () => sweep(-1, LTOT)), body = geo('body', () => sweep(-1, SNAP_AT)), tip = geo('tip', () => sweep(SNAP_AT + 0.05, LTOT));
  let tipT: React.ReactNode = null;
  if (broke) { const q = at(SNAP_AT), tt = snap, fall: V3 = [q.c.x + 2.5 * tt, q.c.y - 30 * tt * tt + 3 * tt, 1.5 * tt];
    tipT = <group position={fall}><group rotation={[tt * 3, tt * 2, -tt * 9]}><group position={[-q.c.x, -q.c.y, 0]}><mesh geometry={tip} material={matT} ref={aim(matT)} /></group></group>
      {tt < 0.25 && <Glow p={[0, 0, 0]} s={3 * (1 - tt / 0.25)} kind="star" op={1 - tt / 0.25} />}</group>; }
  if (cut) return <group position={p} rotation={r}><group scale={R} rotation={[jig, 0, jig]}><Cutaway {...cp} snapped={broke} mat={mat} matF={matF} />{tipT}</group></group>;
  return <group position={p} rotation={r}>
    <group scale={R} rotation={[jig, jig * 0.6, jig * 1.4]}>
      <mesh geometry={broke ? body : full} material={mat} ref={aim(mat)} castShadow />
      {tipT}
      <RaceCrack k={race} />
      {glint > 0 && <Glow p={[-0.35, 0.55, 0.75]} s={2.6 * glint * (0.8 + 0.25 * Math.sin(t * 5))} kind="star" rot={0.2 + t * 0.15} />}
      {glint > 0 && <Glow p={[-0.3, 0.4, 0.6]} s={3.2 * glint} kind="glowW" op={0.35} />}
      {halo > 0 && hot < 0.3 && <Glow p={[0, 0, -0.6]} s={6.5 * halo} kind="glowW" op={0.45 * halo} c="#bff6ff" />}
      {hot > 0.05 && <Glow p={[0, 0, 0]} s={8 * hot} kind="glowO" op={sm(0.3, 1, hot)} />}
    </group>
  </group>;
};

// ---------- cutaway (diagram look: shell BLUE #4fa8ff ~10 % of the radius, core RED/ORANGE #ff5a3c, emissive) ----------
const crackPaths = (() => { // main crack from the snap point back along the tail into the head, then a fan of forks through the head
  const main: THREE.Vector2[] = []; const r0 = rng(3); for (let q = SNAP_AT; q >= 0.55; q -= 0.12) { const {c, t} = at(q), n = new THREE.Vector2(-t.y, t.x); main.push(c.clone().addScaledVector(n, (r0() - 0.5) * prof(q) * 0.5)); }
  const r = rng(11), forks: THREE.Vector2[][] = [];
  for (let k = 0; k < 11; k++) { const pth: THREE.Vector2[] = []; let pnt = at(0.55 + r() * 0.5).c.clone(), a = Math.PI + (k / 10 - 0.5) * 3.2;
    for (let i = 0; i < 12; i++) { pth.push(pnt.clone()); a += (r() - 0.5) * 0.8; pnt = pnt.clone().add(new THREE.Vector2(Math.cos(a), Math.sin(a)).multiplyScalar(0.09 + r() * 0.05)); if (pnt.length() > 0.97) { pth.push(pnt.clone().setLength(0.97)); break; } }
    forks.push(pth); }
  return {main, forks};
})();
export type CutP = {crack?: number; shell?: number; coreHeat?: number; strands?: number; flare?: number; flarePt?: V3; flash?: number; slice?: number; arrows?: boolean; snapped?: boolean};
const Cutaway: React.FC<CutP & {mat: THREE.ShaderMaterial; matF: THREE.ShaderMaterial}> = ({crack = 0, shell = 1, coreHeat = 0, strands = 0, flare = 0, flarePt = [0, 1, 0], flash = 0, slice = 1, arrows = false, snapped = false, mat, matF}) => {
  const d = DM(), q1 = snapped ? SNAP_AT : LTOT;
  const kc = 1 - 0.14 * cl(shell), kq = Math.round(kc * 100) / 100;
  const half = geo('half' + q1, () => sweep(-1, q1, Math.PI, Math.PI * 2)), front = geo('front' + q1, () => sweep(-1, q1, 0, Math.PI));
  const fOut = geo('fOut' + q1, () => face(-1, q1)), fIn = geo('fIn' + q1 + kq, () => face(-1 + (1 - kq) + 0.001, q1 - 0.2, kq)), fHi = geo('fHi' + q1, () => face(-0.55, q1 - 0.6, 0.42));
  // live colours: shell brightens with the squeeze (strands) and at the hammer flare; core orange (hot) -> red; all flash white
  const W = new THREE.Color('#ffffff');
  d.faceB.color.set('#4fa8ff').multiplyScalar(1.15 + 0.6 * strands).lerp(W, flash);
  d.faceB2.color.set('#9fd0ff').multiplyScalar(1.1 + 0.4 * strands).lerp(W, flash);
  d.faceR.color.set('#e8322a').lerp(new THREE.Color('#ff8a1e'), coreHeat).multiplyScalar(1.1 + 0.15 * coreHeat).lerp(W, flash);
  d.faceR2.color.set('#ff5a3c').lerp(new THREE.Color('#ffc040'), coreHeat).multiplyScalar(1.1 + 0.15 * coreHeat).lerp(W, flash);
  const kMain = cl(crack / 0.5), kFork = cl((crack - 0.45) / 0.55), segs: React.ReactNode[] = [], z = 0.02;
  const mainN = Math.floor(kMain * (crackPaths.main.length - 1));
  for (let i = 0; i < mainN; i++) { const a = crackPaths.main[i], b = crackPaths.main[i + 1]; segs.push(<Tb key={'m' + i} a={[a.x, a.y, z]} b={[b.x, b.y, z]} r={0.028} m={d.crack} sh={false} />); }
  if (kFork > 0) crackPaths.forks.forEach((f, k) => { const n = Math.floor(kFork * (f.length - 1)); for (let i = 0; i < n; i++) segs.push(<Tb key={k + 'f' + i} a={[f[i].x, f[i].y, z]} b={[f[i + 1].x, f[i + 1].y, z]} r={0.024 * (1 - i / 14)} m={d.crack} sh={false} />);
    if (n > 0 && kFork < 1) segs.push(<Glow key={'g' + k} p={[f[n].x, f[n].y, z]} s={0.45} kind="glowW" />); });
  const tipC = crackPaths.main[Math.min(mainN, crackPaths.main.length - 1)];
  // taut red strands: from the core boundary toward the centre; they sag when slack (strands 0) and pull straight (1)
  const st: React.ReactNode[] = [];
  if (strands > 0) for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + 0.2, R0 = kc * 0.97, ax = Math.cos(a) * R0, ay = Math.sin(a) * R0, sag = (1 - strands) * 0.12;
    const mx = ax * 0.55 + Math.cos(a + Math.PI / 2) * sag, my = ay * 0.55 + Math.sin(a + Math.PI / 2) * sag;
    st.push(<Tb key={'s' + i} a={[ax, ay, 0.012]} b={[mx, my, 0.012]} r={0.018} m={d.strand} sh={false} />, <Tb key={'t' + i} a={[mx, my, 0.012]} b={[ax * 0.12, ay * 0.12, 0.012]} r={0.016} m={d.strand} sh={false} />); }
  const arr: React.ReactNode[] = [];
  if (arrows) for (let i = 0; i < 10; i++) { const a = Math.PI * 0.25 + (i / 9) * Math.PI * 1.5, cx = Math.cos(a), cy = Math.sin(a);
    arr.push(<mesh key={'b' + i} geometry={ARW} material={d.arrowB} position={[cx * 1.3, cy * 1.3, 0.01]} rotation={[0, 0, a - Math.PI / 2]} scale={0.32} />); }
  const sl = cl(slice);
  return <group>
    <mesh geometry={half} material={mat} ref={aim(mat)} />
    {sl < 1 && <group position={[0, sl * 0.4, sl * 3.2]} rotation={[sl * 0.5, 0, 0]}><mesh geometry={front} material={matF} ref={aim(matF)} /></group>}
    {sl > 0 && <group>
      <mesh geometry={fOut} material={d.faceB} position={[0, 0, 0.002]} />
      <mesh geometry={fIn} material={d.faceR} position={[0, 0, 0.005]} />
      <mesh geometry={fHi} material={d.faceR2} position={[0, 0, 0.006]} />
      <mesh geometry={geo('ln' + q1 + kq, () => outline(-1 + (1 - kq), q1 - 0.2, kq))} material={d.inkLine} position={[0, 0, 0.008]} />
      <mesh geometry={geo('lo' + q1, () => outline(-1, q1, 1))} material={d.inkLine} position={[0, 0, 0.009]} />
      {st}{arr}{segs}
      {kMain > 0 && kMain < 1 && <Glow p={[tipC.x, tipC.y, z]} s={1.6} kind="star" />}
      {kMain >= 1 && kFork < 1 && <Glow p={[0.4, 0, z]} s={2.4} kind="glowW" op={0.8} />}
      {flare > 0 && <><Glow p={flarePt} s={3.5 * flare} kind="glowW" c="#7fc4ff" /><Glow p={flarePt} s={2.2 * flare} kind="star" c="#cfe8ff" /></>}
      {flash > 0 && <Glow p={[0, 0, 0.1]} s={9 * flash} kind="glowW" op={flash} />}
    </group>}
  </group>;
};
/** thin ink ring around a cut-face silhouette */
function outline(q0: number, q1: number, k: number) {
  const pts: THREE.Vector2[] = [], up: THREE.Vector2[] = [], dn: THREE.Vector2[] = [];
  for (let q = q0; q <= q1 + 1e-6; q += q < N1 ? 0.04 : 0.15) { const {c, t} = at(q), n = new THREE.Vector2(-t.y, t.x), r = prof(q) * k; up.push(c.clone().addScaledVector(n, r)); dn.push(c.clone().addScaledVector(n, -r)); }
  pts.push(...up, ...dn.reverse(), up[0]);
  const pos: number[] = [], w = 0.022;
  for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dd = b.clone().sub(a).normalize(), nn = new THREE.Vector2(-dd.y, dd.x).multiplyScalar(w);
    pos.push(a.x - nn.x, a.y - nn.y, 0, b.x - nn.x, b.y - nn.y, 0, b.x + nn.x, b.y + nn.y, 0, a.x - nn.x, a.y - nn.y, 0, b.x + nn.x, b.y + nn.y, 0, a.x + nn.x, a.y + nn.y, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.userData.flat = true; return g;
}
const ARW = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.5); s.lineTo(0.45, 0); s.lineTo(0.16, 0); s.lineTo(0.16, 0.5); s.lineTo(-0.16, 0.5); s.lineTo(-0.16, 0); s.lineTo(-0.45, 0); s.closePath(); const g = new THREE.ShapeGeometry(s); g.userData.flat = true; return g; })();
/** crack front racing up an INTACT drop (take 13): drawn on top (no depth test) so it reads through the glass. k 0..1 */
const RaceCrack: React.FC<{k: number}> = ({k}) => {
  const d = DM(); if (k <= 0) return null; const segs: React.ReactNode[] = [];
  const kMain = cl(k / 0.6), kFork = cl((k - 0.55) / 0.45), mainN = Math.floor(kMain * (crackPaths.main.length - 1));
  for (let i = 0; i < mainN; i++) { const a = crackPaths.main[i], b = crackPaths.main[i + 1]; segs.push(<Tb key={'m' + i} a={[a.x, a.y, 0]} b={[b.x, b.y, 0]} r={0.03} m={d.crackX} sh={false} />); }
  if (kFork > 0) crackPaths.forks.forEach((f, j) => { const n = Math.floor(kFork * (f.length - 1)); for (let i = 0; i < n; i++) segs.push(<Tb key={j + 'f' + i} a={[f[i].x, f[i].y, 0]} b={[f[i + 1].x, f[i + 1].y, 0]} r={0.022} m={d.crackX} sh={false} />); });
  const tip = crackPaths.main[Math.min(mainN, crackPaths.main.length - 1)];
  return <group renderOrder={20}>{segs}{kMain < 1 && <Glow p={[tip.x, tip.y, 0]} s={1.8} kind="star" />}{kFork > 0 && <Glow p={[0, 0, 0]} s={3 * kFork} kind="glowW" op={0.6} />}</group>;
};

// ---------- powder burst ----------
const NP = 800;
const PSEED = (() => { const r = rng(23), a: {p: THREE.Vector3; v: THREE.Vector3; sz: number; spin: number; b: boolean}[] = [];
  for (let i = 0; i < NP; i++) { const tail = i > NP * 0.82; let p: THREE.Vector3;
    if (tail) { const q = r() * SNAP_AT * 0.9 + 0.5, c = at(q).c; p = new THREE.Vector3(c.x, c.y, (r() - 0.5) * 0.2); }
    else { const u = r() * 2 - 1, th = r() * 6.28, rr = Math.cbrt(r()); p = new THREE.Vector3(Math.sqrt(1 - u * u) * Math.cos(th) * rr, Math.sqrt(1 - u * u) * Math.sin(th) * rr, u * rr); }
    const v = p.clone().normalize().multiplyScalar(4 + r() * 9).add(new THREE.Vector3((r() - 0.5) * 3, (r() - 0.3) * 4, (r() - 0.5) * 3));
    a.push({p, v: v.multiplyScalar(1.6), sz: 0.045 + r() * 0.08, spin: r() * 20, b: r() < 0.35}); }
  return a; })();
const Powder: React.FC<{R: number; t: number; palm?: number}> = ({R, t, palm = 0}) => {
  const d = DM();
  const meshes = useMemo(() => { const g = new THREE.IcosahedronGeometry(1, 0); const a = new THREE.InstancedMesh(g, d.shard, NP), b = new THREE.InstancedMesh(g, d.shardB, NP); a.frustumCulled = b.frustumCulled = false; return [a, b]; }, []);
  const o = new THREE.Object3D(), drag = (1 - Math.exp(-2.2 * t)) / 2.2; let na = 0, nb = 0;
  const sp = palm ? 0.45 : 1, gr = palm ? 14 : 1.2, flY = -palm / R, pr = 0.05 / R;   // palm: powder falls into a palm at local y = -palm (m)
  for (const q of PSEED) { const sz = q.sz * (palm ? 1.3 * Math.max(0.6, 1 - t / 2.6) : Math.max(0, 1 - t / 2.6)); if (sz <= 0) continue;
    let x = q.p.x + q.v.x * drag * sp, y = q.p.y + q.v.y * drag * sp - gr * t * t, z = q.p.z + q.v.z * drag * sp;
    if (palm && y < flY + sz * 0.6) { if (x * x + z * z < pr * pr) y = flY + sz * 0.6 + Math.max(0, 0.9 - Math.hypot(x, z) / pr) * 0.8; }
    o.position.set(x, y, z); o.rotation.set(q.spin * t, q.spin * t * 0.7, q.spin); o.scale.setScalar(sz); o.updateMatrix();
    if (q.b) meshes[1].setMatrixAt(nb++, o.matrix); else meshes[0].setMatrixAt(na++, o.matrix); }
  meshes[0].count = na; meshes[1].count = nb; meshes[0].instanceMatrix.needsUpdate = meshes[1].instanceMatrix.needsUpdate = true;
  const fl = Math.max(0, 1 - t / 0.15), gl: React.ReactNode[] = [];
  PSEED.slice(0, 40).forEach((q, i) => { const k = (palm ? 0.6 : Math.max(0, 1 - t / 2.2)) * (0.5 + 0.5 * Math.sin(t * 9 + i)); let y = q.p.y + q.v.y * drag * sp - gr * t * t; if (palm) y = Math.max(y, flY + 0.8); if (k > 0.05) gl.push(<Glow key={i} p={[q.p.x + q.v.x * drag * sp, y, q.p.z + q.v.z * drag * sp]} s={(palm ? 3 : 1.8) * k} kind="star" rot={i} />); });
  return <group scale={R}>
    <primitive object={meshes[0]} /><primitive object={meshes[1]} />
    {gl}
    {fl > 0 && <><Glow p={[0, 0, 0]} s={8 * (0.5 + fl)} kind="star" op={fl} /><Glow p={[0, 0, 0]} s={10} kind="glowW" op={fl} /></>}
    {t < 2.5 && <Glow p={[0, -t * 0.5, 0]} s={8 + t * 22} kind="glowW" op={0.45 * Math.max(0, 1 - t / 2.5)} c="#cfefff" />}
  </group>;
};
/** where the drop's head / snap point / tail tip are, in the drop's local frame (multiply by DROP_R * s) — for hands, sparks, cameras */
export const DROP_PTS = {head: [0, 0, 0] as V3, snap: [at(SNAP_AT).c.x, at(SNAP_AT).c.y, 0] as V3, tip: [at(LTOT).c.x, at(LTOT).c.y, 0] as V3, neck: [at(N1).c.x, at(N1).c.y, 0] as V3};
export const dropPt = (k: keyof typeof DROP_PTS, s = 1): V3 => DROP_PTS[k].map((v) => v * DROP_R * s) as V3;
