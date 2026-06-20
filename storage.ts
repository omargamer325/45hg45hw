const KEY = "vita-mahjong-save";

export interface SaveData {
  completed: number[];
  currentLevel: number;
  hintsUsed: number;
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as SaveData;
  } catch { /* ignore */ }
  return { completed: [], currentLevel: 1, hintsUsed: 0 };
}

export function writeSave(data: SaveData) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export function markCompleted(level: number, save: SaveData) {
  if (!save.completed.includes(level)) save.completed.push(level);
  save.currentLevel = Math.max(save.currentLevel, level + 1);
  writeSave(save);
}
