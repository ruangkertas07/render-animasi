// RAMA look: dawn kos -> grey job-hunt day -> warm mother call -> bright
// office/warung -> dim counting-coins interior -> starry porch night ->
// dawn again -> grey doors -> golden lit door -> sunrise. Moods keyed on
// shot names from timeline.ts; practicals are the kos lamp / phone glow.
import type {Tod} from '../../engine/look/look';
import {rgb, type MoodKey, type FxEvent, type MoodName, type MoodState} from '../../engine/look/moods';
import {Z} from './geo';

export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;

type V3 = [number, number, number];
const L: Record<string, [MoodName, Partial<MoodState>]> = {
  // dawn through the kos window: warm key, blue-violet shadows
  dawnKos: ['golden', {fogCol: rgb('#e8c4b0'), fogD: 0.0016, fogH: 0.04, fogAuto: 0, sunCol: rgb('#ffd9b0'), sunI: 2.7, sunEl: 20,
    fillSky: rgb('#7a90c8'), fillGround: rgb('#a88468'), fillI: 1.55, ambCol: rgb('#a8a4c8'), ambI: 0.24, sat: 1.02, exposure: 1.0,
    skyTop: rgb('#7a90d0'), skyHor: rgb('#ffd8c0'), skyMix: 0.9, practI: 3}],
  // flat grey-blue morning interior (the job hunt)
  greyDay: ['day', {fogCol: rgb('#c4cbd8'), fogD: 0.0016, fogH: 0.04, fogAuto: 0, sat: 0.96, sunI: 2.4, fillI: 1.9,
    skyTop: rgb('#8aa4cc'), skyHor: rgb('#e4e8f0'), skyMix: 0.85, practI: 2}],
  // bright city day for office + warung
  cityDay: ['day', {fogCol: rgb('#c9d4ef'), fogD: 0.0022, fogH: 0.05, sat: 1.14,
    skyTop: rgb('#4a78d8'), skyHor: rgb('#dcecf8'), skyMix: 0.9}],
  // warm afternoon (mother's call / lit door)
  warm: ['golden', {fogCol: rgb('#e0c8a0'), fogD: 0.0018, fogH: 0.04, fogAuto: 0, sat: 1.04, fillSky: rgb('#7a90c8'), fillI: 1.6, ambI: 0.24,
    skyTop: rgb('#6a80c4'), skyHor: rgb('#ffdcb0'), skyMix: 0.9, practI: 3}],
  // dim kos interior, one warm lamp (counting coins)
  lampKos: ['interior-palace', {fogCol: rgb('#6a5638'), fogD: 0.002, fogH: 0.03, fogAuto: 0, sunI: 1.1,
    skyTop: rgb('#4a4460'), skyHor: rgb('#a8845c'), skyMix: 0.7, practI: 6, sat: 1.05}],
  // porch night, gentler than bulan's (warm porch bulb in the set)
  night: ['night-fire', {sunCol: rgb('#a8c0ff'), sunI: 1.0, sunEl: 38, sunAz: 60,
    fillSky: rgb('#2e46a0'), fillGround: rgb('#1a2048'), fillI: 1.8, ambCol: rgb('#4a55a8'), ambI: 0.42,
    moonCol: rgb('#8fa8ff'), moonI: 0.8, fogCol: rgb('#232f6e'), fogD: 0.0035, fogH: 0.05, fogMax: 0.6, fogAuto: 0,
    skyTop: rgb('#070f3d'), skyHor: rgb('#2c3d8a'), skyMix: 1, stars: 1, clouds: 0.2,
    exposure: 1.18, sat: 1.16, contrast: 1.08, bloomI: 1.1, bloomThr: 0.8, vignette: 0.42,
    charTint: rgb('#d3dcff'), rain: 0, wet: 0, practI: 5}],
  // sunrise finale
  sunrise: ['golden', {fogCol: rgb('#f0c8a4'), fogD: 0.0024, fogH: 0.05, sunCol: rgb('#ffb070'), sunEl: 10,
    skyTop: rgb('#5a74c8'), skyHor: rgb('#ffc890'), skyMix: 1, sat: 1.12, exposure: 1.14, fillI: 2.1, ambI: 0.34}],
};
const mk = (at: string, l: string, scene: any = {}, o: Partial<MoodState> = {}): MoodKey =>
  ({at, mood: L[l][0], o: {...L[l][1], ...o}, scene: {sunAzWorld: 55, ...scene}} as MoodKey);
const lampAt = (x: number, y = 2.35, z = -0.6): V3 => [x, y, z];

export const MOODS: MoodKey[] = [
  mk('bangun', 'dawnKos', {practicals: [{p: lampAt(Z.kos + 1.35), i: 2.2, bulb: 0.045, flicker: 0}]}),
  mk('nganggur', 'greyDay', {practicals: [{p: lampAt(Z.kos + 1.35), i: 1.6, bulb: 0.045, flicker: 0}]}),
  mk('hp', 'greyDay', {practicals: [{p: lampAt(Z.hp + 0.9, 2.0, 0.4), i: 2.4, bulb: 0.04, flicker: 0}]}),
  mk('lamaran', 'greyDay', {practicals: [{p: lampAt(Z.lamaran - 1.2, 2.2, -0.4), i: 1.8, bulb: 0.045, flicker: 0}]}),
  mk('ibu', 'warm', {practicals: [{p: lampAt(Z.ibu - 1.3, 2.3, -0.4), i: 2.4, bulb: 0.045, flicker: 0}]}),
  mk('teman', 'cityDay'),
  mk('uang', 'lampKos', {practicals: [{p: lampAt(Z.uang + 0.85, 1.95, -0.3), i: 3.2, bulb: 0.05, flicker: 0.06}]}),
  mk('teras', 'night', {practicals: [{p: lampAt(Z.teras - 1.45, 2.55, -1.2), i: 3.4, bulb: 0.05, flicker: 0.05}]}),
  mk('pagi', 'dawnKos'),
  mk('tekad', 'greyDay', {sat: 0.88}),
  mk('dewasa', 'warm', {practicals: [{p: lampAt(Z.pintu + 1.05, 2.1, -1.1), i: 3.6, bulb: 0.05, flicker: 0}]}),
  mk('penutup', 'sunrise'),
];
export const FX: FxEvent[] = [];
export const TRANSITIONS = [
  {at: 'nganggur', kind: 'cut' as const},
  {at: 'hp', kind: 'cut' as const},
  {at: 'lamaran', kind: 'dip' as any, frames: 10},
  {at: 'ibu', kind: 'cut' as const},
  {at: 'teman', kind: 'cut' as const},
  {at: 'uang', kind: 'dip' as any, frames: 10},
  {at: 'teras', kind: 'dissolve' as const, frames: 12},
  {at: 'pagi', kind: 'dissolve' as const, frames: 12},
  {at: 'tekad', kind: 'cut' as const},
  {at: 'dewasa', kind: 'dissolve' as const, frames: 10},
  {at: 'penutup', kind: 'dissolve' as const, frames: 12},
];
/** captions low, clear of Rama + labels (bulan standard) */
export const CAPTIONS = [{from: 0, to: 999, y: 0.865}];
export const KEYS: {from: string; to: string; at: [number, number, number]; r: number}[] = [];
export const FOCUS = [{from: 0, to: 999, px: 0}];
export const CAPTION_STYLE = {font: 'Baloo2, "Arial Black", sans-serif', fontUrl: 'rama/fonts/Baloo2.ttf', size: 82, stroke: 10, weight: 800};
export const LOOK_DEBUG = false;
