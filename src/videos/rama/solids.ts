// RAMA solids: authored POV cameras never enter geometry (open-front sets,
// camera south of every zone) -- no solids, no gate waivers needed.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
type Wv = {key: string; kind: string; why: string};
export const GATE_WAIVERS: Wv[] = [];
