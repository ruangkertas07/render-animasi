// BULAN staging: one rider ('youngman', helmet drawn by the set) on his motorbike.
// Identity timeline: frame = voice second * 30. No pose duduk-motor in the rig:
// sit:true (thighs bent, hips at seat height) + act 'aim' (both fists forward
// onto the handlebar grips) + person origin at seat height reads as riding.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP, seq, type Beat} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {bikeAt, riderP, ss, fr, sm, lerp, EARTH, EARTH_R, MOON_DIR} from './geo';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const moonGaze = (p: V3): V3 => [p[0] + MOON_DIR[0] * 30, p[1] + MOON_DIR[1] * 30, p[2] + MOON_DIR[2] * 30];

export function stage(f: number): Stage {
  const t = f / 30, s = shotAt(f), people: PersonP[] = [];
  const b = bikeAt(t), rp = riderP(b);
  const ride = (o: Partial<PersonP> = {}): PersonP => ({
    who: 'youngman', p: rp, act: 'aim', expr: 'calm', sit: true, hat: 'none',
    sleeve: '#e8a51c', seed: 3, view: 'side', dir: 1, gaze: moonGaze(rp), ...o,
  });
  switch (s.name) {
    case 'ride': {
      // cruising, then notices the moon on "bulan ngikutin" (~2.9 s)
      people.push(ride({
        expr: t < 4.1 ? 'calm' : 'suspicious',
        faces: [[0, 'calm'], [fr(4.1), 'suspicious']],
        beats: [[fr(4.3), 'blink'], [fr(5.1), 'squint']] as [number, Beat][],
      }));
      break;
    }
    case 'belok': {
      // turn, stop at the sign, stare up: it stopped too
      const stopped = t > ss(2) + 0.9;
      people.push(ride({
        expr: stopped ? 'surprised' : 'suspicious',
        faces: [[0, 'suspicious'], [fr(ss(2) + 0.9), 'surprised']],
        beats: [[fr(ss(2) + 1.15), 'gasp']] as [number, Beat][],
      }));
      break;
    }
    case 'ngintil': {
      // glancing back/up at the stalker moon, nervous grin
      people.push(ride({
        expr: 'nervousGrin',
        beats: [[fr(ss(3) + 0.8), 'shake'], [fr(ss(3) + 1.7), 'blink']] as [number, Beat][],
      }));
      break;
    }
    case 'naksir': {
      // "nggak naksir": head-shake, then relieved laugh
      const laugh = t > ss(5);
      people.push(ride({
        ...seq(f, [[0, 'aim', 'suspicious'], [fr(ss(4) + 1.05), 'aim', 'smirk'], [fr(ss(5)), 'aim', 'laugh']]),
        beats: [[fr(ss(4) + 1.0), 'shake']] as [number, Beat][],
        fx: laugh ? {blush: 0.5} : undefined,
      }));
      break;
    }
    case 'jarak': {
      // standing on the diagram Earth, pointing up at the far moon
      const p: V3 = [EARTH[0] - 0.55, EARTH[1] + EARTH_R - 0.16, EARTH[2] + 0.5];
      people.push({
        who: 'youngman', p, act: t < ss(7) ? 'pointUp' : 'present',
        expr: t < ss(7) ? 'surprised' : 'beaming', hat: 'none', sleeve: '#e8a51c', seed: 3,
        gaze: [9.5, 13.2, -60],
        faces: [[0, 'surprised'], [fr(ss(7)), 'beaming']],
      });
      break;
    }
    case 'sudut': {
      people.push(ride({expr: 'calm', beats: [[fr(ss(8) + 2.2), 'nod']] as [number, Beat][]}));
      break;
    }
    case 'parallax': {
      // teacher mode: calm, nods at each labelled layer
      people.push(ride({
        expr: t < ss(13) ? 'calm' : 'smirk',
        faces: [[0, 'calm'], [fr(ss(13)), 'smirk']],
        beats: [[fr(ss(10)), 'nod'], [fr(ss(11)), 'nod'], [fr(ss(12)), 'nod'], [fr(ss(13)), 'pop']] as [number, Beat][],
      }));
      break;
    }
    case 'diam': {
      people.push(ride({expr: 'proud'}));
      break;
    }
    case 'pulang': {
      const tOff = ss(16) + 0.55;   // steps off the bike after stopping
      if (t < tOff) {
        people.push(ride({expr: t < ss(15) + 2.2 ? 'calm' : 'happy', faces: [[0, 'calm'], [fr(ss(15) + 2.2), 'happy']]}));
      } else {
        // standing beside the parked bike, waving up at the moon over the roof
        const u = sm(tOff, tOff + 0.7, t);
        const p: V3 = [lerp(rp[0], 22.15, u), lerp(rp[1], 0, u), lerp(rp[2], -2.35, u)];
        people.push({
          who: 'youngman', p, act: u < 1 ? 'walk' : 'wave', expr: 'beaming',
          hat: 'none', sleeve: '#e8a51c', seed: 3, gaze: moonGaze(p),
          beats: [[fr(ss(16) + 1.5), 'pop']] as [number, Beat][],
        });
      }
      break;
    }
  }
  return {people, carts: [], extra: [], cars: [], meters: [], things: {} as Things, clock: 21, nStoryCars: 0};
}
