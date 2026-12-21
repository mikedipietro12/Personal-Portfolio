// Writing reveal: the cover animations. The first time a visitor opens the Writing panel, each section starts under a
// picture that is destroyed to show the section underneath (src/scripts/writing-reveal.ts runs it on the homepage).
// Holds the homepage's picks (genesCentrifuge, shyChunks, figLid) and the helpers every option is made from. The
// other options tried in the lab live in src/lab/writing-reveal-options.ts, so they stay out of the homepage bundle.
//
// Each effect builds its art into a cover when the cover is mounted, and returns `run`, which plays the destruction
// once and resolves when every piece has gone. One rAF loop per cover, in effect time (real time ÷ slow), so a slower
// pace slows every part alike.

export interface Cover {
  el: HTMLElement; // .wr-cover: sits over one Writing section
  ground: HTMLElement; // the white fill that hides the section until the art breaks
  stage: HTMLElement; // full-size layer the pieces fly in
  art: HTMLElement; // the sized box holding the picture
  slow: number;
  signal: AbortSignal;
}
export type Run = () => Promise<void>;
export type Fx = (c: Cover) => Run;

export const svgText = new Map<string, Promise<string>>();
/** Fetch a cover drawing once (the line drawings are inlined so their pieces can move, but kept out of the page HTML). */
export function loadSvg(url: string) {
  if (!svgText.has(url)) svgText.set(url, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(url)))));
  return svgText.get(url)!;
}

/**
 * Put a cover over a section: a white ground and a stage holding the template's picture (its line drawing fetched and
 * inlined if it has `data-svg`). Resolves with the cover, not yet in the page; the caller adds `cover.el` to the section.
 */
export async function buildCover(tpl: HTMLTemplateElement, slow: number, signal: AbortSignal): Promise<Cover> {
  const el = document.createElement('div');
  el.className = 'wr-cover';
  el.setAttribute('aria-hidden', 'true');
  const ground = document.createElement('div');
  ground.className = 'wr-ground';
  const stage = document.createElement('div');
  stage.className = 'wr-stage';
  stage.append(tpl.content.cloneNode(true));
  el.append(ground, stage);
  const art = stage.querySelector<HTMLElement>('.wr-art')!;
  if (art.dataset.svg) art.innerHTML = await loadSvg(art.dataset.svg);
  return { el, ground, stage, art, slow, signal };
}

// ---------- helpers ----------
const NS = 'http://www.w3.org/2000/svg';
let uid = 0;

export function el<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}, parent?: Element) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  parent?.append(node);
  return node;
}

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
export const inCubic = (x: number) => x * x * x;
export const outCubic = (x: number) => 1 - (1 - x) ** 3;
export const inOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
export const outBack = (x: number, s = 1.6) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;
export const rad = (deg: number) => (deg * Math.PI) / 180;

export function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Runs `step(t, dt)` every frame (effect time, ms) until it returns false or the run is cancelled. */
export function loop(c: Cover, step: (t: number, dt: number) => boolean): Promise<void> {
  return new Promise((resolve) => {
    let start = 0;
    let last = 0;
    const frame = (now: number) => {
      if (c.signal.aborted) return resolve();
      if (!start) start = last = now;
      const t = (now - start) / c.slow;
      const dt = Math.min(40, now - last) / c.slow;
      last = now;
      if (!step(t, dt)) return resolve();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
}

export const fadeGround = (c: Cover, t: number, t0: number, d = 240) => (c.ground.style.opacity = String(1 - prog(t, t0, d)));

/** Goo: blur, then sharpen the alpha back up, so nearby shapes merge and pull apart like jelly. */
export function gooFilter(defs: Element, id: string, blur: number, units: 'user' | 'px' = 'user') {
  const f = el('filter', { id, 'color-interpolation-filters': 'sRGB' }, defs);
  if (units === 'user') Object.entries({ filterUnits: 'userSpaceOnUse', x: -5000, y: -5000, width: 10000, height: 10000 }).forEach(([k, v]) => f.setAttribute(k, String(v)));
  else Object.entries({ x: '-20%', y: '-20%', width: '140%', height: '140%' }).forEach(([k, v]) => f.setAttribute(k, v));
  const b = el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, result: 'b' }, f);
  el('feColorMatrix', { in: 'b', mode: 'matrix', values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8', result: 'g' }, f);
  el('feComposite', { in: 'SourceGraphic', in2: 'g', operator: 'over' }, f);
  return { filter: f, blur: b };
}

// =====================================================================================================
// GENES: the pod ring (36 hand-drawn squiggles, each with an open middle). It spins, then comes apart.
// =====================================================================================================

export interface Bead { el: SVGPathElement; a: number; odd: boolean; cx: number; cy: number; r: number; ux: number; uy: number }

export function beads(c: Cover) {
  const svg = c.art.querySelector('svg')!;
  const [Cx, Cy] = (svg.dataset.centre ?? '0 0').split(' ').map(Number);
  const list: Bead[] = [...svg.querySelectorAll<SVGPathElement>('path')].map((p) => {
    const [cx, cy] = (p.dataset.c ?? '0 0').split(' ').map(Number);
    const r = Math.hypot(cx - Cx, cy - Cy);
    return { el: p, a: Number(p.dataset.a), odd: p.dataset.s === 'b', cx, cy, r, ux: (cx - Cx) / r, uy: (cy - Cy) / r };
  });
  return { C: { x: Cx, y: Cy }, list };
}

/** Put a bead's centre at (x, y), turned `rot` degrees about its own centre. */
export function place(b: Bead, x: number, y: number, rot: number, s = 1) {
  b.el.setAttribute('transform', `translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(${-b.cx} ${-b.cy})`);
}
/** Where a bead's centre is when the ring has turned `deg` degrees (clockwise). */
export function orbit(b: Bead, C: { x: number; y: number }, deg: number, scale = 1): [number, number] {
  const r = rad(deg);
  const dx = (b.cx - C.x) * scale;
  const dy = (b.cy - C.y) * scale;
  return [C.x + dx * Math.cos(r) - dy * Math.sin(r), C.y + dx * Math.sin(r) + dy * Math.cos(r)];
}

/** 1 · Centrifuge: the ring spins up and flings its beads off, one after another, like a sprinkler. */
export const genesCentrifuge: Fx = (c) => () => {
  const { C, list } = beads(c);
  const REL = 700;
  const STAGGER = 5;
  const order = [...list].sort((p, q) => p.a - q.a);
  const st = order.map((b, i) => ({ b, tr: REL + i * STAGGER, free: false, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0 }));
  let θ = 0;
  let ω = 0;
  return loop(c, (t, dt) => {
    ω = 0.08 + 0.62 * Math.min(1, t / 850) ** 2; // deg per ms
    θ += ω * dt;
    for (const s of st) {
      if (!s.free && t >= s.tr) {
        [s.x, s.y] = orbit(s.b, C, θ);
        const ux = (s.x - C.x) / s.b.r;
        const uy = (s.y - C.y) / s.b.r;
        const v = rad(ω) * s.b.r; // rim speed
        s.vx = -uy * v + ux * v * 0.35; // along the tangent (clockwise), and a little outward
        s.vy = ux * v + uy * v * 0.35;
        s.rot = θ;
        s.vr = ω * 0.7;
        s.free = true;
      }
      if (s.free) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
        place(s.b, s.x, s.y, s.rot);
        s.b.el.style.opacity = String(1 - prog(t, s.tr + 180, 320));
      } else {
        const [x, y] = orbit(s.b, C, θ);
        place(s.b, x, y, θ);
      }
    }
    fadeGround(c, t, REL);
    return t < REL + list.length * STAGGER + 560;
  });
};

// =====================================================================================================
// INS(oev)IDE: Shy1. It wobbles like jelly in a balloon, then bursts from the centre into blobs.
// =====================================================================================================

export interface Jelly {
  svg: SVGSVGElement;
  defs: SVGDefsElement;
  W: number;
  H: number;
  P: { x: number; y: number }; // where it bursts from
  img: string; // #id of the <image>
  src: string;
  jig: SVGGElement; // jiggle transform
  wrap: SVGGElement; // takes a goo filter when needed
  masked: SVGGElement; // takes a mask when needed
  disp: SVGFEDisplacementMapElement;
  off: SVGFEOffsetElement;
  fx: SVGGElement; // effect layer above
  id: string;
}

export function jelly(c: Cover): Jelly {
  const src = c.art.dataset.src!;
  const W = Number(c.art.dataset.w);
  const H = Number(c.art.dataset.h);
  const id = `wr${++uid}`;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' }, c.art);
  const defs = el('defs', {}, svg);
  el('image', { id: `${id}-img`, href: src, width: W, height: H }, defs);
  const wob = el('filter', { id: `${id}-wob`, filterUnits: 'userSpaceOnUse', x: -W, y: -H, width: W * 3, height: H * 3, 'color-interpolation-filters': 'sRGB' }, defs);
  el('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.006, numOctaves: 2, seed: 4, result: 'n' }, wob);
  const off = el('feOffset', { in: 'n', dx: 0, dy: 0, result: 'no' }, wob);
  const disp = el('feDisplacementMap', { in: 'SourceGraphic', in2: 'no', scale: 0, xChannelSelector: 'R', yChannelSelector: 'G' }, wob);
  const jig = el('g', {}, svg);
  const wrap = el('g', {}, jig);
  const masked = el('g', {}, wrap);
  el('use', { href: `#${id}-img`, filter: `url(#${id}-wob)` }, masked);
  const fx = el('g', {}, svg);
  return { svg, defs, W, H, P: { x: W * 0.5, y: H * 0.42 }, img: `#${id}-img`, src, jig, wrap, masked, disp, off, fx, id };
}

/** The shared build-up: squash-and-stretch from the feet, getting bigger, with a liquid ripple running through it. */
export function wobble(j: Jelly, t: number, T: number, strength = 1) {
  const k = prog(t, 0, T);
  const A = (0.012 + 0.085 * k * k) * strength;
  const w = Math.sin((t / 1000) * 2 * Math.PI * 5.2);
  const sx = 1 + A * w;
  const sy = 1 - A * w;
  const skew = A * 42 * Math.sin((t / 1000) * 2 * Math.PI * 5.2 + 1.4);
  j.jig.setAttribute('transform', `translate(${j.W / 2} ${j.H}) scale(${sx} ${sy}) skewX(${skew}) translate(${-j.W / 2} ${-j.H})`);
  j.disp.setAttribute('scale', String(70 * k * k * strength));
  j.off.setAttribute('dx', String(t * 0.08));
  j.off.setAttribute('dy', String(Math.sin(t / 260) * 30));
}

// Voronoi cells (jittered grid), rounded into blobs
export type Pt = { x: number; y: number };
export function clipHalf(poly: Pt[], a: Pt, b: Pt): Pt[] {
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = b.x - a.x, ny = b.y - a.y;
  const side = (p: Pt) => (p.x - mx) * nx + (p.y - my) * ny;
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(p), sq = side(q);
    if (sp <= 0) out.push(p);
    if ((sp <= 0) !== (sq <= 0)) {
      const u = sp / (sp - sq);
      out.push({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u });
    }
  }
  return out;
}
export function blobPath(poly: Pt[]) {
  const mid = (p: Pt, q: Pt) => `${(p.x + q.x) / 2} ${(p.y + q.y) / 2}`;
  let d = `M${mid(poly[poly.length - 1], poly[0])}`;
  poly.forEach((p, i) => (d += ` Q${p.x} ${p.y} ${mid(p, poly[(i + 1) % poly.length])}`));
  return `${d}Z`;
}

/** 1 · Jello chunks: it wobbles, then pops into a dozen-odd rounded chunks that fly out from the middle and fall, still jiggling. */
export const shyChunks: Fx = (c) => {
  const j = jelly(c);
  const rand = rng(5);
  const cols = 4, rows = 4;
  const seeds: Pt[] = [];
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) seeds.push({ x: ((q + 0.5 + (rand() - 0.5) * 0.7) * j.W) / cols, y: ((r + 0.5 + (rand() - 0.5) * 0.7) * j.H) / rows });
  const box: Pt[] = [{ x: -40, y: -40 }, { x: j.W + 40, y: -40 }, { x: j.W + 40, y: j.H + 40 }, { x: -40, y: j.H + 40 }];
  gooFilter(j.defs, `${j.id}-goo`, 9);
  const layer = el('g', { filter: `url(#${j.id}-goo)`, opacity: 0 }, j.fx);
  const chunks = seeds.map((s, i) => {
    let poly = box;
    seeds.forEach((o, k) => k !== i && (poly = clipHalf(poly, s, o)));
    const cx = poly.reduce((a, p) => a + p.x, 0) / poly.length;
    const cy = poly.reduce((a, p) => a + p.y, 0) / poly.length;
    const cp = el('clipPath', { id: `${j.id}-c${i}` }, j.defs);
    el('path', { d: blobPath(poly) }, cp);
    const g = el('g', {}, layer);
    el('use', { href: j.img, 'clip-path': `url(#${j.id}-c${i})` }, g);
    const dx = cx - j.P.x, dy = cy - j.P.y, dist = Math.hypot(dx, dy) || 1;
    const v = 1.1 + rand() * 1.5;
    return { g, cx, cy, x: 0, y: 0, vx: (dx / dist) * v, vy: (dy / dist) * v - 1.2, rot: 0, vr: (rand() - 0.5) * 0.35, ph: rand() * 6 };
  });
  const POP = 900;
  return () =>
    loop(c, (t, dt) => {
      if (t < POP) {
        wobble(j, t, POP);
        return true;
      }
      j.jig.style.opacity = '0';
      layer.setAttribute('opacity', String(1 - prog(t, POP + 380, 420)));
      const τ = t - POP;
      for (const k of chunks) {
        k.vy += 0.0065 * dt;
        k.x += k.vx * dt;
        k.y += k.vy * dt;
        k.rot += k.vr * dt;
        const s = 1 + 0.22 * Math.exp(-τ / 260) * Math.sin(τ / 42 + k.ph); // still jiggling as it flies
        k.g.setAttribute('transform', `translate(${k.cx + k.x} ${k.cy + k.y}) rotate(${k.rot}) scale(${s} ${1 / s}) translate(${-k.cx} ${-k.cy})`);
      }
      fadeGround(c, t, POP);
      return t < POP + 820;
    });
};

// =====================================================================================================
// DiPartures: the drawing. The top of the head opens like a box and shapes and symbols come out.
// =====================================================================================================

export const CUT = 320; // the lid line, just above the ear (drawing units)
export const HINGE_L = 252;
export const HINGE_R = 782;
export const MID = 515;
export const VIEW = { x: 90, y: 40, w: 800, h: 1420 }; // a bust: head to mid-chest, so the head reads at this size

// Symbols drawn on a 24-unit square, centred on 0,0. Stroked unless marked filled.
export const SYMBOLS: { d: string; fill?: boolean }[] = [
  { d: 'M0 -10 L2.9 -3.1 L10 -3.1 L4.3 1.6 L6.2 9 L0 4.8 L-6.2 9 L-4.3 1.6 L-10 -3.1 L-2.9 -3.1 Z' }, // star
  { d: 'M9 0 A9 9 0 1 1 -9 0 A9 9 0 1 1 9 0' }, // circle
  { d: 'M0 -9 L9 7.5 L-9 7.5 Z' }, // triangle
  { d: 'M-7.5 -7.5 H7.5 V7.5 H-7.5 Z' }, // square
  { d: 'M0 -9 V9 M-9 0 H9' }, // plus
  { d: 'M0 9 C -12 0 -10 -10 -4 -9 C -1.5 -8.6 0 -6 0 -4 C 0 -6 1.5 -8.6 4 -9 C 10 -10 12 0 0 9 Z' }, // heart
  { d: 'M-10 2 C -7 -6 -3 -6 0 0 C 3 6 7 6 10 -2' }, // squiggle
  { d: 'M0 0 C 2 -2 5 0 3 3 C 1 6 -5 5 -5 0 C -5 -6 3 -9 7 -4 C 10 0 9 7 3 9' }, // spiral
  { d: 'M2 -11 L-6 2 L0 2 L-2 11 L6 -2 L0 -2 Z' }, // lightning
  { d: 'M-6 7 a3.2 2.6 -20 1 0 6.4 0 a3.2 2.6 -20 1 0 -6.4 0 M0.4 6.5 V-9 L7 -6' }, // note
  { d: 'M-5 -5 C -5 -11 5 -11 5 -5 C 5 -1 0 -1 0 3 M0 8.6 V9' }, // ?
  { d: 'M0 -10 V3 M0 8.6 V9' }, // !
  { d: 'M4 -9 A9.5 9.5 0 1 0 4 9 A7 7 0 1 1 4 -9 Z' }, // moon
  { d: 'M0 -10 C 5 -3 8 1 8 4 A8 8 0 0 1 -8 4 C -8 1 -5 -3 0 -10 Z' }, // drop
  { d: 'M0 -9 V9 M-7.8 -4.5 L7.8 4.5 M-7.8 4.5 L7.8 -4.5' }, // asterisk
  { d: 'M-10 3 L-5 -3 L0 3 L5 -3 L10 3' }, // zigzag
  { d: 'M-5 -5 a5 5 0 1 0 0.1 0 M5 5 a2 2 0 1 0 0.1 0' }, // dot pair
  { d: 'M-9 4 L-3 -6 L3 4 L9 -6' }, // peaks (running / hills)
];

export interface Fig {
  svg: SVGSVGElement;
  whole: SVGGElement;
  lid: SVGGElement;
  flapL: SVGGElement;
  flapR: SVGGElement;
  lidEdges: SVGElement[];
  rim: SVGLineElement;
}

export function figure(c: Cover, flaps: boolean): Fig {
  const svg = c.art.querySelector('svg')!;
  const id = `wr${++uid}`;
  svg.setAttribute('viewBox', `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`);
  svg.setAttribute('overflow', 'visible');
  const drawing = [...svg.children];
  const defs = el('defs', {}, svg);
  const src = el('g', { id: `${id}-fig` }, defs);
  src.append(...drawing);
  const clip = (name: string, x: number, y: number, w: number, h: number) => {
    const cp = el('clipPath', { id: `${id}-${name}` }, defs);
    el('rect', { x, y, width: w, height: h }, cp);
    return `url(#${id}-${name})`;
  };
  const line = (x1: number, x2: number, parent: Element) =>
    el('line', { x1, y1: CUT, x2, y2: CUT, stroke: '#000', 'stroke-width': 13, 'stroke-linecap': 'round', opacity: 0 }, parent);
  const whole = el('g', {}, svg);
  const body = el('g', { 'clip-path': clip('body', 0, CUT, 1000, VIEW.y + VIEW.h - CUT) }, whole); // cut at the bust line, so nothing hangs below the frame
  el('use', { href: `#${id}-fig` }, body);
  const rim = line(HINGE_L, HINGE_R, whole);
  const piece = (name: string, x: number, w: number, x1: number, x2: number) => {
    const g = el('g', {}, whole);
    const inner = el('g', { 'clip-path': clip(name, x, 0, w, CUT) }, g);
    el('use', { href: `#${id}-fig` }, inner);
    return { g, edge: line(x1, x2, g) };
  };
  if (flaps) {
    const l = piece('fl', 0, MID, HINGE_L, MID);
    const r = piece('fr', MID, 1000, MID, HINGE_R);
    return { svg, whole, lid: l.g, flapL: l.g, flapR: r.g, lidEdges: [l.edge, r.edge], rim };
  }
  const l = piece('lid', 0, 1000, HINGE_L, HINGE_R);
  return { svg, whole, lid: l.g, flapL: l.g, flapR: l.g, lidEdges: [l.edge], rim };
}

/** The figure and its frame fade together */
export function fadeFigure(c: Cover, f: Fig, o: number) {
  f.whole.setAttribute('opacity', String(o));
  const frame = c.art.closest<HTMLElement>('.wr-frame');
  if (frame) frame.style.opacity = String(o);
}

/** Drawing units → stage pixels */
export function toStage(c: Cover, x: number, y: number) {
  const a = c.art.getBoundingClientRect();
  const s = c.stage.getBoundingClientRect();
  return { x: a.left - s.left + ((x - VIEW.x) / VIEW.w) * a.width, y: a.top - s.top + ((y - VIEW.y) / VIEW.h) * a.height, k: a.width / VIEW.w };
}

export interface Bit { g: SVGGElement; x: number; y: number; vx: number; vy: number; rot: number; vr: number; size: number; born: number; ph: number }

/** A layer of confetti symbols over the stage. */
export function confetti(c: Cover, red: number, seed: number) {
  const layer = el('svg', { class: 'wr-confetti', 'aria-hidden': 'true' }, c.stage);
  const rand = rng(seed);
  const bits: Bit[] = [];
  return {
    rand,
    bits,
    add(x: number, y: number, vx: number, vy: number, born: number, size = 12 + rand() * 8) {
      const sym = SYMBOLS[Math.floor(rand() * SYMBOLS.length)];
      const colour = rand() < red ? 'var(--color-red)' : 'var(--color-ink)';
      const filled = rand() < 0.3 && sym.d.endsWith('Z');
      const g = el('g', { opacity: 0 }, layer);
      el('path', { d: sym.d, fill: filled ? colour : 'none', stroke: colour, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'vector-effect': 'non-scaling-stroke' }, g);
      bits.push({ g, x, y, vx, vy, rot: rand() * 360, vr: (rand() - 0.5) * 0.7, size, born, ph: rand() * 6 });
    },
    /** gravity in px/ms², drag per ms, flutter = paper-like sideways sway */
    step(t: number, dt: number, g: number, drag: number, flutter = 0, life = 1400, grow = 120) {
      let alive = 0;
      for (const b of bits) {
        if (t < b.born) continue;
        const age = t - b.born;
        b.vy += g * dt;
        b.vx *= drag ** dt;
        b.vy *= drag ** dt;
        b.x += (b.vx + flutter * Math.sin(age / 140 + b.ph)) * dt;
        b.y += b.vy * dt;
        b.rot += b.vr * dt;
        const s = (b.size / 24) * outBack(prog(age, 0, grow));
        b.g.setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${b.rot}) scale(${s})`);
        const o = 1 - prog(age, life - 350, 350);
        b.g.setAttribute('opacity', String(o));
        if (o > 0) alive++;
      }
      return alive;
    },
  };
}

export const hingeL = (deg: number) => `rotate(${deg} ${HINGE_L} ${CUT})`;
export const hingeR = (deg: number) => `rotate(${deg} ${HINGE_R} ${CUT})`;
export const rattle = (t: number, from: number, to: number, amp: number) => amp * prog(t, from, to - from) * Math.sin((t / 1000) * 2 * Math.PI * 15);
export const showEdges = (f: Fig, t: number, t0: number) => {
  const o = String(prog(t, t0, 60));
  f.rim.setAttribute('opacity', o);
  f.lidEdges.forEach((e) => e.setAttribute('opacity', o));
};

/** 1 · Lid: something rattles inside, the top of the head swings open on its ear-side hinge and a fountain of symbols comes out. */
export const figLid: Fx = (c) => {
  const f = figure(c, false);
  return () => {
    const cf = confetti(c, 0, 21);
    let spawned = false;
    return loop(c, (t, dt) => {
      const OPEN = 340;
      const open = -128 * outBack(prog(t, OPEN, 420), 1.4);
      f.lid.setAttribute('transform', hingeL(t < OPEN ? rattle(t, 60, OPEN, 5) : open));
      showEdges(f, t, OPEN);
      if (!spawned && t >= OPEN + 60) {
        spawned = true;
        const o = toStage(c, MID, CUT);
        for (let i = 0; i < 44; i++) {
          const a = rad(-90 + (cf.rand() - 0.5) * 70);
          const v = 0.26 + cf.rand() * 0.3;
          cf.add(o.x + (cf.rand() - 0.5) * 300 * o.k, o.y, Math.cos(a) * v, Math.sin(a) * v, OPEN + 60 + i * 8);
        }
      }
      const alive = cf.step(t, dt, 0.0011, 0.9995, 0, 1500);
      fadeFigure(c, f, 1 - prog(t, 1050, 350));
      fadeGround(c, t, 900);
      return !spawned || alive > 0 || t < 1500;
    });
  };
};

