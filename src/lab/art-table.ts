// Art table taste test (lab only, never shipped).
// Stacks of work rest around the table. Selecting one spreads it out (four variants to compare), selecting a piece in
// the spread lifts it up for a closer look with its caption, and Esc or the table puts things back.
// Layout is computed here; motion is CSS transitions on `transform` and `opacity` only.
import { artSvg, hash, rng, type Palette, type Stage } from './placeholder-art';

/* ───────────────────────── placeholder content ───────────────────────── */

type Kind = 'Commission' | 'Collaboration' | 'For fun';
interface Piece { stage: Stage; caption: string }
interface Work { id: string; title: string; kind: Kind; year: string; aspect: number; palette: Palette; writeup: string; pieces: Piece[] }

const CAPTIONS: Record<Stage, string> = {
  final: 'Final', thumbs: 'Thumbnails', sketch: 'Sketch', lines: 'Linework', flats: 'Flats', study: 'Colour study',
};
const pieces = (...stages: Stage[]): Piece[] => stages.map((stage) => ({ stage, caption: CAPTIONS[stage] }));
const WRITEUPS: Record<Kind, string> = {
  Commission: 'Placeholder write-up. Who it was for, what they asked for, and what changed between the first sketch and the final.',
  Collaboration: 'Placeholder write-up. Who I made it with, who did which part, and how it went back and forth between us.',
  'For fun': 'Placeholder write-up. Why I made it, and what I was trying out.',
};

const works: Work[] = [
  { id: 'gig-poster', title: 'Gig poster', kind: 'Commission', year: '2024', aspect: 2 / 3,
    palette: { bg: '#f3e9d2', a: '#1f3a5f', b: '#e9b44c', c: '#e4572e', dark: '#22223b' }, writeup: WRITEUPS.Commission,
    pieces: pieces('final', 'thumbs', 'sketch', 'lines', 'flats') },
  { id: 'zine-cover', title: 'Zine cover', kind: 'Collaboration', year: '2023', aspect: 0.72,
    palette: { bg: '#f4f1de', a: '#3d5a40', b: '#e07a5f', c: '#81b29a', dark: '#2b2d42' }, writeup: WRITEUPS.Collaboration,
    pieces: pieces('final', 'sketch', 'flats') },
  { id: 'mural-study', title: 'Mural study', kind: 'Collaboration', year: '2024', aspect: 2,
    palette: { bg: '#fdf0d5', a: '#2a9d8f', b: '#e9c46a', c: '#f4a261', dark: '#264653' }, writeup: WRITEUPS.Collaboration,
    pieces: pieces('final', 'thumbs', 'lines', 'flats') },
  { id: 'pet-portrait', title: 'Pet portrait', kind: 'Commission', year: '2025', aspect: 0.8,
    palette: { bg: '#eae2d6', a: '#8c6a5d', b: '#d9a441', c: '#5f7161', dark: '#3a2e2a' }, writeup: WRITEUPS.Commission,
    pieces: pieces('final', 'sketch') },
  { id: 'sketchbook', title: 'Sketchbook page', kind: 'For fun', year: '2025', aspect: 1.35,
    palette: { bg: '#edf2f4', a: '#8d99ae', b: '#ef233c', c: '#d6ccc2', dark: '#2b2d42' }, writeup: WRITEUPS['For fun'],
    pieces: pieces('final') },
  { id: 'album-art', title: 'Album art', kind: 'Commission', year: '2023', aspect: 1,
    palette: { bg: '#f1e4f3', a: '#5e548e', b: '#f4a259', c: '#9f86c0', dark: '#231942' }, writeup: WRITEUPS.Commission,
    pieces: pieces('final', 'thumbs', 'sketch', 'study', 'lines', 'flats') },
  { id: 'weekend-study', title: 'Weekend study', kind: 'For fun', year: '2025', aspect: 0.75,
    palette: { bg: '#e9f5db', a: '#718355', b: '#f6bd60', c: '#b5c99a', dark: '#283618' }, writeup: WRITEUPS['For fun'],
    pieces: pieces('final', 'lines') },
];

/* ───────────────────────── notes for each variant ───────────────────────── */

type Variant = 'hang' | 'scatter' | 'drawer' | 'fan';
const NOTES: Record<Variant, string> = {
  hang: 'Hang: the stack deals itself into a small exhibit. The final is large, the process sits in a row beneath it, and the write-up is a placard level with the final’s lower edge, like the Design page. The other stacks step back out of sight.',
  scatter: 'Scatter: the pile is tipped out onto the table. The final lands in the middle and the process and write-up land loosely around it at small angles. The other stacks are pushed to the edges of the table, where they peek in.',
  drawer: 'Drawer: the table parts between the two rows and the stack slides open in one line from under its top sheet, process in order with the write-up at the end. Same glide as the homepage drawer.',
  fan: 'Fan: the stack is fanned out like a hand of cards. The process runs left to right and ends on the final, which sits on top. Hovering a card lifts it out of the hand. The write-up waits on the left and the other stacks sink away.',
};

/* ───────────────────────── DOM ───────────────────────── */

const root = document.querySelector<HTMLElement>('[data-art-lab]')!;
const table = root.querySelector<HTMLElement>('[data-table]')!;
const veil = root.querySelector<HTMLElement>('[data-veil]')!;
const backButton = root.querySelector<HTMLButtonElement>('[data-back]')!;
const caption = root.querySelector<HTMLElement>('[data-caption]')!;
const captionTitle = caption.querySelector<HTMLElement>('[data-caption-title]')!;
const captionLine = caption.querySelector<HTMLElement>('[data-caption-line]')!;
const putDownButton = caption.querySelector<HTMLButtonElement>('[data-put-down]')!;
const status = root.querySelector<HTMLElement>('[data-status]')!;
const notes = root.querySelector<HTMLElement>('[data-notes]')!;

const W0 = 800; // every card is drawn 800px wide and scaled into place, so the art stays sharp at any size

interface Built {
  work: Work;
  cards: HTMLButtonElement[];
  sizes: { w: number; h: number }[];
  placard: HTMLElement;
  label: HTMLElement;
}

const built: Built[] = works.map((work) => {
  const seed = hash(work.id);
  const h = Math.round(W0 / work.aspect);
  const cards = work.pieces.map((piece, i) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.dataset.work = work.id;
    card.dataset.index = String(i);
    card.style.width = `${W0}px`;
    card.style.height = `${h}px`;
    card.innerHTML = artSvg(piece.stage, seed, work.aspect, work.palette);
    table.append(card);
    return card;
  });

  const placard = document.createElement('section');
  placard.className = 'placard-card';
  placard.setAttribute('aria-label', `${work.title}: write-up`);
  placard.innerHTML = `
    <h2 class="caps-title placard-card-title">${work.title}</h2>
    <p class="fine-print">${work.kind} · ${work.year} · ${work.pieces.length} ${work.pieces.length === 1 ? 'piece' : 'pieces'}</p>
    <p class="plain-line">${work.writeup}</p>
    <p class="fine-print placard-card-hint">Pieces may be handled. Please return them to the table.</p>`;
  table.append(placard);

  const label = document.createElement('div');
  label.className = 'stack-label';
  label.setAttribute('aria-hidden', 'true');
  label.innerHTML = `<span class="caps-title">${work.title}</span><span class="fine-print">${work.kind} · ${work.pieces.length}</span>`;
  table.append(label);

  return { work, cards, sizes: work.pieces.map(() => ({ w: W0, h })), placard, label };
});
const byId = new Map(built.map((b) => [b.work.id, b]));

/* ───────────────────────── state ───────────────────────── */

const state = {
  variant: 'drawer' as Variant, // the user's pick (2026-12-17); the others stay here for comparison
  resting: 'squared' as 'squared' | 'loose',
  slow: false,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
  open: null as Built | null,
  lifted: null as number | null,
  peek: null as Built | null,
};

/* ───────────────────────── geometry ───────────────────────── */

interface Target { cx: number; cy: number; r?: number; s: number; o?: number; z?: number; delay?: number }
interface Point { x: number; y: number }
interface Rest { S: number; height: number; home: Point[] }
interface Spread {
  cards: Target[];
  placard: Target;
  placardWidth: number;
  /** How the other stacks get out of the way. */
  others: (home: Point) => { dx: number; dy: number; o: number; k: number };
  height?: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const fit = (sz: { w: number; h: number }, maxW: number, maxH: number) => Math.min(maxW / sz.w, maxH / sz.h);
const TOP = 76; // room for the "back to the table" button
const pad = (W: number) => clamp(W * 0.04, 16, 56);
const isWide = (W: number) => W >= 720;
const stagger = (order: number, step: number) => Math.min(order, 6) * step;

const HOME_WIDE: [number, number][] = [[0.13, 0.31], [0.38, 0.25], [0.63, 0.32], [0.87, 0.26], [0.25, 0.72], [0.52, 0.7], [0.79, 0.73]];

function restLayout(W: number, viewH: number): Rest {
  if (isWide(W)) {
    return { S: clamp(Math.min(W * 0.12, viewH * 0.21), 90, 190), height: viewH, home: HOME_WIDE.map(([fx, fy]) => ({ x: fx * W, y: fy * viewH })) };
  }
  const S = clamp(W * 0.3, 90, 150);
  const pitch = S * 1.2 + 90;
  const rows = Math.ceil(built.length / 2);
  return {
    S,
    height: Math.max(viewH, 40 + rows * pitch + 20),
    home: built.map((_, i) => ({ x: (i % 2 ? 0.73 : 0.27) * W, y: 40 + pitch * (Math.floor(i / 2) + 0.5) })),
  };
}

function restTargets(b: Built, home: Point, S: number, peek: boolean): Target[] {
  const r = rng(hash(b.work.id) + 3);
  const n = b.cards.length;
  const depth = Math.min(n - 1, 4);
  const k = peek ? 2.4 : 1;
  return b.sizes.map((sz, i) => {
    const s = fit(sz, S * 1.2, S * 1.2);
    const d = Math.min(i, 4);
    const jr = r() * 2 - 1, jx = r() * 2 - 1, jy = r() * 2 - 1;
    const o = i <= 4 ? 1 : 0;
    if (state.resting === 'loose') {
      return { cx: home.x + jx * (i ? 6 : 2) * k, cy: home.y + jy * (i ? 6 : 2) * k, r: jr * (i ? 7 : 2) * (peek ? 1.5 : 1), s, z: 100 - i, o };
    }
    const off = (d - depth / 2) * 7 * k;
    return { cx: home.x + off, cy: home.y + off, r: 0, s, z: 100 - i, o };
  });
}

/* ── 1. Hang ── */
function hang(b: Built, W: number, viewH: number): Spread {
  const P = pad(W);
  const n = b.cards.length, m = n - 1;
  const order = (i: number) => stagger(i, 70);
  if (!isWide(W)) return columnLayout(b, W, viewH, 'grid', order);

  const pw = clamp(W * 0.22, 240, 320);
  const gap = clamp(W * 0.035, 24, 56);
  const artW = W - 2 * P - pw - gap;
  const availH = viewH - TOP - P;
  const sumA = b.sizes.slice(1).reduce((t, sz) => t + sz.w / sz.h, 0);
  const g = 16, rowGap = 24;
  const rowH = m ? Math.min(availH * 0.24, (artW - g * (m - 1)) / sumA) : 0;
  const s0 = fit(b.sizes[0], artW, availH - (m ? rowH + rowGap : 0));
  const fw = b.sizes[0].w * s0, fh = b.sizes[0].h * s0;
  const rowW = m ? sumA * rowH + g * (m - 1) : 0;
  const blockW = Math.max(fw, rowW) + gap + pw;
  const blockH = fh + (m ? rowGap + rowH : 0);
  const x0 = (W - blockW) / 2;
  const y0 = TOP + (availH - blockH) / 2;

  const cards: Target[] = [{ cx: x0 + fw / 2, cy: y0 + fh / 2, s: s0, z: 210, delay: order(0) }];
  let x = x0;
  for (let i = 1; i < n; i++) {
    const s = rowH / b.sizes[i].h;
    const w = b.sizes[i].w * s;
    cards.push({ cx: x + w / 2, cy: y0 + fh + rowGap + rowH / 2, s, z: 210 + i, delay: order(i) });
    x += w + g;
  }
  const ph = measurePlacard(b, pw);
  const placardTop = ph > fh ? y0 : y0 + fh - ph;
  return {
    cards,
    placardWidth: pw,
    placard: { cx: x0 + Math.max(fw, rowW) + gap + pw / 2, cy: placardTop + ph / 2, s: 1, z: 220, delay: order(n) },
    others: () => ({ dx: 0, dy: 0, o: 0, k: 0.94 }),
  };
}

/* ── 2. Scatter ── */
function scatter(b: Built, W: number, viewH: number, rest: Rest): Spread {
  const wide = isWide(W);
  const P = pad(W);
  const r = rng(hash(b.work.id) + 11);
  const jitter = () => r() * 2 - 1;
  const n = b.cards.length;
  // Phones: the write-up sits across the top and the pieces are tipped out below it
  const pw = wide ? clamp(W * 0.2, 220, 280) : W - 2 * P;
  const ph = measurePlacard(b, pw);
  const fieldTop = wide ? TOP : TOP + ph + 24;
  const fieldBottom = wide ? viewH - P : fieldTop + Math.max(420, viewH * 0.7);
  const availH = fieldBottom - fieldTop;
  const cx = W / 2;
  const cy = fieldTop + availH / 2;

  const s0 = fit(b.sizes[0], W * (wide ? 0.34 : 0.6), availH * (wide ? 0.52 : 0.42));
  const cards: Target[] = [{ cx, cy, r: jitter() * 2, s: s0, z: 260, delay: 0 }];

  // Satellites around an ellipse: the process pieces, then (wide screens) the write-up
  const k = wide ? n : n - 1;
  const rx = W * (wide ? 0.33 : 0.3);
  const ry = availH * (wide ? 0.33 : 0.36);
  const slots = Array.from({ length: k }, (_, j) => {
    const deg = k === 1 ? 0 : (360 * (j + 0.5)) / k - 90 + jitter() * 12;
    const a = (deg * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
  const keepIn = (p: Point, w: number, h: number): Point => ({
    x: clamp(p.x, P + w / 2, W - P - w / 2),
    y: clamp(p.y, fieldTop + h / 2, fieldBottom - h / 2),
  });
  for (let i = 1; i < n; i++) {
    const s = fit(b.sizes[i], W * (wide ? 0.21 : 0.4), availH * (wide ? 0.34 : 0.26));
    const p = keepIn(slots[i - 1], b.sizes[i].w * s, b.sizes[i].h * s);
    cards.push({ cx: p.x, cy: p.y, r: jitter() * 7, s, z: 240 + i, delay: stagger(i, 45) });
  }
  const pp = wide ? keepIn(slots[k - 1], pw, ph) : { x: W / 2, y: TOP + ph / 2 };
  const homeOpen = rest.home[built.indexOf(b)];
  return {
    cards,
    placardWidth: pw,
    placard: { cx: pp.x, cy: pp.y, r: jitter() * (wide ? 3 : 1.2), s: 1, z: 250, delay: stagger(n, 45) },
    height: wide ? undefined : fieldBottom + P,
    others: !wide ? () => ({ dx: 0, dy: 0, o: 0, k: 0.94 }) : (home) => {
      // Push each stack away from the one that was opened, until it hangs half off the table's edge
      let vx = home.x - homeOpen.x, vy = home.y - homeOpen.y;
      const len = Math.hypot(vx, vy) || 1;
      vx /= len; vy /= len;
      if (!vx && !vy) vy = 1;
      const tx = vx > 0 ? (W - home.x) / vx : vx < 0 ? -home.x / vx : Infinity;
      const ty = vy > 0 ? (viewH - home.y) / vy : vy < 0 ? -home.y / vy : Infinity;
      const t = Math.min(tx, ty) + rest.S * 0.1;
      return { dx: vx * t, dy: vy * t, o: 1, k: 1 };
    },
  };
}

/* ── 3. Drawer ── */
function drawer(b: Built, W: number, viewH: number, rest: Rest): Spread {
  const P = pad(W);
  const n = b.cards.length;
  const order = (i: number) => stagger(i, 55);
  if (!isWide(W)) return columnLayout(b, W, viewH, 'column', order);

  const pw = clamp(W * 0.2, 220, 280);
  const g = 16;
  const availH = viewH - TOP - P;
  const sumA = b.sizes.reduce((t, sz) => t + sz.w / sz.h, 0);
  const Hs = Math.min(availH * 0.5, (W - 2 * P - pw - g * n) / sumA);
  const rowW = sumA * Hs + g * n + pw;
  const yC = TOP + availH / 2;
  const home = rest.home[built.indexOf(b)];
  // The line starts under the stack where it can, and shifts left if it would run off the table
  const firstW = (b.sizes[0].w / b.sizes[0].h) * Hs;
  let x = clamp(home.x - firstW / 2, P, W - P - rowW);

  const cards: Target[] = b.sizes.map((sz, i) => {
    const s = Hs / sz.h;
    const w = sz.w * s;
    const t = { cx: x + w / 2, cy: yC, s, z: 210 + (n - i), delay: order(i) };
    x += w + g;
    return t;
  });
  const ph = measurePlacard(b, pw);
  const bandTop = yC - Hs / 2 - 28, bandBottom = yC + Hs / 2 + 28;
  const half = rest.S * 0.6 + 34; // half a stack plus its label
  return {
    cards,
    placardWidth: pw,
    placard: { cx: x + pw / 2, cy: Math.max(yC + Hs / 2 - ph / 2, yC - Hs / 2 + ph / 2), s: 1, z: 200, delay: order(n) },
    others: (h) => h.y < yC
      ? { dx: 0, dy: Math.min(0, bandTop - (h.y + half)), o: 1, k: 1 }
      : { dx: 0, dy: Math.max(0, bandBottom - (h.y - half) + 34), o: 1, k: 1 },
  };
}

/* ── 4. Fan ── */
function fan(b: Built, W: number, viewH: number): Spread {
  const wide = isWide(W);
  const P = pad(W);
  const n = b.cards.length;
  const availH = viewH - TOP - P;
  const pw = wide ? clamp(W * 0.22, 240, 300) : W - 2 * P;
  const ph = measurePlacard(b, pw);
  const gap = clamp(W * 0.04, 24, 64);

  // Chronological, left to right: process pieces first, the final last (on top)
  const fanOrder = [...b.sizes.keys()].slice(1).concat(0);
  const a = b.sizes[0].w / b.sizes[0].h;
  const regionX0 = wide ? P + pw + gap : P;
  const regionW = W - P - regionX0;
  const top = wide ? TOP : TOP + ph + 32;
  const span = n > 1 ? Math.min(54, 12 * (n - 1)) : 0;
  // Size the hand so its full width (arc plus one card) fits the space beside the write-up
  const half = ((span / 2) * Math.PI) / 180;
  const spread = 4.4 * Math.sin(half) + a * Math.cos(half) + Math.sin(half) + 0.1;
  const Hf = Math.min((wide ? availH : viewH - TOP - P) * 0.55, regionW / spread);
  const R = Hf * 2.2;
  const fanCx = regionX0 + regionW / 2;
  const baseCy = wide ? TOP + availH / 2 : top + Hf / 2 + 24;

  const cards: Target[] = new Array(n);
  fanOrder.forEach((i, j) => {
    const deg = n > 1 ? -span / 2 + (span * j) / (n - 1) : 0;
    const rad = (deg * Math.PI) / 180;
    cards[i] = {
      cx: fanCx + R * Math.sin(rad),
      cy: baseCy + R * (1 - Math.cos(rad)),
      r: deg,
      s: Hf / b.sizes[i].h,
      z: 210 + j,
      delay: stagger(j, 60),
    };
  });
  const lowest = baseCy + R * (1 - Math.cos(((span / 2) * Math.PI) / 180)) + Hf / 2;
  return {
    cards,
    placardWidth: pw,
    placard: wide
      ? { cx: P + pw / 2, cy: TOP + availH / 2, s: 1, z: 200, delay: stagger(n, 60) }
      : { cx: W / 2, cy: TOP + ph / 2, s: 1, z: 200, delay: 0 },
    others: () => ({ dx: 0, dy: 48, o: 0, k: 0.9 }),
    height: wide ? undefined : lowest + P + 40,
  };
}

/** Phones: Hang becomes a column (final, then a two-up grid of process); Drawer opens downward, one under another. */
function columnLayout(b: Built, W: number, viewH: number, kind: 'grid' | 'column', order: (i: number) => number): Spread {
  const P = pad(W);
  const cw = W - 2 * P;
  const n = b.cards.length;
  const g = 12;
  let y = TOP;
  const cards: Target[] = [];
  const s0 = fit(b.sizes[0], cw, viewH * 0.55);
  cards.push({ cx: W / 2, cy: y + (b.sizes[0].h * s0) / 2, s: s0, z: 210, delay: order(0) });
  y += b.sizes[0].h * s0 + g * 2;
  const ph = measurePlacard(b, cw);
  const placard: Target = { cx: W / 2, cy: y + ph / 2, s: 1, z: 220, delay: order(1) };
  y += ph + g * 2;
  if (kind === 'grid') {
    const colW = (cw - g) / 2;
    for (let i = 1; i < n; i++) {
      const s = fit(b.sizes[i], colW, colW * 1.4);
      const col = (i - 1) % 2;
      const h = b.sizes[i].h * s;
      cards.push({ cx: P + col * (colW + g) + colW / 2, cy: y + h / 2, s, z: 210 + i, delay: order(i + 1) });
      if (col === 1 || i === n - 1) y += h + g;
    }
  } else {
    for (let i = 1; i < n; i++) {
      const s = fit(b.sizes[i], cw, viewH * 0.5);
      const h = b.sizes[i].h * s;
      cards.push({ cx: W / 2, cy: y + h / 2, s, z: 210 + i, delay: order(i + 1) });
      y += h + g;
    }
  }
  return { cards, placard, placardWidth: cw, others: () => ({ dx: 0, dy: 0, o: 0, k: 0.94 }), height: y + P };
}

const LAYOUTS: Record<Variant, (b: Built, W: number, viewH: number, rest: Rest) => Spread> = { hang, scatter, drawer, fan };

function measurePlacard(b: Built, width: number): number {
  b.placard.style.width = `${width}px`;
  return b.placard.offsetHeight;
}

/** Where a lifted piece goes: as large as fits in the part of the table that's on screen, above the caption. */
function liftTarget(b: Built, i: number, W: number): Target {
  const tr = table.getBoundingClientRect();
  const bar = document.querySelector('.section-bar')?.getBoundingClientRect().bottom ?? 0;
  const vTop = Math.max(tr.top, bar) - tr.top;
  const vBottom = Math.min(tr.bottom, window.innerHeight) - tr.top;
  const top = vTop + 24;
  const bottom = vBottom - 128;
  const s = fit(b.sizes[i], Math.min(W - 2 * pad(W), 1100), Math.max(160, bottom - top));
  return { cx: W / 2, cy: top + (bottom - top) / 2, r: 0, s, z: 500 };
}

/* ───────────────────────── render ───────────────────────── */

type Mode = 'open' | 'close' | 'lift' | 'peek' | 'switch' | 'instant';
const DURATION: Record<Mode, number> = { open: 600, close: 420, lift: 500, peek: 220, switch: 600, instant: 0 };

function place(el: HTMLElement, w: number, h: number, t: Target, dur: number, delay: number) {
  el.style.setProperty('--s', String(t.s));
  el.style.transition = dur
    ? `transform ${dur}ms var(--ease-drawer) ${delay}ms, opacity ${Math.round(dur * 0.6)}ms linear ${delay}ms, translate 200ms var(--ease-drawer), box-shadow 200ms var(--ease-drawer)`
    : 'none';
  el.style.transform = `translate(${(t.cx - w / 2).toFixed(1)}px, ${(t.cy - h / 2).toFixed(1)}px) rotate(${(t.r ?? 0).toFixed(2)}deg) scale(${t.s.toFixed(4)})`;
  el.style.opacity = String(t.o ?? 1);
  el.style.zIndex = String(t.z ?? 1);
}

function viewHeight(): number {
  const docTop = table.getBoundingClientRect().top + window.scrollY;
  return Math.max(540, window.innerHeight - docTop);
}

function layoutAll(mode: Mode) {
  const W = table.clientWidth;
  const viewH = viewHeight();
  const rest = restLayout(W, viewH);
  const open = state.open;
  const spread = open ? LAYOUTS[state.variant](open, W, viewH, rest) : null;
  table.style.height = `${Math.max(rest.height, spread?.height ?? 0)}px`;

  const speed = state.slow ? 3 : 1;
  const base = DURATION[mode] * speed;
  const instant = mode === 'instant';

  built.forEach((b, wi) => {
    const home = rest.home[wi];
    const restT = restTargets(b, home, rest.S, state.peek === b && !open);
    const isOpen = b === open;

    if (isOpen && spread) {
      b.cards.forEach((card, i) => {
        const lifted = state.lifted === i;
        const t = lifted ? liftTarget(b, i, W) : spread.cards[i];
        // Only the piece that's moving needs a transition when lifting; the rest stay put
        if (mode === 'lift' && !lifted && card.dataset.wasLifted === undefined) return;
        const delay = mode === 'open' ? (t.delay ?? 0) * speed : mode === 'switch' ? stagger(i, 30) * speed : 0;
        place(card, b.sizes[i].w, b.sizes[i].h, t, instant ? 0 : base, delay);
        if (lifted) card.dataset.wasLifted = ''; else delete card.dataset.wasLifted;
      });
      if (mode !== 'lift') {
        b.placard.style.width = `${spread.placardWidth}px`;
        const delay = mode === 'open' ? (spread.placard.delay ?? 0) * speed : 0;
        place(b.placard, spread.placardWidth, b.placard.offsetHeight, spread.placard, instant ? 0 : base, delay);
      }
      placeLabel(b, home, restT, 0, instant ? 0 : 150);
      return;
    }

    if (mode === 'lift') return;

    // Resting, or getting out of the way of the open stack
    const away = spread ? spread.others(home) : { dx: 0, dy: 0, o: 1, k: 1 };
    const delay = mode === 'close' && !isOpenBefore(b) ? 80 * speed : 0;
    const dur = instant ? 0 : mode === 'close' && !isOpenBefore(b) ? DURATION.open * speed : base;
    b.cards.forEach((card, i) => {
      const t = restT[i];
      const moved: Target = {
        ...t,
        cx: home.x + (t.cx - home.x) * away.k + away.dx,
        cy: home.y + (t.cy - home.y) * away.k + away.dy,
        s: t.s * away.k,
        o: (t.o ?? 1) * away.o,
        z: open ? 20 + (t.z ?? 0) - 100 : t.z,
      };
      place(card, b.sizes[i].w, b.sizes[i].h, moved, dur, delay);
      delete card.dataset.wasLifted;
    });
    // The write-up hides under its stack
    const pw = b.placard.offsetWidth || 260;
    place(b.placard, pw, b.placard.offsetHeight, {
      cx: home.x + away.dx, cy: home.y + away.dy, s: (rest.S / pw) * 0.8, o: 0, z: 0,
    }, dur, 0);
    placeLabel(b, home, restT, spread ? 0 : 1, instant ? 0 : spread ? 150 : 300, { dx: away.dx, dy: away.dy }, mode === 'close' ? 250 * speed : 0);
  });

  const lifting = open && state.lifted !== null;
  veil.style.transition = instant ? 'none' : `opacity ${Math.round(DURATION.lift * speed * 0.6)}ms linear`;
  veil.dataset.on = lifting ? 'true' : 'false';
  if (lifting && open) {
    const t = liftTarget(open, state.lifted!, W);
    const h = open.sizes[state.lifted!].h * t.s;
    caption.style.top = `${t.cy + h / 2 + 20}px`;
    const piece = open.work.pieces[state.lifted!];
    captionTitle.textContent = open.work.title;
    captionLine.textContent = `${piece.caption} · ${state.lifted! + 1} of ${open.work.pieces.length}`;
    caption.style.transitionDelay = instant ? '0ms' : `${Math.round(DURATION.lift * speed * 0.5)}ms`;
  } else {
    caption.style.transitionDelay = '0ms';
  }
  caption.dataset.on = lifting ? 'true' : 'false';
  root.dataset.state = open ? (lifting ? 'lifted' : 'open') : 'rest';
  syncInteractivity();
}

/** Stacks that were open a moment ago return at closing speed; stacks coming back from out of the way glide home. */
let lastOpen: Built | null = null;
const isOpenBefore = (b: Built) => b === lastOpen;

function placeLabel(b: Built, home: Point, restT: Target[], o: number, dur: number, away = { dx: 0, dy: 0 }, delay = 0) {
  const top = restT[0];
  const visualH = b.sizes[0].h * top.s;
  const depth = state.resting === 'squared' ? Math.min(b.cards.length - 1, 4) * 3.5 : 6;
  const y = home.y + visualH / 2 + depth + 14 + away.dy;
  b.label.style.transition = dur ? `opacity ${dur}ms linear ${o ? delay : 0}ms, transform ${dur}ms var(--ease-drawer)` : 'none';
  b.label.style.transform = `translate(${(home.x + away.dx).toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
  b.label.style.opacity = String(o);
}

function syncInteractivity() {
  const open = state.open;
  for (const b of built) {
    const isOpen = b === open;
    const n = b.work.pieces.length;
    b.cards.forEach((card, i) => {
      const piece = b.work.pieces[i];
      const active = !open ? i === 0 : isOpen && (state.lifted === null || state.lifted === i);
      card.inert = !active;
      card.setAttribute('aria-label', !open
        ? `${b.work.title}: ${b.work.kind.toLowerCase()}, ${n} ${n === 1 ? 'piece' : 'pieces'}. Spread it out.`
        : state.lifted === i
          ? `Put down ${piece.caption.toLowerCase()}`
          : `Look closer: ${b.work.title}, ${piece.caption.toLowerCase()}`);
    });
    b.placard.inert = !(isOpen && state.lifted === null);
  }
  backButton.hidden = !open || state.lifted !== null;
}

/* ───────────────────────── reduced motion: a quick crossfade instead of the move ───────────────────────── */

function update(mode: Mode) {
  if (!state.reduced || mode === 'instant') return layoutAll(mode);
  if (mode === 'peek') return; // no peek wiggle under reduced motion
  const speed = state.slow ? 3 : 1;
  const out = table.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150 * speed, fill: 'forwards', easing: 'linear' });
  out.finished.then(() => {
    layoutAll('instant');
    const back = table.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 * speed, fill: 'forwards', easing: 'linear' });
    out.cancel();
    return back.finished.then(() => back.cancel());
  });
}

/* ───────────────────────── actions ───────────────────────── */

function openStack(b: Built) {
  lastOpen = null;
  state.open = b;
  state.lifted = null;
  state.peek = null;
  update('open');
  bringTableIntoView();
  const n = b.work.pieces.length;
  status.textContent = `${b.work.title} spread out: ${n} ${n === 1 ? 'piece' : 'pieces'} and a write-up.`;
  b.cards[0].focus({ preventScroll: true });
}

/** Spreads are laid out from the top of the table, so line the table up under the bar when one opens. */
function bringTableIntoView() {
  const bar = document.querySelector('.section-bar')?.getBoundingClientRect().bottom ?? 0;
  const offset = table.getBoundingClientRect().top - bar;
  if (Math.abs(offset) < 4) return;
  if (offset > 0 && table.getBoundingClientRect().bottom <= window.innerHeight + 4) return; // whole table already on screen
  window.scrollTo({ top: window.scrollY + offset, behavior: state.reduced ? 'auto' : 'smooth' });
}

function closeStack() {
  const b = state.open;
  if (!b) return;
  lastOpen = b;
  state.open = null;
  state.lifted = null;
  update('close');
  status.textContent = `${b.work.title} back in its stack.`;
  b.cards[0].focus({ preventScroll: true });
}

function lift(i: number) {
  state.lifted = i;
  update('lift');
  putDownButton.focus({ preventScroll: true });
}

function step(d: number) {
  const b = state.open;
  if (!b || state.lifted === null) return;
  state.lifted = (state.lifted + d + b.cards.length) % b.cards.length;
  update('lift');
}

function putDown() {
  const b = state.open;
  const i = state.lifted;
  if (!b || i === null) return;
  state.lifted = null;
  update('lift');
  b.cards[i].focus({ preventScroll: true });
}

table.addEventListener('click', (event) => {
  const target = event.target as Element;
  const card = target.closest<HTMLButtonElement>('.card');
  if (card) {
    const b = byId.get(card.dataset.work!)!;
    const i = Number(card.dataset.index);
    if (!state.open) return openStack(b);
    if (state.open !== b) return;
    if (state.lifted === i) return putDown();
    if (state.lifted === null) return lift(i);
    return;
  }
  if (target === veil) return putDown();
  if (target === table && state.open && state.lifted === null) closeStack();
});
backButton.addEventListener('click', closeStack);
putDownButton.addEventListener('click', putDown);
caption.querySelectorAll<HTMLButtonElement>('[data-step]').forEach((button) =>
  button.addEventListener('click', () => step(Number(button.dataset.step))));

// Peek: at rest, hovering or focusing a stack loosens it a little
table.addEventListener('pointerover', (event) => {
  const card = (event.target as Element).closest<HTMLElement>('.card');
  const b = card ? byId.get(card.dataset.work!) ?? null : null;
  if (state.open || b === state.peek) return;
  state.peek = b;
  update('peek');
});
table.addEventListener('pointerleave', () => {
  if (state.open || !state.peek) return;
  state.peek = null;
  update('peek');
});
table.addEventListener('focusin', (event) => {
  const card = (event.target as Element).closest<HTMLElement>('.card');
  if (state.open || !card || !event.target || !(event.target as HTMLElement).matches(':focus-visible')) return;
  state.peek = byId.get(card.dataset.work!) ?? null;
  update('peek');
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.key === 'Escape') {
    if (state.lifted !== null) putDown();
    else if (state.open) closeStack();
    return;
  }
  if (state.lifted !== null && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
    return;
  }
  const variant = (['hang', 'scatter', 'drawer', 'fan'] as Variant[])[Number(event.key) - 1];
  if (variant) setVariant(variant);
});

/* ───────────────────────── controls ───────────────────────── */

function setVariant(v: Variant) {
  if (v === state.variant) return;
  state.variant = v;
  root.dataset.variant = v;
  syncControls();
  // Already open? Re-spread into the new arrangement so the two can be compared directly
  if (state.open) { state.lifted = null; update('switch'); }
}

function syncControls() {
  root.querySelectorAll<HTMLButtonElement>('[data-set]').forEach((button) => {
    const [key, value] = button.dataset.set!.split(':');
    const current = key === 'variant' ? state.variant
      : key === 'resting' ? state.resting
      : key === 'speed' ? (state.slow ? 'slow' : 'normal')
      : state.reduced ? 'reduced' : 'full';
    button.setAttribute('aria-pressed', String(current === value));
  });
  notes.textContent = NOTES[state.variant];
}

root.querySelectorAll<HTMLButtonElement>('[data-set]').forEach((button) => {
  button.addEventListener('click', () => {
    const [key, value] = button.dataset.set!.split(':');
    if (key === 'variant') return setVariant(value as Variant);
    if (key === 'resting') { state.resting = value as 'squared' | 'loose'; syncControls(); if (!state.open) update('close'); return; }
    if (key === 'speed') { state.slow = value === 'slow'; syncControls(); return; }
    if (key === 'motion') { state.reduced = value === 'reduced'; syncControls(); }
  });
});

/* ───────────────────────── start ───────────────────────── */

root.dataset.variant = state.variant;
syncControls();
layoutAll('instant');
document.fonts?.ready.then(() => layoutAll('instant'));

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = window.setTimeout(() => layoutAll('instant'), 120);
});
