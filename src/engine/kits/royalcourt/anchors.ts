// KIT royalcourt: named anchors (world metres, +y up). The hall runs along z: entrance doors at z = +8, throne dais at the back (z ~ -12).
// Camera convention (takes_api): az 0 = camera on +z looking -z, so az 0 looks from the doors toward the throne.
// Pure data (no THREE / DOM) so stage.ts and takes.ts can import it.
import type {V3} from '../../core/clock';
export const HALL = {x0: -6, x1: 6, z0: -14.4, z1: 8, h: 6.4, dais: 0.42, colX: 3.6};
export const ANVIL_TOP_Y = 0.52;
export const PEDESTAL_TOP_Y = 0.62;
export const CUSHION_TOP_Y = 0.42 + 0.62 + 0.075;   // cushion on its gilt stand on the dais
export const RC_ANCHORS = {
  // ---- throne room ----
  throne: [0, 0.42, -12.55] as V3,              // throne base on the dais (king sits here: hip ~0.9 m)
  throneSeat: [0, 0.42 + 0.46, -12.45] as V3,   // seat surface
  kingStand: [0, 0.42, -11.55] as V3,           // king standing at the front edge of the dais
  daisFront: [0, 0, -10.2] as V3,               // foot of the dais steps (carpet centre)
  cushion: [1.15, CUSHION_TOP_Y, -11.7] as V3,  // top of the red velvet cushion on the gilt stand beside the throne
  // test area (SHOTLIST: duke + king screen-LEFT (-x), rupert + captain screen-RIGHT (+x), pedestal between, court horseshoe behind)
  pedestal: [0, 0, -6.2] as V3,                 // marble test pedestal; top surface at PEDESTAL_TOP_Y
  pedestalTop: [0, 0.62, -6.2] as V3,           // pedestal top surface (black cushion s=0.5 sits here)
  dropOnCushion: [0, 0.62 + 0.087 * 0.5 + 0.0062, -6.2] as V3,   // drop centre resting on the black cushion (head radius 0.0065)
  anvil: [0.05, 0, -4.9] as V3,                 // where the footmen set the anvil (on its block), horn toward +x
  anvilTop: [0.05, ANVIL_TOP_Y, -4.9] as V3,    // anvil face (drop sits here)
  king: [-0.72, 0, -6.15] as V3,                // king standing at the pedestal for the swing (screen-left)
  kingChair: [-2.35, 0, -6.7] as V3,            // the king's armchair (take 5), turned toward the pedestal
  kingTable: [-1.75, 0, -7.35] as V3,           // side table with the Delft bowl (tadpole, take 2)
  rupert: [0.78, 0, -6.35] as V3,               // Prince Rupert, right of the pedestal
  duke: [-0.72, 0, -4.75] as V3,                // duke at the anvil (screen-left)
  captain: [0.95, 0, -5.45] as V3,              // captain: boot ~0.9 m (three feet) from the pedestal; aim toward -x
  yardRod: [[0.92, 0, -5.55], [0.12, 0, -6.05]] as [V3, V3],  // tailor's yard-rod from the captain's boot to the pedestal
  windowBay: [4.55, 0, -0.8] as V3,             // analogy staging in the right window bay (duke punches, jester holds the bladder)
  jester: [4.75, 0, -0.25] as V3,
  throneSpot: [0, 0.42, -12.45] as V3,          // king seated on the throne (dais)
  horseshoe: Array.from({length: 11}, (_, i) => { const a = -1.75 + (i / 10) * 3.5; return [Math.sin(a) * 2.25, 0, -6.2 - Math.cos(a) * 1.55] as V3; }),
  courtiersL: [[-2.2, 0, -8.6], [-2.6, 0, -3.6], [-2.1, 0, -2.6], [-2.7, 0, -1.6]] as V3[],
  courtiersR: [[2.2, 0, -8.6], [2.7, 0, -3.5], [2.15, 0, -2.5], [2.85, 0, -1.5]] as V3[],
  guards: [[-1.5, 0.42, -12.3], [1.6, 0.42, -12.3], [-1.6, 0, -10.0], [1.7, 0, -10.0]] as V3[],
  table: [3.1, 0, 4.3] as V3,                   // banquet table centre (front right), long axis along z
  doors: [0, 0, 7.9] as V3,
  // ---- glassmaker's mini-set (own walls; far from the hall) ----
  furnace: [40, 0, -1.6] as V3,                 // furnace mouth centre is FURNACE_MOUTH
  furnaceMouth: [40, 0.78, -1.05] as V3,
  glassmaker: [39.1, 0, 0.1] as V3,             // where the glassmaker stands holding the rod
  rodTip: [40.55, 0.62, 0.35] as V3,            // glowing blob on the rod tip (default rod pose)
  bucket: [40.55, 0, 0.35] as V3,               // bucket under the rod tip; water surface at BUCKET_WATER_Y
  // ---- analogy mini-set: fist vs balloon, then a pin ----
  balloon: [-40, 0.9, 0] as V3,                 // balloon centre
  fist: [-40.75, 0.9, 0.05] as V3,              // fist rest position (punches toward +x)
  pin: [-39.2, 0.95, 0.1] as V3,                // pin rest position (pokes toward -x)
  // ---- macro table: neutral dark-velvet close-up stage for drop inserts ----
  macro: [20, 0.8, 0] as V3,
};
export const BUCKET_WATER_Y = 0.38;
/** camera PROPS for takes.ts: name -> [centre, radius | half-extents] */
export const RC_PROPS: Record<string, [V3, number | V3]> = {
  hall: [[0, 2.2, -3], [6, 2.6, 10]], throne: [[0, 1.4, -12.6], [1.6, 1.4, 0.8]], dais: [[0, 1.2, -12], [3, 1.4, 2]],
  anvil: [[0.05, 0.32, -4.9], [0.36, 0.3, 0.25]], anvilTop: [[0.05, 0.53, -4.9], 0.03], pedestal: [[0, 0.4, -6.2], [0.3, 0.4, 0.3]], pedestalTop: [[0, 0.64, -6.2], 0.03], testArea: [[0, 0.8, -5.8], [1.6, 0.8, 1.2]], windowBay: [[4.6, 1.0, -0.6], [1.0, 1.0, 1.0]], kingTable: [[-1.75, 0.55, -7.35], 0.25], cushion: [[1.15, 1.15, -11.7], 0.18],
  table: [[3.1, 0.7, 4.3], [0.8, 0.5, 2.2]], furnace: [[40, 1.0, -1.4], [1.2, 1.1, 0.9]], bucket: [[40.55, 0.3, 0.35], 0.35], rodTip: [[40.55, 0.62, 0.35], 0.06],
  balloon: [[-40, 0.9, 0], 0.5], balloonFist: [[-40.3, 0.9, 0], [0.8, 0.5, 0.4]], macro: [[20, 0.82, 0], 0.06],
};
