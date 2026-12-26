// BULAN solids: open village street, camera never inside geometry -- no solids,
// no gate waivers needed.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
type Wv = {key: string; kind: string; why: string};
export const GATE_WAIVERS: Wv[] = [];
