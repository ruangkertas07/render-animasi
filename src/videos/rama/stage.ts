// RAMA staging: Rama ('youngman', no hat) through 12 beats; friends, mother
// and parents as supporting cast. Identity timeline: frame = voice second*30.
// Sleeve colour tells the story: teal kaos at home, white kemeja from 'pagi'.
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {PersonP, seq, type Beat} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {Z, ss, fr, sm, pagiX, tekadX, dewasaX, sunriseX} from './geo';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const KAOS = '#2f7f8c', KEMEJA = '#f2ead8';
const rama = (o: Partial<PersonP> = {}): PersonP => ({
  who: 'youngman', p: [0, 0, 0], act: 'idle', expr: 'calm', hat: 'none',
  sleeve: KAOS, seed: 7, view: 'front', dir: 1, ...o,
});

export function stage(f: number): Stage {
  const t = f / 30, s = shotAt(f), people: PersonP[] = [];
  switch (s.name) {
    case 'bangun': {
      // asleep on the floor mattress, rises as his age is named, stretches
      const u = sm(1.75, 3.0, t), lieSide = 1 - u;
      people.push(rama({
        p: [Z.kos + 0.25 - 0.8 * u, 0.42 - 0.05 * u, 0.35 + 0.2 * u], lieSide,
        ...seq(f, [[0, 'cheek', 'closed'], [fr(2.95), 'armsUp', 'tired'], [fr(3.75), 'tired', 'tired']]),
        gaze: 'cam',
      }));
      break;
    }
    case 'nganggur': {
      // sitting on the floor cushion, phone in hand, calendar of 8 months behind
      people.push(rama({
        p: [Z.kos + 0.62, -0.27, 0.25], sit: true,
        ...seq(f, [[0, 'holdOut', 'worried'], [fr(8.4), 'think', 'worried'], [fr(11.35), 'holdOut', 'sad']]),
        gaze: [Z.kos + 0.62, 0.75, 2.2],
        beats: [[fr(6.2), 'shake'], [fr(12.4), 'blink']] as [number, Beat][],
      }));
      break;
    }
    case 'hp': {
      // seated left, scrolling; the giant phone shows the requirements
      people.push(rama({
        p: [Z.hp - 1.12, 0, 0.5], sit: true,
        ...seq(f, [[0, 'holdOut', 'calm'], [fr(ss(3)), 'think', 'worried'],
                   [fr(ss(4)), 'holdOut', 'annoyed'], [fr(25.9), 'facepalm', 'sad']]),
        gaze: [Z.hp + 0.72, 1.7, -0.8],
        beats: [[fr(21.5), 'wince'], [fr(26.2), 'shake']] as [number, Beat][],
      }));
      break;
    }
    case 'lamaran': {
      // sends envelopes flying, waits, gets the automatic reply
      people.push(rama({
        p: [Z.lamaran - 0.92, 0, 0.88],
        ...seq(f, [[0, 'present', 'happy'], [fr(30.5), 'holdOut', 'calm'],
                   [fr(33.45), 'think', 'worried'], [fr(34.5), 'slump', 'deadpan']]),
        gaze: [Z.lamaran + 0.95, 1.9, -0.7],
        beats: [[fr(34.7), 'blink']] as [number, Beat][],
      }));
      break;
    }
    case 'ibu': {
      // Rama on the phone (fake smile), mother in the kampung bubble
      people.push(rama({
        p: [Z.ibu - 1.08, 0, 0.3],
        ...seq(f, [[0, 'cheek', 'worried'], [fr(ss(7)), 'cheek', 'fake'],
                   [fr(ss(8)), 'slump', 'sad']]),
        gaze: [Z.ibu + 0.85, 1.8, -0.8],
        beats: [[fr(39.9), 'wince'], [fr(48.4), 'shake']] as [number, Beat][],
      }));
      people.push({
        who: 'grandma', p: [Z.ibu + 0.74, 0.55, -0.66], act: t < ss(8) ? 'talk' : 'wave',
        expr: t < ss(7) ? 'worried' : 'happy', hat: 'none', seed: 11, view: 'front', dir: -1,
        gaze: [Z.ibu - 1.08, 1.3, 0.3],
      });
      break;
    }
    case 'teman': {
      // friends at the glass office + treating parents at the warung;
      // Rama small in the left foreground, back to camera
      people.push(rama({
        p: [Z.teman - 0.8, 0, 2.05], act: 'slump', expr: 'sad', view: 'back',
      }));
      people.push({
        who: 'banker', p: [Z.teman - 0.72, 0, -0.55], act: 'wave', expr: 'beaming',
        hat: 'none', seed: 21, view: 'front', dir: 1, gaze: 'cam',
      });
      people.push({
        who: 'youngwoman', p: [Z.teman + 0.08, 0, -0.62], act: 'cheer', expr: 'happy',
        hat: 'none', seed: 22, view: 'front', dir: 1, gaze: 'cam',
      });
      people.push({
        who: 'shopper2', p: [Z.teman + 0.78, 0, 0.55], act: 'present', expr: 'proud',
        hat: 'none', seed: 23, view: 'front', dir: -1, gaze: [Z.teman + 1.55, 0.9, 0.2],
      });
      people.push({
        who: 'oldman', p: [Z.teman + 1.38, -0.27, 0.28], act: 'idle', expr: 'happy',
        hat: 'none', seed: 24, view: 'front', dir: -1, sit: true, gaze: [Z.teman + 1.02, 1.1, 0.55],
      });
      people.push({
        who: 'grandma', p: [Z.teman + 1.84, -0.27, 0.34], act: 'idle', expr: 'beaming',
        hat: 'none', seed: 25, view: 'front', dir: -1, sit: true, gaze: [Z.teman + 1.02, 1.1, 0.55],
      });
      break;
    }
    case 'uang': {
      // counting coins at the low table; gaze swings plate <-> motorbike
      const toMotor = t > 60.6;
      people.push(rama({
        p: [Z.uang - 0.12, -0.27, 0.42], sit: true,
        ...seq(f, [[0, 'think', 'worried'], [fr(59.85), 'point', 'worried'], [fr(61.4), 'slump', 'sad']]),
        gaze: toMotor ? [Z.uang + 1.45, 0.8, -0.5] : [Z.uang - 1.25, 0.55, 0.1],
        beats: [[fr(58.6), 'nod'], [fr(62.0), 'shake']] as [number, Beat][],
      }));
      break;
    }
    case 'teras': {
      // porch at night, looking at the sky
      people.push(rama({
        p: [Z.teras - 0.35, -0.12, 0.15], sit: true,
        ...seq(f, [[0, 'lookUp', 'sad'], [fr(67.0), 'think', 'worried'], [fr(70.7), 'lookUp', 'sad']]),
        gaze: [Z.teras + 1.6, 6.5, -8],
        beats: [[fr(71.0), 'blink']] as [number, Beat][],
      }));
      break;
    }
    case 'pagi': {
      // wakes again, showers, best shirt, walks out with the folder
      const walking = t >= 80.2;
      people.push(rama({
        p: [pagiX(t), 0, 0.35], sleeve: t >= 78.05 ? KEMEJA : KAOS,
        view: walking ? 'side' : 'front',
        ...seq(f, [[0, 'armsUp', 'tired'], [fr(ss(13)), 'cheer', 'calm'],
                   [fr(78.05), 'proud', 'calm'], [fr(80.2), 'walk', 'calm']]),
        gaze: walking ? [pagiX(t) + 6, 1.5, 0.35] : 'cam',
        beats: [[fr(75.4), 'pop']] as [number, Beat][],
      }));
      break;
    }
    case 'tekad': {
      // keeps walking past the closed doors
      people.push(rama({
        p: [tekadX(t), 0, 0.3], sleeve: KEMEJA, view: 'side',
        act: 'tiredWalk', expr: t < 85.05 ? 'worried' : 'calm',
        faces: [[0, 'worried'], [fr(85.05), 'calm']],
        gaze: [tekadX(t) + 6, 1.5, 0.3],
        beats: [[fr(84.0), 'wince'], [fr(86.6), 'nod']] as [number, Beat][],
      }));
      break;
    }
    case 'dewasa': {
      // slows at the lit door, small smile, walks on
      const stopped = t >= ss(16) - 0.15 && t < ss(16) + 0.8;
      people.push(rama({
        p: [dewasaX(t), 0, 0.3], sleeve: KEMEJA, view: stopped ? 'front' : 'side',
        act: stopped ? 'proud' : 'walk',
        expr: t < 94.3 ? 'calm' : 'happy',
        faces: [[0, 'calm'], [fr(94.3), 'happy']],
        gaze: stopped ? [Z.pintu + 1.05, 1.8, -1.2] : [dewasaX(t) + 6, 1.5, 0.3],
        beats: [[fr(94.5), 'pop']] as [number, Beat][],
      }));
      break;
    }
    case 'penutup': {
      // sunrise walk, ends waving at the viewer
      const done = t >= 100.55;
      people.push(rama({
        p: [sunriseX(t), 0, 0.3], sleeve: KEMEJA, view: done ? 'front' : 'side',
        act: done ? 'wave' : 'walk', expr: 'beaming',
        gaze: done ? 'cam' : [sunriseX(t) + 6, 1.6, 0.3],
        beats: [[fr(100.7), 'pop']] as [number, Beat][],
      }));
      break;
    }
  }
  return {people, carts: [], extra: [], cars: [], meters: [], things: {} as Things, clock: 7, nStoryCars: 0};
}
