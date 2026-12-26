// The Art page table (markup: src/components/art/ArtTable.astro, styles: src/styles/art-table.css).
// Works rest as squared stacks around the table. Selecting one opens the drawer: the table parts and the stack slides
// out in a line from under its top sheet, process in order, write-up at the end. Selecting a piece lifts it for a
// closer look. Esc, "Back to the table" or the empty table put things back.
// Layout is computed here; motion is CSS transitions on transform and opacity, timed by the tokens in tokens.css.
// Reduced motion: the same changes as quick crossfades.

const table = document.querySelector<HTMLElement>('[data-art-table]');
if (table && table.querySelector('.art-stack')) setUp(table);

interface Size { w: number; h: number }
interface Target { cx: number; cy: number; s: number; o?: number; z?: number; delay?: number }
interface Point { x: number; y: number }
interface Stack {
  id: string;
  title: string;
  kind: string;
  cards: HTMLButtonElement[];
  images: HTMLImageElement[];
  /** The player for each piece that is a video (null for pictures). It covers the piece while it is picked up. */
  videos: (HTMLVideoElement | null)[];
  sizes: Size[];
  captions: string[];
  /** Each piece's short description ('' when it has none), shown under the caption when it is picked up. */
  notes: string[];
  /** Largest width each picture has been shown at, so `sizes` only ever asks for a bigger file. */
  shown: number[];
  placard: HTMLElement;
  label: HTMLElement;
}
interface Rest { S: number; height: number; home: Point[]; up: number[]; down: number[] }
interface Drawer {
  cards: Target[];
  placard: Target;
  placardWidth: number;
  others: (home: Point, index: number) => { dy: number; o: number; k: number };
  height: number;
  /** The open drawer's top and bottom on the table, which the page scrolls to centre. Phones: none (top-aligned). */
  band?: { top: number; bottom: number };
}
type Mode = 'open' | 'close' | 'lift' | 'peek' | 'instant';

function setUp(table: HTMLElement) {
  const W0 = 800; // every piece is laid out 800px wide and scaled into place
  const WIDE = 720; // narrower tables (phones) open the drawer downward, one piece under another
  const veil = table.querySelector<HTMLElement>('[data-art-veil]')!;
  const caption = table.querySelector<HTMLElement>('[data-art-caption]')!;
  const captionTitle = caption.querySelector<HTMLElement>('[data-art-caption-title]')!;
  const captionLine = caption.querySelector<HTMLElement>('[data-art-caption-line]')!;
  const captionNote = caption.querySelector<HTMLElement>('[data-art-caption-note]')!;
  const putDownButton = caption.querySelector<HTMLButtonElement>('[data-art-put-down]')!;
  const status = table.querySelector<HTMLElement>('[data-art-status]')!;
  const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');

  const stacks: Stack[] = [...table.querySelectorAll<HTMLElement>('.art-stack')].map((el) => {
    const cards = [...el.querySelectorAll<HTMLButtonElement>('.art-card')];
    const sizes = cards.map((card) => ({ w: W0, h: (W0 * Number(card.dataset.h)) / Number(card.dataset.w) }));
    cards.forEach((card, i) => {
      card.style.width = `${W0}px`;
      card.style.height = `${sizes[i].h}px`;
    });
    return {
      id: el.dataset.work!,
      title: el.dataset.title!,
      kind: el.dataset.kind!,
      cards,
      images: cards.map((card) => card.querySelector('img')!),
      videos: cards.map((_, i) => el.querySelector<HTMLVideoElement>(`.art-video[data-index="${i}"]`)),
      sizes,
      captions: cards.map((card) => card.dataset.caption ?? ''),
      notes: cards.map((card) => card.dataset.note ?? ''),
      shown: cards.map(() => 0),
      placard: el.querySelector<HTMLElement>('.art-placard')!,
      label: el.querySelector<HTMLElement>('.art-label')!,
    };
  });
  const stackOf = new Map(stacks.flatMap((st) => st.cards.map((card) => [card, st] as const)));

  const state = { open: null as Stack | null, lifted: null as number | null, peek: null as Stack | null, last: null as Stack | null };

  /* ── helpers ── */

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const fit = (sz: Size, maxW: number, maxH: number) => Math.min(maxW / sz.w, maxH / sz.h);
  const pad = (W: number) => clamp(W * 0.04, 16, 56);
  const count = (n: number) => `${n} ${n === 1 ? 'piece' : 'pieces'}`;
  function hash(text: string) {
    let h = 2166136261;
    for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function rng(seed: number) {
    let s = seed | 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** A duration token in ms. The CSS minifier may rewrite 500ms as .5s, so read both units. */
  function token(name: string): number {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(raw);
    if (Number.isNaN(n)) return 0;
    return raw.endsWith('ms') ? n : raw.endsWith('s') ? n * 1000 : n;
  }
  const barBottom = () => document.querySelector('.section-bar')?.getBoundingClientRect().bottom ?? 0;

  /* ── where the stacks rest ── */

  /**
   * Stacks lie loosely across the table: rows of whatever fits, spaced evenly by each stack's real size (sheets and
   * label), then each stack nudged off its spot by a seeded amount (the same every visit). The nudge never exceeds
   * the room around it, so nothing touches and the gaps stay even. List order reads top-left to bottom-right.
   */
  function restLayout(W: number, viewH: number): Rest {
    const n = stacks.length;
    const wide = W >= WIDE;
    const P = pad(W);
    const avail = W - 2 * P;
    // Phones: two stacks to every row, so a stack (its sheets and margins, 40px at most) and its label keep to half
    const half = (avail - 16) / 2;
    const S = wide ? clamp(W * 0.15, 130, 260) : clamp(Math.min(W * 0.3, (half - 40) / 1.2), 70, 150);
    const minGap = wide ? clamp(S * 0.32, 48, 84) : 16;
    stacks.forEach((st) => { st.label.style.maxWidth = wide ? '' : `${Math.floor(half - 12)}px`; });

    // Each stack's own footprint around its centre: the top sheet, the sheets offset under it, and the label below
    const box = stacks.map((st) => {
      const s0 = fit(st.sizes[0], S * 1.2, S * 1.2);
      const w = st.sizes[0].w * s0, h = st.sizes[0].h * s0;
      const spread = Math.min(st.cards.length - 1, 4) * 3.5;
      return {
        side: Math.max(w / 2 + spread, st.label.offsetWidth / 2) + 6,
        up: h / 2 + spread,
        down: h / 2 + spread + 14 + Math.max(st.label.offsetHeight, 18),
      };
    });

    // How many rows it takes to fit them all (phones: two to a row), then the stacks shared out evenly across
    // those rows in list order, so no row is left with one stray stack
    const fill = (cap: number) => {
      const out: number[][] = [[]];
      let used = 0;
      stacks.forEach((_, i) => {
        const row = out[out.length - 1];
        const need = 2 * box[i].side + (row.length ? minGap : 0);
        if (row.length && (used + need > avail || row.length === cap)) {
          out.push([i]);
          used = 2 * box[i].side;
        } else {
          row.push(i);
          used += need;
        }
      });
      return out;
    };
    let rows = fill(wide ? Infinity : 2);
    const R = rows.length;
    const even: number[][] = [];
    for (let r = 0, i = 0; r < R; r++) {
      const size = Math.floor(n / R) + (r < n % R ? 1 : 0);
      even.push([...Array(size).keys()].map((k) => i + k));
      i += size;
    }
    const fits = (row: number[]) => row.reduce((t, i) => t + 2 * box[i].side, 0) + minGap * (row.length - 1) <= avail;
    if (even.every(fits)) rows = even;

    // Across: share the spare width evenly around each stack (a short last row keeps the usual spacing, centred)
    const gapOf = (row: number[]) => (avail - row.reduce((t, i) => t + 2 * box[i].side, 0)) / row.length;
    const settled = rows.length > 1 ? rows.slice(0, -1) : rows;
    const usual = Math.max(minGap, Math.min(...settled.map(gapOf)));
    // Down: each row as tall as its tallest stack, with a steady gap; shorter stacks can drift up or down within it
    const jy = wide ? S * 0.08 : 6;
    const rowGap = (wide ? 40 : 28) + 2 * jy;
    const home: Point[] = new Array(n);
    let y = wide ? 40 : 32;
    rows.forEach((row) => {
      const gap = Math.min(gapOf(row), usual * 1.6);
      const rowW = row.reduce((t, i) => t + 2 * box[i].side + gap, 0);
      const rowUp = Math.max(...row.map((i) => box[i].up));
      const rowDown = Math.max(...row.map((i) => box[i].down));
      const cy = y + rowUp;
      let x = P + (avail - rowW) / 2;
      for (const i of row) {
        const r = rng(hash(stacks[i].id));
        const jx = (r() * 2 - 1) * gap * 0.25;
        const lo = -(rowUp - box[i].up) - jy, hi = rowDown - box[i].down + jy;
        home[i] = { x: x + gap / 2 + box[i].side + jx, y: cy + lo + r() * (hi - lo) };
        x += 2 * box[i].side + gap;
      }
      y = cy + rowDown + rowGap;
    });

    // A short table sits in the middle of the screen
    const content = y - rowGap + 32;
    const lift = Math.max(0, (viewH - content) / 2);
    home.forEach((p) => { p.y += lift; });
    return { S, height: Math.max(viewH, content), home, up: box.map((b) => b.up), down: box.map((b) => b.down) };
  }

  /** A squared stack: sheets offset down and to the right. Hovering loosens them so the process shows. */
  function restTargets(st: Stack, home: Point, S: number, peek: boolean): Target[] {
    const depth = Math.min(st.cards.length - 1, 4);
    const k = peek ? 2.4 : 1;
    // The finished piece sets the stack's size; process sheets are fitted inside it, so odd proportions never stick out
    const s0 = fit(st.sizes[0], S * 1.2, S * 1.2);
    const topW = st.sizes[0].w * s0, topH = st.sizes[0].h * s0;
    return st.sizes.map((sz, i) => {
      const off = (Math.min(i, 4) - depth / 2) * 7 * k;
      return { cx: home.x + off, cy: home.y + off, s: i ? fit(sz, topW, topH) : s0, z: 100 - i, o: i <= 4 ? 1 : 0 };
    });
  }

  /* ── the drawer ── */

  function measurePlacard(st: Stack, width: number) {
    st.placard.style.width = `${width}px`;
    return st.placard.offsetHeight;
  }

  function drawer(st: Stack, W: number, viewH: number, rest: Rest): Drawer {
    const P = pad(W);
    const n = st.cards.length;
    const step = token('--stagger-drawer');
    const order = (i: number) => Math.min(i, 6) * step;
    if (W < WIDE) return column(st, W, viewH, order);

    const pw = clamp(W * 0.2, 220, 280);
    const g = 16;
    const aspect = (i: number) => st.sizes[i].w / st.sizes[i].h;
    const sum = (ids: number[]) => ids.reduce((t, i) => t + aspect(i), 0);
    const all = [...st.sizes.keys()];

    // One line if the pieces fit at a decent size; otherwise two
    let lines = [all];
    let Hs = Math.min(viewH * 0.5, (W - 2 * P - pw - g * n) / sum(all));
    if (Hs < viewH * 0.22 && n >= 4) {
      const split = [all.slice(0, Math.ceil(n / 2)), all.slice(Math.ceil(n / 2))];
      const H2 = Math.min(viewH * 0.3, (W - 2 * P - pw - g * split[0].length) / Math.max(sum(split[0]), sum(split[1])));
      if (H2 > Hs) { lines = split; Hs = H2; }
    }
    const bandH = lines.length * Hs + (lines.length - 1) * g;
    const lineW = Math.max(...lines.map((ids) => sum(ids) * Hs + g * (ids.length - 1)));
    const blockW = lineW + g + pw;

    // The drawer opens just under the stack's own spot. Stacks lower on the table slide down out of its way
    const at = stacks.indexOf(st);
    const home = rest.home[at];
    const gap = 36;
    // Below this stack and anything beside it that reaches lower
    const above = (h: Point, i: number) => i === at || h.y <= home.y;
    const top = Math.max(...rest.home.map((h, i) => (above(h, i) ? h.y + rest.down[i] : -Infinity))) + gap;

    // The line starts under the stack where it can, and shifts left if it would run off the table
    const firstW = aspect(lines[0][0]) * Hs;
    const x0 = clamp(home.x - firstW / 2, P, W - P - blockW);

    const cards: Target[] = new Array(n);
    lines.forEach((ids, li) => {
      let x = x0;
      const cy = top + li * (Hs + g) + Hs / 2;
      for (const i of ids) {
        const s = Hs / st.sizes[i].h;
        const w = st.sizes[i].w * s;
        cards[i] = { cx: x + w / 2, cy, s, z: 210 + (n - i), delay: order(i) };
        x += w + g;
      }
    });
    const ph = measurePlacard(st, pw);
    const band = { top, bottom: top + Math.max(bandH, ph) };
    // Every stack lower than this one moves down together, far enough that the nearest clears the drawer
    const lower = rest.home.flatMap((h, i) => (above(h, i) ? [] : [h.y - rest.up[i]]));
    const drop = lower.length ? Math.max(0, band.bottom + gap - Math.min(...lower)) : 0;
    // Leave room under the drawer so even a stack at the bottom can be scrolled to the middle of the screen
    const visible = window.innerHeight - barBottom();
    const room = (band.top + band.bottom) / 2 + visible / 2;
    return {
      band,
      cards,
      placardWidth: pw,
      placard: { cx: x0 + lineW + g + pw / 2, cy: Math.max(top + bandH - ph / 2, top + ph / 2), s: 1, z: 200, delay: order(n) },
      others: (h, i) => ({ dy: above(h, i) ? 0 : drop, o: 1, k: 1 }),
      height: Math.max(rest.height + drop, band.bottom + gap, room),
    };
  }

  /** Phones: the drawer opens downward. The final, then the write-up, then the process, one under another. */
  function column(st: Stack, W: number, viewH: number, order: (i: number) => number): Drawer {
    const P = pad(W);
    const cw = W - 2 * P;
    const g = 12;
    let y = P;
    const cards: Target[] = [];
    const s0 = fit(st.sizes[0], cw, viewH * 0.55);
    cards.push({ cx: W / 2, cy: y + (st.sizes[0].h * s0) / 2, s: s0, z: 210, delay: order(0) });
    y += st.sizes[0].h * s0 + g * 2;
    const ph = measurePlacard(st, cw);
    const placard: Target = { cx: W / 2, cy: y + ph / 2, s: 1, z: 220, delay: order(1) };
    y += ph + g * 2;
    for (let i = 1; i < st.cards.length; i++) {
      const s = fit(st.sizes[i], cw, viewH * 0.5);
      const h = st.sizes[i].h * s;
      cards.push({ cx: W / 2, cy: y + h / 2, s, z: 210 + i, delay: order(i + 1) });
      y += h + g;
    }
    return { cards, placard, placardWidth: cw, others: () => ({ dy: 0, o: 0, k: 0.94 }), height: y + P };
  }

  /** A lifted piece: as large as fits in the part of the table on screen, above its caption. */
  function fillCaption(st: Stack, i: number) {
    captionTitle.textContent = st.title;
    captionLine.textContent = `${st.captions[i]} · ${i + 1} of ${st.cards.length}`;
    captionNote.textContent = st.notes[i];
    captionNote.hidden = !st.notes[i];
  }

  function liftTarget(st: Stack, i: number, W: number): Target {
    const tr = table.getBoundingClientRect();
    const vTop = Math.max(tr.top, barBottom()) - tr.top;
    const vBottom = Math.min(tr.bottom, window.innerHeight) - tr.top;
    const top = vTop + 24;
    // leave room under the piece for its caption, which grows with a description
    fillCaption(st, i);
    const bottom = vBottom - Math.max(128, caption.offsetHeight + 36);
    const s = fit(st.sizes[i], Math.min(W - 2 * pad(W), 1100), Math.max(160, bottom - top));
    return { cx: W / 2, cy: top + (bottom - top) / 2, s, z: 500 };
  }

  /* ── render ── */

  function place(el: HTMLElement, w: number, h: number, t: Target, dur: number, delay: number) {
    el.style.setProperty('--s', String(t.s));
    el.style.transition = dur
      ? `transform ${dur}ms var(--ease-drawer) ${delay}ms, opacity ${Math.round(dur * 0.6)}ms linear ${delay}ms, box-shadow 200ms var(--ease-drawer)`
      : 'none';
    el.style.transform = `translate(${(t.cx - w / 2).toFixed(1)}px, ${(t.cy - h / 2).toFixed(1)}px) scale(${t.s.toFixed(4)})`;
    el.style.opacity = String(t.o ?? 1);
    el.style.zIndex = String(t.z ?? 1);
  }

  /** Ask for a bigger file once a picture is shown larger than before (never a smaller one). */
  function needWidth(st: Stack, i: number, cssWidth: number) {
    const want = Math.ceil(cssWidth / 80) * 80;
    if (want <= st.shown[i]) return;
    st.shown[i] = want;
    st.images[i].sizes = `${want}px`;
    st.images[i].loading = 'eager';
  }

  function placeCard(st: Stack, i: number, t: Target, dur: number, delay: number) {
    place(st.cards[i], st.sizes[i].w, st.sizes[i].h, t, dur, delay);
    needWidth(st, i, st.sizes[i].w * t.s);
  }

  function placeLabel(st: Stack, home: Point, top: Target, o: number, dur: number, dy = 0, delay = 0) {
    const depth = Math.min(st.cards.length - 1, 4) * 3.5;
    const y = home.y + (st.sizes[0].h * top.s) / 2 + depth + 14 + dy;
    st.label.style.transition = dur ? `opacity ${dur}ms linear ${o ? delay : 0}ms, transform ${dur}ms var(--ease-drawer)` : 'none';
    st.label.style.transform = `translate(${home.x.toFixed(1)}px, ${y.toFixed(1)}px) translateX(-50%)`;
    st.label.style.opacity = String(o);
  }

  function viewHeight() {
    const docTop = table.getBoundingClientRect().top + window.scrollY;
    return Math.max(540, window.innerHeight - docTop);
  }

  function layout(mode: Mode) {
    const W = table.clientWidth;
    const viewH = viewHeight();
    const rest = restLayout(W, viewH);
    const open = state.open;
    const spread = open ? drawer(open, W, viewH, rest) : null;
    table.style.height = `${Math.max(rest.height, spread?.height ?? 0)}px`;

    const instant = mode === 'instant';
    const dOpen = instant ? 0 : token('--dur-drawer');
    const dClose = instant ? 0 : token('--dur-drawer-close');
    const dLift = instant ? 0 : token('--dur-lift');
    const dPeek = instant ? 0 : token('--dur-peek');
    const base = { open: dOpen, close: dClose, lift: dLift, peek: dPeek, instant: 0 }[mode];

    stacks.forEach((st, si) => {
      const home = rest.home[si];
      const restT = restTargets(st, home, rest.S, state.peek === st && !open);

      if (st === open && spread) {
        st.cards.forEach((card, i) => {
          const lifted = state.lifted === i;
          // When lifting, only the piece going up (or coming back down) moves
          if (mode === 'lift' && !lifted && card.dataset.lifted === undefined) return;
          const t = lifted ? liftTarget(st, i, W) : spread.cards[i];
          placeCard(st, i, t, base, mode === 'open' ? t.delay ?? 0 : 0);
          if (lifted) card.dataset.lifted = ''; else delete card.dataset.lifted;
        });
        if (mode !== 'lift') {
          st.placard.style.width = `${spread.placardWidth}px`;
          place(st.placard, spread.placardWidth, st.placard.offsetHeight, spread.placard, base, mode === 'open' ? spread.placard.delay ?? 0 : 0);
        }
        placeLabel(st, home, restT[0], 0, instant ? 0 : 150);
        return;
      }
      if (mode === 'lift') return;

      // Resting, or making room for the open drawer
      const away = spread ? spread.others(home, si) : { dy: 0, o: 1, k: 1 };
      const returning = mode === 'close' && st === state.last;
      const dur = mode === 'close' && !returning ? dOpen : base;
      const delay = mode === 'close' && !returning ? 80 : 0;
      st.cards.forEach((card, i) => {
        const t = restT[i];
        placeCard(st, i, {
          cx: home.x + (t.cx - home.x) * away.k,
          cy: home.y + (t.cy - home.y) * away.k + away.dy,
          s: t.s * away.k,
          o: (t.o ?? 1) * away.o,
          z: open ? (t.z ?? 0) - 80 : t.z,
        }, dur, delay);
        delete card.dataset.lifted;
      });
      // The write-up hides under its stack
      const pw = st.placard.offsetWidth || 260;
      place(st.placard, pw, st.placard.offsetHeight, { cx: home.x, cy: home.y + away.dy, s: (rest.S / pw) * 0.8, o: 0, z: 0 }, dur, 0);
      placeLabel(st, home, restT[0], spread ? 0 : 1, instant ? 0 : spread ? 150 : 300, away.dy, mode === 'close' ? 250 : 0);
    });

    const lifting = open !== null && state.lifted !== null;
    veil.style.transition = instant ? 'none' : `opacity ${Math.round(token('--dur-lift') * 0.6)}ms linear`;
    veil.dataset.on = String(lifting);
    if (open && state.lifted !== null) {
      const i = state.lifted;
      const t = liftTarget(open, i, W);
      caption.style.top = `${t.cy + (open.sizes[i].h * t.s) / 2 + 20}px`;
      fillCaption(open, i);
      caption.style.transitionDelay = instant ? '0ms' : `${Math.round(dLift * 0.5)}ms`;
    } else {
      caption.style.transitionDelay = '0ms';
    }
    caption.dataset.on = String(lifting);
    syncVideos(W, instant);
    table.dataset.state = open ? (lifting ? 'lifted' : 'open') : 'rest';
    syncInteractivity();
  }

  /** A lifted video plays, with sound, over its still; anything else goes back to its start. */
  function syncVideos(W: number, instant: boolean) {
    for (const st of stacks) {
      st.videos.forEach((video, i) => {
        if (!video) return;
        const on = st === state.open && state.lifted === i;
        if (on) {
          const t = liftTarget(st, i, W);
          const w = st.sizes[i].w * t.s, h = st.sizes[i].h * t.s;
          Object.assign(video.style, { left: `${t.cx - w / 2}px`, top: `${t.cy - h / 2}px`, width: `${w}px`, height: `${h}px` });
          video.style.transitionDelay = instant ? '0ms' : `${token('--dur-lift')}ms`;
        } else {
          video.style.transitionDelay = '0ms';
        }
        if (on === (video.dataset.on === 'true')) return;
        video.dataset.on = String(on);
        // If the browser won't start it by itself, its controls are there
        if (on) video.play().catch(() => {});
        else rewind(video);
      });
    }
  }
  /** Stop, and show the still again. */
  function rewind(video: HTMLVideoElement) {
    video.pause();
    video.load();
  }

  function syncInteractivity() {
    const open = state.open;
    for (const st of stacks) {
      const isOpen = st === open;
      st.cards.forEach((card, i) => {
        card.inert = !(!open ? i === 0 : isOpen && (state.lifted === null || state.lifted === i));
        const alt = st.images[i].alt;
        card.setAttribute('aria-label', !open
          ? `${st.title}: ${st.kind ? `${st.kind.toLowerCase()}, ` : ''}${count(st.cards.length)}. Spread it out.`
          : state.lifted === i
            ? `Put down: ${st.captions[i]}`
            : `${st.captions[i]}: ${alt} ${st.videos[i] ? 'Play it.' : 'Look closer.'}`);
        if (state.lifted === i && isOpen && st.notes[i]) card.setAttribute('aria-describedby', 'art-caption-note');
        else card.removeAttribute('aria-describedby');
      });
      st.placard.inert = !(isOpen && state.lifted === null);
    }
    caption.inert = state.lifted === null;
  }

  /** Reduced motion: a quick crossfade of the table instead of the move. `then` runs once the new layout is set. */
  function update(mode: Mode, then?: () => void) {
    if (!reducedQuery.matches || mode === 'instant') {
      layout(mode);
      then?.();
      return;
    }
    if (mode === 'peek') return;
    const d = token('--dur-reveal') || 150;
    const out = table.animate([{ opacity: 1 }, { opacity: 0 }], { duration: d, fill: 'forwards', easing: 'linear' });
    out.finished.then(() => {
      layout('instant');
      then?.();
      const back = table.animate([{ opacity: 0 }, { opacity: 1 }], { duration: d, fill: 'forwards', easing: 'linear' });
      out.cancel();
      back.finished.then(() => back.cancel());
    });
  }

  /* ── actions ── */

  /**
   * Scroll so the open drawer sits in the middle of the screen, under the bar. Wherever its stack rested, the drawer
   * opens where it can be seen. Phones (no band): line the table's top up under the bar, where the column starts.
   */
  function bringDrawerIntoView(st: Stack) {
    const W = table.clientWidth;
    const viewH = viewHeight();
    const band = drawer(st, W, viewH, restLayout(W, viewH)).band;
    const tr = table.getBoundingClientRect();
    const top = barBottom();
    let offset: number;
    if (band) {
      const visible = window.innerHeight - top;
      const h = band.bottom - band.top;
      // Centre it; if it's taller than the screen, show its top instead
      offset = h + 48 > visible
        ? tr.top + band.top - 24 - top
        : tr.top + (band.top + band.bottom) / 2 - (top + visible / 2);
    } else {
      offset = tr.top - top;
      if (offset > 0 && tr.bottom <= window.innerHeight + 4) return;
    }
    if (Math.abs(offset) < 4) return;
    window.scrollTo({ top: window.scrollY + offset, behavior: reducedQuery.matches ? 'auto' : 'smooth' });
  }

  function openStack(st: Stack) {
    state.last = null;
    state.open = st;
    state.lifted = null;
    state.peek = null;
    update('open', () => bringDrawerIntoView(st));
    status.textContent = `${st.title} spread out: ${count(st.cards.length)} and a write-up.`;
    st.cards[0].focus({ preventScroll: true });
  }

  function closeStack() {
    const st = state.open;
    if (!st) return;
    state.last = st;
    state.open = null;
    state.lifted = null;
    update('close');
    status.textContent = `${st.title} back in its stack.`;
    st.cards[0].focus({ preventScroll: true });
  }

  function lift(i: number) {
    state.lifted = i;
    update('lift');
    announceLifted();
    putDownButton.focus({ preventScroll: true });
  }

  function step(d: number) {
    const st = state.open;
    if (!st || state.lifted === null) return;
    state.lifted = (state.lifted + d + st.cards.length) % st.cards.length;
    update('lift');
    announceLifted();
  }

  function announceLifted() {
    const st = state.open;
    const i = state.lifted;
    if (!st || i === null) return;
    status.textContent = `${st.captions[i]}, ${i + 1} of ${st.cards.length}: ${st.images[i].alt}`;
  }

  function putDown() {
    const st = state.open;
    const i = state.lifted;
    if (!st || i === null) return;
    state.lifted = null;
    update('lift');
    st.cards[i].focus({ preventScroll: true });
  }

  table.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('[data-art-back]')) return closeStack();
    const card = target.closest<HTMLButtonElement>('.art-card');
    if (card) {
      const st = stackOf.get(card)!;
      const i = Number(card.dataset.index);
      if (!state.open) return openStack(st);
      if (state.open !== st) return;
      if (state.lifted === i) return putDown();
      if (state.lifted === null) return lift(i);
      return;
    }
    if (target === veil) return putDown();
    if (target === table && state.open && state.lifted === null) closeStack();
  });
  putDownButton.addEventListener('click', putDown);
  caption.querySelectorAll<HTMLButtonElement>('[data-art-step]').forEach((button) =>
    button.addEventListener('click', () => step(Number(button.dataset.artStep))));

  stacks.forEach((st) => st.videos.forEach((video) => video?.addEventListener('ended', () => {
    if (!document.fullscreenElement) rewind(video);
  })));

  // Peek: at rest, a stack under the pointer (or keyboard focus) loosens a little
  table.addEventListener('pointerover', (event) => {
    const card = (event.target as Element).closest<HTMLButtonElement>('.art-card');
    const st = card ? stackOf.get(card) ?? null : null;
    if (state.open || st === state.peek) return;
    state.peek = st;
    update('peek');
  });
  table.addEventListener('pointerleave', () => {
    if (state.open || !state.peek) return;
    state.peek = null;
    update('peek');
  });
  table.addEventListener('focusin', (event) => {
    const card = (event.target as Element).closest<HTMLButtonElement>('.art-card');
    if (state.open || !card || !card.matches(':focus-visible')) return;
    state.peek = stackOf.get(card) ?? null;
    update('peek');
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') {
      if (state.lifted !== null) putDown();
      else if (state.open) closeStack();
    } else if (event.target instanceof HTMLVideoElement) {
      return; // the player's own keys: arrows skip through the video
    } else if (state.lifted !== null && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      step(event.key === 'ArrowRight' ? 1 : -1);
    }
  });

  // Back/forward cache: come back to the table with everything in its stack
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || !state.open) return;
    state.open = null;
    state.lifted = null;
    layout('instant');
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => layout('instant'), 120);
  });

  table.dataset.ready = '';
  layout('instant');
  document.fonts?.ready.then(() => layout('instant'));
}
