export type Suit = "wan" | "bamboo" | "circle" | "wind" | "dragon" | "flower" | "season";

export interface TileStyle {
  suit: Suit;
  label: string;
  color: string;
  accent: string;
  frame: string;
  name: string;
}

export const TILE_STYLES: TileStyle[] = [
  ...Array.from({ length: 9 }, (_, i) => ({ suit: "wan" as Suit, label: String(i + 1), color: "#c0392b", accent: "#922b21", frame: "#8b0000", name: `\u842C ${i + 1}` })),
  ...Array.from({ length: 9 }, (_, i) => ({ suit: "bamboo" as Suit, label: String(i + 1), color: "#1e8449", accent: "#145a32", frame: "#0e6655", name: `\u7AFF ${i + 1}` })),
  ...Array.from({ length: 9 }, (_, i) => ({ suit: "circle" as Suit, label: String(i + 1), color: "#2471a3", accent: "#1a5276", frame: "#154360", name: `\u540C ${i + 1}` })),
  { suit: "wind", label: "E", color: "#6c3483", accent: "#512e5f", frame: "#4a235a", name: "\u6771\u98A8" },
  { suit: "wind", label: "S", color: "#7d3c98", accent: "#633974", frame: "#512e5f", name: "\u5357\u98A8" },
  { suit: "wind", label: "W", color: "#884ea0", accent: "#6c3483", frame: "#633974", name: "\u897F\u98A8" },
  { suit: "wind", label: "N", color: "#9b59b6", accent: "#7d3c98", frame: "#6c3483", name: "\u5317\u98A8" },
  { suit: "dragon", label: "Z", color: "#e74c3c", accent: "#c0392b", frame: "#922b21", name: "\u4E2D" },
  { suit: "dragon", label: "F", color: "#27ae60", accent: "#1e8449", frame: "#145a32", name: "\u767C" },
  { suit: "dragon", label: "B", color: "#5dade2", accent: "#3498db", frame: "#2471a3", name: "\u767D" },
  { suit: "flower", label: "1", color: "#e91e63", accent: "#c2185b", frame: "#880e4f", name: "\u6885" },
  { suit: "flower", label: "2", color: "#9c27b0", accent: "#7b1fa2", frame: "#4a148c", name: "\u862D" },
  { suit: "flower", label: "3", color: "#ff9800", accent: "#f57c00", frame: "#e65100", name: "\u83CA" },
  { suit: "flower", label: "4", color: "#4caf50", accent: "#388e3c", frame: "#1b5e20", name: "\u7AF9" },
  { suit: "season", label: "1", color: "#00bcd4", accent: "#0097a7", frame: "#006064", name: "\u6625" },
  { suit: "season", label: "2", color: "#ff5722", accent: "#e64a19", frame: "#bf360c", name: "\u590F" },
  { suit: "season", label: "3", color: "#ffc107", accent: "#ffa000", frame: "#ff6f00", name: "\u79CB" },
  { suit: "season", label: "4", color: "#90caf9", accent: "#42a5f5", frame: "#1565c0", name: "\u51AC" },
];

export const TOTAL_KINDS = TILE_STYLES.length;

const WAN = ["\u4E00","\u4E8C","\u4E09","\u56DB","\u4E94","\u516D","\u4E03","\u516B","\u4E5D"];
const WIND = ["\u6771","\u5357","\u897F","\u5317"];
const DRAGON = ["\u4E2D","\u767C","\u767D"];
const FLOWER = ["\u6885","\u862D","\u83CA","\u7AF9"];
const SEASON = ["\u6625","\u590F","\u79CB","\u51AC"];

const CIRCLE_COLORS = ["#e74c3c","#27ae60","#3498db","#f39c12","#9b59b6","#1abc9c","#e67e22","#2ecc71","#2980b9"];

function decoCorners(frame: string): string {
  return `<path d="M8 8 L14 8 L8 14 Z" fill="${frame}" opacity=".35"/>
    <path d="M52 8 L46 8 L52 14 Z" fill="${frame}" opacity=".35"/>
    <path d="M8 68 L14 68 L8 62 Z" fill="${frame}" opacity=".35"/>
    <path d="M52 68 L46 68 L52 62 Z" fill="${frame}" opacity=".35"/>`;
}

function circlesSvg(n: number): string {
  const positions: Record<number, [number, number][]> = {
    1: [[30, 38]], 2: [[18, 28], [42, 48]], 3: [[18, 22], [30, 38], [42, 54]],
    4: [[18, 28], [42, 28], [18, 48], [42, 48]], 5: [[18, 22], [42, 22], [30, 38], [18, 54], [42, 54]],
    6: [[18, 24], [42, 24], [18, 38], [42, 38], [18, 52], [42, 52]],
    7: [[18, 20], [42, 20], [30, 32], [18, 44], [42, 44], [18, 56], [42, 56]],
    8: [[14, 24], [34, 24], [14, 38], [34, 38], [14, 52], [34, 52], [24, 44], [44, 44]],
    9: [[14, 20], [30, 20], [46, 20], [14, 36], [30, 36], [46, 36], [14, 52], [30, 52], [46, 52]],
  };
  return (positions[n] ?? positions[1]).map(([x, y], i) => {
    const c = CIRCLE_COLORS[(n + i) % CIRCLE_COLORS.length];
    return `<circle cx="${x}" cy="${y}" r="7" fill="${c}" stroke="#1a1a1a" stroke-width=".8"/>`;
  }).join("");
}

function bambooSvg(n: number, color: string): string {
  if (n === 1) {
    return `<rect x="26" y="20" width="8" height="38" rx="3" fill="${color}" stroke="#0b5345" stroke-width=".8"/>
      <ellipse cx="30" cy="17" rx="11" ry="7" fill="#58d68d" stroke="#1e8449"/>
      <circle cx="30" cy="17" r="3" fill="#f9e79f"/>`;
  }
  let s = "", c = 0;
  const cols = n <= 4 ? 2 : 3;
  for (let r = 0; r < Math.ceil(n / cols); r++) {
    for (let col = 0; col < cols && c < n; col++, c++) {
      const x = 14 + col * 16 + (r % 2) * 4;
      const y = 18 + r * 16;
      s += `<rect x="${x}" y="${y + 4}" width="7" height="12" rx="2" fill="${color}" stroke="#0b5345"/>
        <ellipse cx="${x + 3.5}" cy="${y + 2}" rx="6" ry="3.5" fill="#82e0aa"/>`;
    }
  }
  return s;
}

function flowerSvg(idx: number, color: string): string {
  const petals = [0, 72, 144, 216, 288].map(a =>
    `<ellipse cx="30" cy="22" rx="8" ry="14" fill="${color}" opacity=".85" transform="rotate(${a} 30 38)"/>`
  ).join("");
  return `${petals}<circle cx="30" cy="38" r="9" fill="#f9e79f" stroke="${color}"/>
    <text x="30" y="58" text-anchor="middle" font-size="16" font-weight="bold" fill="${color}">${FLOWER[idx]}</text>`;
}

function seasonSvg(idx: number, color: string): string {
  const icons = [
    `<circle cx="22" cy="28" r="8" fill="#fff176"/><path d="M18 38 Q30 48 42 38" stroke="${color}" stroke-width="2" fill="#81c784"/>`,
    `<circle cx="38" cy="24" r="10" fill="#ffeb3b"/><path d="M14 42 Q30 30 46 42" stroke="${color}" stroke-width="2" fill="#ff7043"/>`,
    `<ellipse cx="30" cy="30" rx="12" ry="8" fill="#ff9800"/><path d="M12 50 L48 50" stroke="#795548" stroke-width="2"/>`,
    `<circle cx="30" cy="28" r="6" fill="#fff"/><path d="M10 44 L50 44" stroke="#90caf9" stroke-width="3"/>`,
  ];
  return `${icons[idx] ?? icons[0]}
    <text x="30" y="62" text-anchor="middle" font-size="18" font-weight="bold" fill="${color}">${SEASON[idx]}</text>`;
}

function windSvg(idx: number, st: TileStyle): string {
  return `<rect x="10" y="14" width="40" height="40" rx="6" fill="${st.accent}" opacity=".2"/>
    <text x="30" y="44" text-anchor="middle" font-size="30" font-weight="bold" fill="${st.color}">${WIND[idx]}</text>
    <text x="30" y="58" text-anchor="middle" font-size="10" fill="${st.color}">\u98A8</text>`;
}

function dragonSvg(idx: number, st: TileStyle): string {
  const bg = idx === 2 ? "#ecf0f1" : st.accent;
  const fg = idx === 2 ? "#7f8c8d" : st.color;
  return `<rect x="12" y="16" width="36" height="36" rx="4" fill="${bg}" stroke="${st.frame}" stroke-width="1.5"/>
    <text x="30" y="44" text-anchor="middle" font-size="28" font-weight="bold" fill="${fg}">${DRAGON[idx]}</text>`;
}

export function tileSvg(kind: number): string {
  const st = TILE_STYLES[kind] ?? TILE_STYLES[0];
  const n = parseInt(st.label, 10) || 1;
  let inner = "";

  if (st.suit === "wan") {
    inner = `<rect x="14" y="12" width="32" height="28" rx="4" fill="${st.accent}" opacity=".15"/>
      <text x="30" y="34" text-anchor="middle" font-size="24" font-weight="bold" fill="${st.color}">${WAN[n - 1]}</text>
      <text x="30" y="54" text-anchor="middle" font-size="15" font-weight="bold" fill="${st.color}">\u842C</text>`;
  } else if (st.suit === "bamboo") inner = bambooSvg(n, st.color);
  else if (st.suit === "circle") inner = circlesSvg(n);
  else if (st.suit === "wind") inner = windSvg(["E","S","W","N"].indexOf(st.label), st);
  else if (st.suit === "dragon") inner = dragonSvg(["Z","F","B"].indexOf(st.label), st);
  else if (st.suit === "flower") inner = flowerSvg(n - 1, st.color);
  else if (st.suit === "season") inner = seasonSvg(n - 1, st.color);

  const uid = `t${kind}`;
  return `<svg viewBox="0 0 60 76" xmlns="http://www.w3.org/2000/svg" class="tile-svg">
    <defs>
      <linearGradient id="bg${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#fffef8"/><stop offset="50%" stop-color="#f5ecd7"/><stop offset="100%" stop-color="#e8dcc4"/>
      </linearGradient>
      <linearGradient id="sd${uid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${st.frame}" stop-opacity=".3"/><stop offset="100%" stop-color="${st.frame}" stop-opacity=".6"/>
      </linearGradient>
    </defs>
    <rect x="1" y="1" width="58" height="74" rx="7" fill="url(#bg${uid})" stroke="${st.frame}" stroke-width="2.5"/>
    <rect x="5" y="5" width="50" height="66" rx="5" fill="none" stroke="${st.frame}" stroke-width="1" opacity=".4"/>
    ${decoCorners(st.frame)}
    ${inner}
    <rect x="3" y="3" width="54" height="4" rx="2" fill="url(#sd${uid})" opacity=".5"/>
  </svg>`;
}

export function createTileElement(kind: number): HTMLDivElement {
  const st = TILE_STYLES[kind] ?? TILE_STYLES[0];
  const div = document.createElement("div");
  div.className = `tile tile-${st.suit}`;
  div.title = st.name;
  div.innerHTML = `<div class="tile-face">${tileSvg(kind)}</div><div class="tile-side" style="background:linear-gradient(90deg,${st.frame},${st.accent})"></div>`;
  return div;
}
