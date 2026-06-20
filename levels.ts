import { TOTAL_KINDS } from "./tileArt.ts";

export const TOTAL_LEVELS = 10000;

export interface Pos { x: number; y: number; z: number; }
export interface TileDef { id: number; kind: number; x: number; y: number; z: number; }
export interface LevelData { level: number; tiles: TileDef[]; difficulty: number; pairCount: number; tileCount: number; kindCount: number; }

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const BASE_SHAPES: [number, number][][] = [
  [[0,0],[2,0],[4,0],[6,0],[8,0],[10,0],[12,0]],
  [[1,0],[3,0],[5,0],[7,0],[9,0],[0,1],[2,1],[4,1],[6,1],[8,1],[10,1]],
  [[0,0],[2,0],[4,0],[6,0],[1,1],[3,1],[5,1],[2,2],[4,2],[6,2]],
  [[0,0],[4,0],[8,0],[12,0],[2,1],[6,1],[10,1],[4,2],[8,2],[6,3]],
  [[1,0],[3,0],[5,0],[7,0],[9,0],[11,0],[0,1],[2,1],[4,1],[6,1],[8,1],[10,1],[1,2],[3,2],[5,2],[7,2],[9,2]],
  [[2,0],[4,0],[6,0],[8,0],[1,1],[3,1],[5,1],[7,1],[9,1],[2,2],[4,2],[6,2],[8,2],[5,3]],
  [[0,0],[2,0],[4,0],[6,0],[8,0],[10,0],[12,0],[14,0],[1,1],[3,1],[5,1],[7,1],[9,1],[11,1],[13,1],[2,2],[4,2],[6,2],[8,2],[10,2],[12,2]],
  [[0,0],[6,0],[12,0],[18,0],[3,1],[9,1],[15,1],[6,2],[12,2],[0,2],[18,2],[9,3]],
  [[4,0],[6,0],[8,0],[2,1],[4,1],[6,1],[8,1],[10,1],[0,2],[2,2],[4,2],[6,2],[8,2],[10,2],[12,2],[4,3],[6,3],[8,3]],
  [[0,0],[2,0],[4,0],[6,0],[8,0],[10,0],[12,0],[14,0],[16,0],[1,1],[3,1],[5,1],[7,1],[9,1],[11,1],[13,1],[15,1],[2,2],[4,2],[6,2],[8,2],[10,2],[12,2],[14,2]],
  [[1,0],[5,0],[9,0],[13,0],[3,1],[7,1],[11,1],[1,2],[5,2],[9,2],[13,2],[3,3],[7,3],[11,3],[5,4]],
  [[0,0],[4,0],[8,0],[12,0],[16,0],[2,1],[6,1],[10,1],[14,1],[0,2],[4,2],[8,2],[12,2],[16,2],[2,3],[6,3],[10,3],[14,3],[8,4]],
  [[2,0],[4,0],[6,0],[8,0],[10,0],[0,1],[2,1],[4,1],[6,1],[8,1],[10,1],[12,1],[1,2],[3,2],[5,2],[7,2],[9,2],[11,2],[4,3],[6,3],[8,3]],
  [[0,0],[6,0],[12,0],[3,1],[9,1],[15,1],[0,2],[6,2],[12,2],[18,2],[3,3],[9,3],[15,3],[6,4],[12,4]],
  [[1,0],[3,0],[5,0],[7,0],[9,0],[11,0],[13,0],[15,0],[17,0],[0,1],[2,1],[4,1],[6,1],[8,1],[10,1],[12,1],[14,1],[16,1],[1,2],[3,2],[5,2],[7,2],[9,2],[11,2],[13,2],[15,2]],
  [[4,0],[8,0],[12,0],[2,1],[6,1],[10,1],[14,1],[0,2],[4,2],[8,2],[12,2],[16,2],[2,3],[6,3],[10,3],[14,3],[8,4],[12,4]],
];

function buildPositions(level: number, pairCount: number, layers: number, rand: () => number): Pos[] {
  const positions: Pos[] = [];
  const shapeIdx = level % BASE_SHAPES.length;
  const base = BASE_SHAPES[shapeIdx];
  const ox = Math.floor(rand() * 3);
  const oy = Math.floor(rand() * 2);

  for (let z = 0; z < layers; z++) {
    const scale = z === 0 ? 1 : 1 + Math.floor(z / 2);
    const shift = z % 2 === 1 ? 1 : 0;
    for (const [bx, by] of base) {
      positions.push({ x: bx * scale + shift + ox, y: by + z * 2 + oy, z });
    }
  }

  const used = new Set(positions.map(p => `${p.x},${p.y},${p.z}`));
  let tries = 0;
  while (positions.length < pairCount * 2 && tries < 5000) {
    tries++;
    const x = Math.floor(rand() * 20);
    const y = Math.floor(rand() * 12);
    const z = Math.floor(rand() * layers);
    const key = `${x},${y},${z}`;
    if (!used.has(key)) { used.add(key); positions.push({ x, y, z }); }
  }

  positions.sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  return positions.slice(0, pairCount * 2);
}

export function getDifficulty(level: number): number {
  return Math.min(100, Math.ceil(level / 100));
}

export function generateLevel(levelNum: number): LevelData {
  const rand = rng(levelNum * 7919 + 104729);
  const difficulty = getDifficulty(levelNum);
  const pairCount = Math.min(72, 8 + Math.floor(levelNum / 50) + Math.floor(levelNum / 400));
  const layers = Math.min(6, 1 + Math.floor(levelNum / 400) + (levelNum % 4 === 0 ? 1 : 0));
  const positions = buildPositions(levelNum, pairCount, layers, rand);
  const kindPoolSize = Math.min(TOTAL_KINDS, 10 + Math.floor(difficulty / 2) + Math.floor(levelNum / 500));
  const kinds: number[] = [];
  for (let i = 0; i < pairCount; i++) {
    const k = Math.floor(rand() * kindPoolSize);
    kinds.push(k, k);
  }
  const shuffled = shuffle(kinds, rand);
  const tiles: TileDef[] = positions.map((p, i) => ({
    id: i, kind: shuffled[i], x: p.x, y: p.y, z: p.z,
  }));
  return { level: levelNum, tiles, difficulty, pairCount, tileCount: tiles.length, kindCount: kindPoolSize };
}
