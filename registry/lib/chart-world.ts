/**
 * Original low-polygon schematic landmass masks (longitude, latitude in degrees)
 * shared by `dot-map` and `dot-globe` so both render crisp, recognizable continents
 * with zero external map data files.
 */
type Ring = readonly (readonly [number, number])[];

const LAND_POLYGONS: readonly Ring[] = [
  // North America
  [
    [-166, 66], [-152, 70], [-130, 69], [-104, 68], [-82, 62], [-66, 59], [-55, 52],
    [-64, 44], [-75, 36], [-81, 25], [-88, 21], [-97, 26], [-97, 18], [-84, 10],
    [-78, 8], [-92, 15], [-106, 20], [-115, 31], [-124, 40], [-125, 49], [-138, 59],
    [-156, 58], [-166, 62],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-22, 70], [-18, 80], [-44, 82], [-66, 76], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-66, 10], [-50, 1], [-35, -6], [-38, -16], [-42, -23], [-54, -34],
    [-65, -43], [-68, -55], [-74, -50], [-72, -32], [-71, -18], [-81, -5], [-80, 2],
  ],
  // Europe (mainland + Scandinavia)
  [
    [-9, 37], [3, 42], [14, 40], [23, 37], [29, 41], [40, 44], [52, 54], [56, 66],
    [32, 70], [18, 69], [10, 62], [5, 59], [8, 54], [2, 51], [-5, 48], [-9, 43],
  ],
  // British Isles
  [
    [-6, 50], [2, 51], [-1, 58], [-6, 58], [-9, 53],
  ],
  // Africa
  [
    [-17, 15], [-13, 28], [-5, 36], [10, 37], [24, 32], [33, 31], [43, 12], [51, 11],
    [41, -2], [40, -14], [33, -26], [20, -35], [14, -24], [12, -6], [8, 4], [-8, 5],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -13], [47, -14],
  ],
  // Asia (mainland + India + SE Asia)
  [
    [28, 41], [36, 36], [42, 13], [59, 22], [67, 25], [73, 19], [77, 8], [82, 16],
    [90, 22], [98, 16], [101, 2], [105, 10], [109, 20], [121, 24], [122, 32], [120, 39],
    [129, 36], [131, 43], [141, 52], [160, 60], [174, 66], [142, 72], [104, 75],
    [72, 72], [54, 68], [46, 52], [40, 44],
  ],
  // Japan
  [
    [130, 31], [136, 34], [141, 38], [145, 44], [140, 43], [135, 36],
  ],
  // Indonesia / Maritime SE Asia
  [
    [96, 5], [106, -6], [120, -8], [126, -6], [116, 4], [104, 1],
  ],
  // Australia
  [
    [114, -22], [123, -16], [136, -12], [142, -11], [150, -21], [153, -28],
    [149, -37], [138, -36], [128, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [173, -42], [178, -37], [174, -35], [170, -42],
  ],
];

function pointInRing(lon: number, lat: number, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]!;
    const [xj, yj] = ring[j]!;
    const intersects = yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-9) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

/** Returns true when a (lon, lat) point in degrees falls on schematic land. */
export function isLand(lon: number, lat: number): boolean {
  if (lat < -56 || lat > 83) return false;
  for (const poly of LAND_POLYGONS) {
    if (pointInRing(lon, lat, poly)) return true;
  }
  return false;
}

export type GeoMarker = {
  id: string;
  label: string;
  lon: number;
  lat: number;
  value?: number;
  color?: string;
};
