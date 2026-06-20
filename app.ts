import { Board } from "./board.ts";
import { createTileElement } from "./tileArt.ts";
import { TOTAL_LEVELS, generateLevel, getDifficulty } from "./levels.ts";
import { loadSave, markCompleted, writeSave, type SaveData } from "./storage.ts";

const app = document.querySelector<HTMLDivElement>("#app")!;
const board = new Board();
let save: SaveData = loadSave();
let pageStart = 1;
const PAGE_SIZE = 100;
let hintFlash: [number, number] | null = null;

function el(tag: string, cls?: string, text?: string) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

function showModal(title: string, msg: string, buttons: { label: string; action: () => void; gold?: boolean }[]) {
  const bg = el("div", "modal-bg");
  const m = el("div", "modal");
  m.appendChild(el("div", "modal-icon", "\u{1F389}")); m.appendChild(el("h2", "", title));
  m.appendChild(el("p", "", msg));
  const row = el("div", "toolbar");
  row.style.justifyContent = "center";
  for (const b of buttons) {
    const btn = el("button", b.gold ? "btn btn-gold" : "btn", b.label) as HTMLButtonElement;
    btn.onclick = () => { bg.remove(); b.action(); };
    row.appendChild(btn);
  }
  m.appendChild(row);
  bg.appendChild(m);
  document.body.appendChild(bg);
}

function renderMenu() {
  app.innerHTML = "";
  const screen = el("div", "screen");
  const header = el("div", "header");
    const logo = el("div", "header-logo", "\u{1F004}");
  header.appendChild(logo);
  header.appendChild(el("h1", "", "Vita Mahjong"));
  header.appendChild(el("p", "", "42 \u0646\u0648\u0639 \u0628\u0644\u0627\u0637 | 10,000 \u0645\u0631\u062D\u0644\u0629 \u2014 \u0635\u0639\u0648\u0628\u0629 \u0645\u062A\u0632\u0627\u064A\u062F\u0629"));
  screen.appendChild(header);

  const stats = el("div", "stats");
  stats.textContent = `مكتمل: ${save.completed.length} | المرحلة الحالية: ${save.currentLevel}`;
    screen.appendChild(stats);
  const legend = el("div", "legend");
  legend.innerHTML = "<span>\u842C \u7AFF \u540C</span><span>\u98A8 \u4E2D\u767C\u767D</span><span>\u6885\u862D\u83CA\u7AF9</span><span>\u6625\u590F\u79CB\u51AC</span>";
  screen.appendChild(legend);

  const jump = el("div", "jump");
  const inp = el("input") as HTMLInputElement;
  inp.type = "number"; inp.min = "1"; inp.max = String(TOTAL_LEVELS);
  inp.placeholder = "رقم المرحلة (1-10000)";
  const go = el("button", "btn btn-gold", "انتقال") as HTMLButtonElement;
  go.onclick = () => {
    const n = Math.max(1, Math.min(TOTAL_LEVELS, parseInt(inp.value, 10) || save.currentLevel));
    startLevel(n);
  };
  jump.appendChild(inp); jump.appendChild(go);
  screen.appendChild(jump);

  const nav = el("div", "toolbar");
  nav.style.justifyContent = "center";
  nav.style.margin = "0.5rem 0";
  const prev = el("button", "btn", "◀ السابق") as HTMLButtonElement;
  prev.disabled = pageStart <= 1;
  prev.onclick = () => { pageStart = Math.max(1, pageStart - PAGE_SIZE); renderMenu(); };
  const lbl = el("span", "", `${pageStart} - ${Math.min(pageStart + PAGE_SIZE - 1, TOTAL_LEVELS)}`);
  const next = el("button", "btn", "التالي ▶") as HTMLButtonElement;
  next.disabled = pageStart + PAGE_SIZE > TOTAL_LEVELS;
  next.onclick = () => { pageStart = Math.min(TOTAL_LEVELS - PAGE_SIZE + 1, pageStart + PAGE_SIZE); renderMenu(); };
  nav.appendChild(prev); nav.appendChild(lbl); nav.appendChild(next);
  screen.appendChild(nav);

  const grid = el("div", "level-grid");
  for (let i = pageStart; i < pageStart + PAGE_SIZE && i <= TOTAL_LEVELS; i++) {
    const btn = el("button", "level-btn", String(i)) as HTMLButtonElement;
    if (save.completed.includes(i)) btn.classList.add("done");
    if (i === save.currentLevel) btn.classList.add("current");
    if (i > save.currentLevel && !save.completed.includes(i)) btn.disabled = true;
    btn.onclick = () => startLevel(i);
    grid.appendChild(btn);
  }
  screen.appendChild(grid);

  const cont = el("button", "btn btn-gold", "متابعة اللعب") as HTMLButtonElement;
  cont.style.display = "block"; cont.style.margin = "1rem auto";
  cont.onclick = () => startLevel(save.currentLevel);
  screen.appendChild(cont);

  app.appendChild(screen);
}

function renderBoard() {
  app.innerHTML = "";
  const screen = el("div", "screen");
  const top = el("div", "game-top");
  const info = el("div", "info");
  const ld = generateLevel(board.level);
  info.textContent = `\u0627\u0644\u0645\u0631\u0627\u062D\u0644\u0629 ${board.level} | \u0635\u0639\u0648\u0628\u0629 ${getDifficulty(board.level)} | \u0642\u0637\u0639 ${ld.tileCount} | \u0623\u0632\u0648\u0627\u062C ${ld.pairCount} | \u0631\u0645\u0648\u0632 ${ld.kindCount}`;
  top.appendChild(info);

  const tools = el("div", "toolbar");
  const mk = (label: string, fn: () => void) => {
    const b = el("button", "btn", label) as HTMLButtonElement;
    b.onclick = fn; return b;
  };
  tools.appendChild(mk("\u{1F4A1} \u062A\u0644\u0645\u064A\u062D", () => {
    const h = board.hint();
    if (h) { hintFlash = h; renderBoard(); setTimeout(() => { hintFlash = null; renderBoard(); }, 1200); }
  }));
  tools.appendChild(mk("\u{21A9} \u062A\u0631\u0627\u062C\u0639", () => { if (board.undo()) renderBoard(); }));
  tools.appendChild(mk("\u{1F500} \u062E\u0644\u0637", () => { board.shuffleKinds(); renderBoard(); }));
  tools.appendChild(mk("\u{1F504} \u0625\u0639\u0627\u062F\u0629", () => startLevel(board.level)));
  tools.appendChild(mk("القائمة", () => renderMenu()));
  top.appendChild(tools);
  screen.appendChild(top);

  const wrap = el("div", "board-wrap");
  const area = el("div", "board");
  const tiles = board.tiles.filter(t => !t.removed);
  if (tiles.length === 0) {
    wrap.appendChild(el("p", "", "جاري التحميل..."));
  } else {
    const minX = Math.min(...tiles.map(t => t.x));
    const minY = Math.min(...tiles.map(t => t.y));
    const maxX = Math.max(...tiles.map(t => t.x));
    const maxY = Math.max(...tiles.map(t => t.y));
    const tw = 54, th = 70, lz = 7;
    area.style.width = `${(maxX - minX + 2) * tw}px`;
    area.style.height = `${(maxY - minY + 2) * th + 20}px`;

    const sorted = [...board.tiles].sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
    for (const t of sorted) {
      const div = createTileElement(t.kind);
      div.style.left = `${(t.x - minX) * tw + t.z * lz}px`;
      div.style.top = `${(t.y - minY) * th - t.z * lz}px`;
      div.style.zIndex = String(10 + t.z);
      if (t.removed) div.classList.add("gone");
      else if (board.isBlocked(t)) div.classList.add("blocked");
      if (board.selected === t.id) div.classList.add("sel");
      if (hintFlash && (t.id === hintFlash[0] || t.id === hintFlash[1])) div.classList.add("hint");
      if (!t.removed) {
        div.onclick = () => {
          const r = board.click(t.id);
          if (r === "match" && board.isWin()) {
            markCompleted(board.level, save);
            showModal("أحسنت!", `أكملت المرحلة ${board.level}!`, [
              { label: "المرحلة التالية", action: () => startLevel(Math.min(TOTAL_LEVELS, board.level + 1)), gold: true },
              { label: "القائمة", action: () => renderMenu() },
            ]);
          } else if (r === "match" && board.isStuck()) {
            showModal("لا حركات", "لا توجد مطابقات. جرّب الخلط أو التراجع.", [
              { label: "خلط", action: () => { board.shuffleKinds(); renderBoard(); }, gold: true },
              { label: "إعادة", action: () => startLevel(board.level) },
            ]);
          }
          renderBoard();
        };
      }
      area.appendChild(div);
    }
  }
  wrap.appendChild(area);
  screen.appendChild(wrap);
  app.appendChild(screen);
}

function startLevel(n: number) {
  board.loadLevel(n);
  save.currentLevel = n;
  writeSave(save);
  renderBoard();
}

export function startApp() {
  renderMenu();
}



