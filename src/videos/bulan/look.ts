// BULAN look: one moonlit night mood for the whole film (night-fire base,
// gentler fog for village scale, warm practicals from lamps/windows in the set).
import type {Tod} from '../../engine/look/look';
import {rgb, type MoodKey, type FxEvent, type MoodState} from '../../engine/look/moods';

export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;

const night: Partial<MoodState> = {
  sunCol: rgb('#a8c0ff'), sunI: 1.15, sunEl: 38, sunAz: 60,          // moonlight key
  fillSky: rgb('#2e46a0'), fillGround: rgb('#1a2048'), fillI: 1.9,
  ambCol: rgb('#4a55a8'), ambI: 0.42,
  moonCol: rgb('#8fa8ff'), moonI: 0.85,
  fogCol: rgb('#232f6e'), fogD: 0.0042, fogH: 0.05, fogMax: 0.62, fogAuto: 0,
  skyTop: rgb('#070f3d'), skyHor: rgb('#2c3d8a'), skyMix: 1, stars: 1, clouds: 0.25,
  exposure: 1.2, sat: 1.18, contrast: 1.08,
  bloomI: 1.15, bloomThr: 0.78, vignette: 0.4,
  charTint: rgb('#d3dcff'), rain: 0, wet: 0.12, practI: 5,
};
const mk = (at: string, o: Partial<MoodState> = {}): MoodKey =>
  ({at, mood: 'night-fire', o: {...night, ...o}, scene: {sunAzWorld: 55}} as MoodKey);

export const MOODS: MoodKey[] = [
  mk('ride'), mk('belok'), mk('ngintil'), mk('naksir', {fogD: 0.0018}),
  mk('jarak', {fogD: 0.0012, fogMax: 0.3}),                            // diagram in the sky: clear air
  mk('sudut', {fogD: 0.0022}), mk('parallax', {fogD: 0.0015}), mk('diam'),
  mk('pulang', {exposure: 1.18, sat: 1.22}),                           // warm homecoming lift
];
export const FX: FxEvent[] = [];
export const TRANSITIONS = [
  {at: 'belok', kind: 'cut' as const},
  {at: 'ngintil', kind: 'cut' as const},
  {at: 'naksir', kind: 'cut' as const},
  {at: 'jarak', kind: 'dip' as any, frames: 10},
  {at: 'sudut', kind: 'dip' as any, frames: 10},
  {at: 'parallax', kind: 'cut' as const},
  {at: 'diam', kind: 'cut' as const},
  {at: 'pulang', kind: 'dissolve' as const, frames: 10},
];
/** captions low over the road, clear of rider + moon */
export const CAPTIONS = [{from: 0, to: 999, y: 0.865}];
export const KEYS: {from: string; to: string; at: [number, number, number]; r: number}[] = [];
export const FOCUS = [{from: 0, to: 999, px: 0}];
export const CAPTION_STYLE = {font: 'Baloo2, "Arial Black", sans-serif', fontUrl: 'bulan/fonts/Baloo2.ttf', size: 82, stroke: 10, weight: 800};
export const LOOK_DEBUG = false;
