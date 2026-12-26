// KIT royalcourt: materials + ink. Family-A look done inside the kit (the BASIC render has no outline / grade pass):
//  - rcToon: toon with a hue-shifted ramp (violet shadow -> lavender mid -> warm cream lit) and violet-tinted indirect light
//  - <Ink>: inverted-hull outlines, constant screen width (~2.6 px @1080), colour = surface x0.28 pushed toward navy-plum
//  - glow sprites (fake bloom), additive light shafts
// Turn the hull ink off (if a screen-space outline pass lands in look/render) with setRcInk(false).
import React, {useLayoutEffect, useRef} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import type {V3} from '../../core/clock';
import {paintGlow, paintStar, paintShaft} from './paint';

// ---------- tinted toon ----------
const RAMP = `
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
  float d = dot( normal, lightDirection );
  float fw = fwidth( d ) * 0.5 + 0.035;
  vec3 c = mix( vec3(0.46, 0.38, 0.60), vec3(0.86, 0.80, 0.84), smoothstep( 0.02 - fw, 0.02 + fw, d ) );
  return mix( c, vec3(1.06, 0.98, 0.88), smoothstep( 0.42 - fw, 0.42 + fw, d ) );
}`;
export type ToonO = THREE.MeshToonMaterialParameters & {ink?: string; noInk?: boolean};
export function rcToon(o: ToonO = {}) {
  const {ink, noInk, ...p} = o;
  const m = new THREE.MeshToonMaterial(p);
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <gradientmap_pars_fragment>', RAMP)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= vec3(0.94, 0.86, 1.02);');
  };
  m.customProgramCacheKey = () => 'rcToon';
  if (ink) m.userData.ink = ink; if (noInk) m.userData.noInk = true;
  return m;
}
/** unlit colour (emissive bits: flames, embers, glowing glass). c may exceed 1 for a hot look */
export const rcGlowMat = (c: THREE.ColorRepresentation, k = 1, o: THREE.MeshBasicMaterialParameters = {}) => { const m = new THREE.MeshBasicMaterial({...o, color: new THREE.Color(c).multiplyScalar(k), toneMapped: false}); m.userData.noInk = true; return m; };
/** additive material from a texture */
export const rcAdd = (map: THREE.Texture, c: THREE.ColorRepresentation = '#ffffff', op = 1) => { const m = new THREE.MeshBasicMaterial({map, color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false}); m.userData.noInk = true; return m; };

// ---------- ink (inverted hull) ----------
export const INK_U = {uPx: {value: 1.3}, uRes: {value: new THREE.Vector2(540, 960)}};
let INK_ON = true;
export const setRcInk = (on: boolean) => { INK_ON = on; };
const NAVY = new THREE.Color('#1b1640');
const inkMats = new Map<string, THREE.MeshBasicMaterial>();
export function inkMat(col: THREE.ColorRepresentation, w = 1) {
  const c = new THREE.Color(col), key = c.getHexString() + ':' + w;
  let m = inkMats.get(key); if (m) return m;
  m = new THREE.MeshBasicMaterial({color: c, side: THREE.BackSide, toneMapped: true, fog: true});
  m.onBeforeCompile = (s) => {
    s.uniforms.uPx = INK_U.uPx; s.uniforms.uRes = INK_U.uRes; s.uniforms.uW = {value: w};
    s.vertexShader = 'attribute vec3 smoothN;\nuniform float uPx; uniform float uW; uniform vec2 uRes;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      vec3 sn = smoothN;
      #ifdef USE_INSTANCING
        sn = mat3( instanceMatrix ) * sn;
      #endif
      vec3 vn = normalize( normalMatrix * sn );
      vec2 dn = ( projectionMatrix * vec4( vn, 0.0 ) ).xy;
      float L = length( dn ); if ( L > 1e-6 ) dn /= L;
      gl_Position.xy += dn * uPx * uW * gl_Position.w * 2.0 / uRes;
      gl_Position.z += 0.00002 * gl_Position.w;`);
  };
  m.customProgramCacheKey = () => 'rcInk';
  m.userData.noInk = true; inkMats.set(key, m); return m;
}
/** ink colour for a material: explicit userData.ink, else surface colour x0.28 mixed 30 % toward navy-plum */
export function inkOf(mat: THREE.Material) {
  const u = (mat as any).userData; if (u.ink) return new THREE.Color(u.ink);
  const c = ((mat as any).color as THREE.Color | undefined)?.clone() ?? new THREE.Color('#888');
  return c.multiplyScalar(0.28).lerp(NAVY, 0.3);
}
/** averaged normals per position (hull without gaps at hard edges) */
export function smoothN(g: THREE.BufferGeometry) {
  if (g.getAttribute('smoothN')) return;
  if (g.userData.smooth && g.getAttribute('normal')) { g.setAttribute('smoothN', g.getAttribute('normal')); return; }
  const p = g.getAttribute('position'), n = g.getAttribute('normal'); if (!p) return;
  if (!n) g.computeVertexNormals();
  const nn = g.getAttribute('normal'), acc = new Map<string, THREE.Vector3>(), keys: string[] = [];
  const q = (v: number) => Math.round(v * 1e4);
  for (let i = 0; i < p.count; i++) { const k = q(p.getX(i)) + ',' + q(p.getY(i)) + ',' + q(p.getZ(i)); keys.push(k); const a = acc.get(k) ?? acc.set(k, new THREE.Vector3()).get(k)!; a.x += nn.getX(i); a.y += nn.getY(i); a.z += nn.getZ(i); }
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const a = acc.get(keys[i])!.clone(); if (a.lengthSq() < 1e-8) a.set(nn.getX(i), nn.getY(i), nn.getZ(i)); a.normalize(); out[i * 3] = a.x; out[i * 3 + 1] = a.y; out[i * 3 + 2] = a.z; }
  g.setAttribute('smoothN', new THREE.BufferAttribute(out, 3));
}
const FLAT = new Set(['PlaneGeometry', 'CircleGeometry', 'ShapeGeometry', 'RingGeometry']);
function inkable(o: THREE.Object3D): o is THREE.Mesh {
  const m = o as THREE.Mesh; if (!m.isMesh || m.userData.inkOf || m.userData.noInk) return false;
  const mat = m.material as THREE.Material; if (Array.isArray(mat) || !mat || mat.userData.noInk || mat.transparent || mat.blending === THREE.AdditiveBlending) return false;
  if (FLAT.has(m.geometry.type) || m.geometry.userData.flat) return false;
  return (mat as any).isMeshToonMaterial || (mat as any).isMeshMatcapMaterial || !!mat.userData.ink || !!mat.userData.glass;
}
function attach(root: THREE.Object3D, w: number) {
  const todo: THREE.Mesh[] = [];
  root.traverse((o) => { if (inkable(o)) todo.push(o); });
  for (const m of todo) {
    const mat = m.material as THREE.Material, ww = (m.userData.inkW ?? 1) * w;
    let h = m.userData.hull as THREE.Mesh | undefined;
    if (h && (h.geometry !== m.geometry || h.userData.src !== mat)) { m.remove(h); h = undefined; }
    if (!h) {
      smoothN(m.geometry);
      if ((m as THREE.InstancedMesh).isInstancedMesh) { const im = m as THREE.InstancedMesh, hi = new THREE.InstancedMesh(im.geometry, inkMat(inkOf(mat), ww), im.count); hi.instanceMatrix = im.instanceMatrix; hi.frustumCulled = false; h = hi; }
      else h = new THREE.Mesh(m.geometry, inkMat(inkOf(mat), ww));
      h.userData.inkOf = m; h.userData.src = mat; h.castShadow = false; h.receiveShadow = false; h.raycast = () => {}; m.add(h); m.userData.hull = h;
    }
    if ((m as THREE.InstancedMesh).isInstancedMesh) (h as THREE.InstancedMesh).count = (m as THREE.InstancedMesh).count;
    h.visible = INK_ON && m.visible;
  }
}
/** wrap set pieces: every toon mesh below gets an ink hull. w = width multiplier (1 = ~2.6 px at 1080 wide) */
export const Ink: React.FC<{children?: React.ReactNode; w?: number}> = ({children, w = 1}) => {
  const ref = useRef<THREE.Group>(null), {size} = useThree();
  INK_U.uRes.value.set(size.width, size.height); INK_U.uPx.value = 2.6 * size.width / 1080;
  useLayoutEffect(() => { if (ref.current) attach(ref.current, w); });
  return <group ref={ref}>{children}</group>;
};

// ---------- shared geometry + JSX helpers ----------
export const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl: new THREE.CylinderGeometry(1, 1, 1, 20), cyl8: new THREE.CylinderGeometry(1, 1, 1, 8), cyl32: new THREE.CylinderGeometry(1, 1, 1, 32),
  sph: new THREE.SphereGeometry(1, 20, 14), sphL: new THREE.SphereGeometry(1, 12, 8), cone: new THREE.ConeGeometry(1, 1, 20), plane: new THREE.PlaneGeometry(1, 1), circ: new THREE.CircleGeometry(1, 32),
  torus: new THREE.TorusGeometry(1, 0.08, 8, 40), hemi: new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
};
G.sph.userData.smooth = G.sphL.userData.smooth = G.torus.userData.smooth = true;
export const M: React.FC<{g?: THREE.BufferGeometry; m: THREE.Material; p?: V3; s?: V3 | number; r?: V3; sh?: boolean; rc?: boolean; noInk?: boolean; inkW?: number}> = ({g = G.box, m, p = [0, 0, 0], s = 1, r, sh = true, rc = true, noInk, inkW}) =>
  <mesh geometry={g} material={m} position={p} scale={s as any} rotation={r} castShadow={sh} receiveShadow={rc} userData={noInk || inkW ? {noInk, inkW} : undefined} />;
/** tube / bar from a to b (cylinder or square) */
export const Tb: React.FC<{a: V3; b: V3; r?: number; m: THREE.Material; sq?: boolean; sh?: boolean; g?: THREE.BufferGeometry}> = ({a, b, r = 0.012, m, sq, sh = true, g}) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={g ?? (sq ? G.box : G.cyl)} material={m} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} quaternion={q} scale={sq ? [r * 2, len, r * 2] : [r, len, r]} castShadow={sh} />;
};

// ---------- glow / sparkle / shafts ----------
let _fx: ReturnType<typeof mkFx> | null = null;
const mkFx = () => ({
  glow: paintGlow(), glowO: paintGlow('rgba(255,220,150,1)', 'rgba(255,120,30,.45)'), glowW: paintGlow('rgba(255,255,255,1)', 'rgba(200,240,255,.35)'), star: paintStar(), shaft: paintShaft(),
});
export const FX = () => (_fx ??= mkFx());
const spriteMats = new Map<string, THREE.SpriteMaterial>();
const sprMat = (k: 'glow' | 'glowO' | 'glowW' | 'star', c: string, op: number) => { const key = k + c + op.toFixed(3); let m = spriteMats.get(key); if (!m) { m = new THREE.SpriteMaterial({map: FX()[k], color: c, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false}); spriteMats.set(key, m); } return m; };
/** additive halo sprite (fake bloom). kind: glow (warm) / glowO (orange fire) / glowW (cool white) / star (4-point glint) */
export const Glow: React.FC<{p: V3; s: number; c?: string; op?: number; kind?: 'glow' | 'glowO' | 'glowW' | 'star'; rot?: number}> = ({p, s, c = '#ffffff', op = 1, kind = 'glow', rot = 0}) => {
  if (op <= 0.003 || s <= 0) return null;
  const m = sprMat(kind, c, Math.round(op * 50) / 50);
  if (rot) { const mm = m.clone(); mm.rotation = rot; return <sprite position={p} scale={[s, s, s]} material={mm} renderOrder={10} />; }
  return <sprite position={p} scale={[s, s, s]} material={m} renderOrder={10} />;
};
let _shaftM: THREE.MeshBasicMaterial | null = null;
/** window light shaft: an additive slab from `from` (window) toward `to` (floor patch), width w; drawn as 2 crossed planes */
export const Shaft: React.FC<{from: V3; to: V3; w: number; op?: number; c?: string}> = ({from, to, w, op = 0.22, c = '#ffe2b0'}) => {
  const m = React.useMemo(() => { const mm = (_shaftM ??= rcAdd(FX().shaft, '#ffffff', 1)).clone(); mm.color.set(c); mm.opacity = op; return mm; }, [c, op]);
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), d = b.clone().sub(a), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.clone().normalize());
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return <group position={mid} quaternion={q}>
    <mesh geometry={G.plane} material={m} scale={[w, len, 1]} renderOrder={5} />
    <mesh geometry={G.plane} material={m} scale={[w * 0.8, len, 1]} rotation={[0, Math.PI / 2, 0]} renderOrder={5} />
  </group>;
};
/** seeded rng */
export const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
export const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a: number, b: number, x: number) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
