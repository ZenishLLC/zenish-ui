/** A small QR encoder: byte mode, versions 1 to 10, medium error correction. Holds up to 213 bytes. */
const BLOCKS: [ecPerBlock: number, blocks: number, dataPerBlock: number, extraBlocks: number][] = [
  [10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0],
  [16, 4, 27, 0], [18, 4, 31, 0], [22, 2, 38, 2], [22, 3, 36, 2], [26, 4, 43, 1],
];
const ALIGN = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = EXP[i + 255] = x;
  LOG[x] = i;
  x = (x << 1) ^ (x & 128 ? 0x11d : 0);
}
const multiply = (a: number, b: number) => (a && b ? EXP[LOG[a]! + LOG[b]!]! : 0);

function errorWords(data: number[], count: number) {
  let generator = [1];
  for (let i = 0; i < count; i++) {
    const next = Array<number>(generator.length + 1).fill(0);
    generator.forEach((term, j) => {
      next[j]! ^= term;
      next[j + 1]! ^= multiply(term, EXP[i]!);
    });
    generator = next;
  }
  const rest = [...data, ...Array<number>(count).fill(0)];
  for (let i = 0; i < data.length; i++) {
    const lead = rest[i]!;
    if (lead) generator.forEach((term, j) => (rest[i + j]! ^= multiply(term, lead)));
  }
  return rest.slice(data.length);
}

const masks: ((r: number, c: number) => boolean)[] = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

/** Lower is easier to scan. Follows the four penalty rules in the standard. */
function penalty(grid: boolean[][]) {
  const size = grid.length;
  let score = 0;
  let dark = 0;
  const lines = [...grid, ...grid.map((_, c) => grid.map((row) => row[c]!))];
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
      }
    }
    const text = line.map(Number).join("");
    for (let i = 0; i + 11 <= size; i++) if (/^(10111010000|00001011101)$/.test(text.slice(i, i + 11))) score += 40;
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cell = grid[r]![c]!;
      if (cell) dark++;
      if (r && c && cell === grid[r - 1]![c] && cell === grid[r]![c - 1] && cell === grid[r - 1]![c - 1]) score += 3;
    }
  }
  return score + Math.floor(Math.abs((dark / size ** 2) * 20 - 10)) * 10;
}

/** Returns rows of modules, where `true` is dark. Throws when the text is too long. */
export function encodeQr(text: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(text)];
  const version = BLOCKS.findIndex(([, blocks, data, extra], i) => blocks * data + extra * (data + 1) >= bytes.length + (i < 9 ? 2 : 3)) + 1;
  if (!version) throw new Error("This text is too long for a QR code. Use a shorter link.");
  const [ec, blocks, perBlock, extra] = BLOCKS[version - 1]!;
  const capacity = blocks * perBlock + extra * (perBlock + 1);

  let bits = "0100" + bytes.length.toString(2).padStart(version < 10 ? 8 : 16, "0") + bytes.map((byte) => byte.toString(2).padStart(8, "0")).join("");
  bits += "0".repeat(Math.min(4, capacity * 8 - bits.length));
  bits += "0".repeat((8 - (bits.length % 8)) % 8);
  const words = bits.match(/.{8}/g)!.map((byte) => parseInt(byte, 2));
  for (let pad = 0; words.length < capacity; pad++) words.push(pad % 2 ? 17 : 236);

  const groups: number[][] = [];
  for (let i = 0, at = 0; i < blocks + extra; i++) {
    const length = perBlock + (i >= blocks ? 1 : 0);
    groups.push(words.slice(at, at + length));
    at += length;
  }
  const checks = groups.map((group) => errorWords(group, ec));
  const stream: number[] = [];
  for (let i = 0; i <= perBlock; i++) groups.forEach((group) => i < group.length && stream.push(group[i]!));
  for (let i = 0; i < ec; i++) checks.forEach((check) => stream.push(check[i]!));

  const size = version * 4 + 17;
  const base: (boolean | null)[][] = Array.from({ length: size }, () => Array<boolean | null>(size).fill(null));
  const square = (top: number, left: number, span: number, dark: (ring: number) => boolean) => {
    const middle = (span - 1) / 2;
    for (let r = 0; r < span; r++) for (let c = 0; c < span; c++) if (base[top + r]?.[left + c] !== undefined) base[top + r]![left + c] = dark(Math.max(Math.abs(r - middle), Math.abs(c - middle)));
  };
  for (const [r, c] of [[-1, -1], [-1, size - 8], [size - 8, -1]] as const) square(r, c, 9, (ring) => ring < 2 || ring === 3);
  const centers = ALIGN[version - 1]!;
  for (const r of centers) for (const c of centers) if (base[r]![c] === null) square(r - 2, c - 2, 5, (ring) => ring !== 1);
  for (let i = 8; i < size - 8; i++) {
    base[6]![i] ??= i % 2 === 0;
    base[i]![6] ??= i % 2 === 0;
  }
  if (version >= 7) {
    let rest = version;
    for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >> 11) * 0x1f25);
    const info = (version << 12) | rest;
    for (let i = 0; i < 18; i++) {
      const on = ((info >> i) & 1) === 1;
      base[Math.floor(i / 3)]![size - 11 + (i % 3)] = on;
      base[size - 11 + (i % 3)]![Math.floor(i / 3)] = on;
    }
  }
  const format = (grid: (boolean | null)[][], mask: number) => {
    let rest = mask;
    for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
    const info = ((mask << 10) | rest) ^ 0x5412;
    for (let i = 0; i < 15; i++) {
      const on = ((info >> i) & 1) === 1;
      grid[i < 6 ? i : i < 8 ? i + 1 : size - 15 + i]![8] = on;
      grid[8]![i < 8 ? size - 1 - i : i < 9 ? 7 : 14 - i] = on;
    }
    grid[size - 8]![8] = true;
  };
  format(base, 0);

  const flow = stream.map((word) => word.toString(2).padStart(8, "0")).join("");
  const spots: [number, number][] = [];
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right--;
    for (let i = 0; i < size; i++) for (const c of [right, right - 1]) if (base[up ? size - 1 - i : i]![c] === null) spots.push([up ? size - 1 - i : i, c]);
  }
  let best: { grid: boolean[][]; score: number } | undefined;
  masks.forEach((mask, id) => {
    const grid = base.map((row) => [...row]);
    spots.forEach(([r, c], i) => (grid[r]![c] = (flow[i] === "1") !== mask(r, c)));
    format(grid, id);
    const score = penalty(grid as boolean[][]);
    if (!best || score < best.score) best = { grid: grid as boolean[][], score };
  });
  return best!.grid;
}
