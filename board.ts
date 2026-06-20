import type { TileDef, LevelData } from "./levels.ts";
import { generateLevel } from "./levels.ts";

export interface GameTile extends TileDef { removed: boolean; }

export class Board {
  tiles: GameTile[] = [];
  level = 1;
  selected: number | null = null;
  history: { tiles: GameTile[]; selected: number | null }[] = [];

  loadLevel(levelNum: number, data?: LevelData) {
    this.level = levelNum;
    const ld = data ?? generateLevel(levelNum);
    this.tiles = ld.tiles.map(t => ({ ...t, removed: false }));
    this.selected = null;
    this.history = [];
  }

  snapshot() {
    this.history.push({
      tiles: this.tiles.map(t => ({ ...t })),
      selected: this.selected,
    });
    if (this.history.length > 50) this.history.shift();
  }

  undo(): boolean {
    const prev = this.history.pop();
    if (!prev) return false;
    this.tiles = prev.tiles;
    this.selected = prev.selected;
    return true;
  }

  getActive(): GameTile[] {
    return this.tiles.filter(t => !t.removed);
  }

  isBlocked(t: GameTile): boolean {
    if (t.removed) return true;
    const above = this.tiles.some(o => !o.removed && o.z === t.z + 1 && o.x === t.x && o.y === t.y);
    if (above) return true;
    const left = this.tiles.some(o => !o.removed && o.z === t.z && o.x === t.x - 1 && o.y === t.y);
    const right = this.tiles.some(o => !o.removed && o.z === t.z && o.x === t.x + 1 && o.y === t.y);
    return left && right;
  }

  isFree(t: GameTile): boolean {
    return !t.removed && !this.isBlocked(t);
  }

  click(id: number): "select" | "match" | "wrong" | "blocked" | "none" {
    const tile = this.tiles.find(t => t.id === id);
    if (!tile || tile.removed) return "none";
    if (this.isBlocked(tile)) return "blocked";
    if (this.selected === null) { this.selected = id; return "select"; }
    if (this.selected === id) { this.selected = null; return "select"; }
    const a = this.tiles.find(t => t.id === this.selected)!;
    if (!this.isFree(a)) { this.selected = id; return "select"; }
    if (a.kind === tile.kind) {
      this.snapshot();
      a.removed = true;
      tile.removed = true;
      this.selected = null;
      return "match";
    }
    this.selected = id;
    return "wrong";
  }

  isWin(): boolean {
    return this.getActive().length === 0;
  }

  isStuck(): boolean {
    const free = this.getActive().filter(t => this.isFree(t));
    const kinds = new Map<number, number>();
    for (const t of free) kinds.set(t.kind, (kinds.get(t.kind) ?? 0) + 1);
    for (const c of kinds.values()) if (c >= 2) return false;
    return free.length > 0;
  }

  hint(): [number, number] | null {
    const free = this.getActive().filter(t => this.isFree(t));
    const byKind = new Map<number, number[]>();
    for (const t of free) {
      if (!byKind.has(t.kind)) byKind.set(t.kind, []);
      byKind.get(t.kind)!.push(t.id);
    }
    for (const ids of byKind.values()) {
      if (ids.length >= 2) return [ids[0], ids[1]];
    }
    return null;
  }

  shuffleKinds() {
    const active = this.getActive();
    const kinds = active.map(t => t.kind);
    for (let i = kinds.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
    }
    active.forEach((t, i) => { t.kind = kinds[i]; });
    this.selected = null;
  }
}
