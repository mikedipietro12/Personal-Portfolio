// Placeholder artwork for the art-table taste test (lab only, never shipped).
// Each work gets one seeded composition; its process pieces (thumbnails, sketch, linework, flats) and its final are
// all drawn from that same composition, so a stack reads like a real progression from rough to finished.

export type Stage = 'final' | 'thumbs' | 'sketch' | 'lines' | 'flats' | 'study';
export interface Palette { bg: string; a: string; b: string; c: string; dark: string }

const PAPER = '#f4f2ee';
const PENCIL = '#8d8d8d';
const INK = '#161616';

export function hash(text: string): number {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

export function rng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Fill = keyof Palette;
type Shape =
  | { t: 'rect'; x: number; y: number; w: number; h: number; f: Fill }
  | { t: 'circle'; x: number; y: number; r: number; f: Fill }
  | { t: 'poly'; pts: [number, number][]; f: Fill };

/** A simple landscape-ish composition: a sun, a hill line, a ground band and a few upright blocks. */
function compose(seed: number, W: number, H: number): Shape[] {
  const r = rng(seed);
  const shapes: Shape[] = [];
  const horizon = H * (0.5 + r() * 0.15);
  shapes.push({ t: 'circle', x: W * (0.2 + r() * 0.6), y: H * (0.16 + r() * 0.18), r: Math.min(W, H) * (0.1 + r() * 0.08), f: 'b' });
  const pts: [number, number][] = [[0, H]];
  const steps = 4 + Math.floor(r() * 3);
  for (let i = 0; i <= steps; i++) pts.push([(W * i) / steps, horizon - r() * H * 0.18]);
  pts.push([W, H]);
  shapes.push({ t: 'poly', pts, f: 'a' });
  const ground = horizon + H * 0.12;
  shapes.push({ t: 'rect', x: 0, y: ground, w: W, h: H - ground, f: 'c' });
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const w = W * (0.06 + r() * 0.1);
    const h = H * (0.1 + r() * 0.22);
    shapes.push({ t: 'rect', x: W * (0.1 + r() * 0.8) - w / 2, y: ground - h, w, h, f: 'dark' });
  }
  return shapes;
}

const n1 = (v: number) => v.toFixed(1);

function shapeSvg(s: Shape, attrs: string, jx = 0, jy = 0): string {
  if (s.t === 'rect') return `<rect x="${n1(s.x + jx)}" y="${n1(s.y + jy)}" width="${n1(s.w)}" height="${n1(s.h)}" ${attrs}/>`;
  if (s.t === 'circle') return `<circle cx="${n1(s.x + jx)}" cy="${n1(s.y + jy)}" r="${n1(s.r)}" ${attrs}/>`;
  return `<polygon points="${s.pts.map(([x, y]) => `${n1(x + jx)},${n1(y + jy)}`).join(' ')}" ${attrs}/>`;
}

function pencil(shapes: Shape[], r: () => number, width: number, wobble: number): string {
  let out = '';
  for (const s of shapes) {
    for (let pass = 0; pass < 2; pass++) {
      out += shapeSvg(s, `fill="none" stroke="${PENCIL}" stroke-width="${width}" stroke-opacity="${pass ? 0.5 : 0.85}" stroke-linejoin="round"`,
        (r() * 2 - 1) * wobble, (r() * 2 - 1) * wobble);
    }
  }
  return out;
}

/** An SVG string for one piece of a work. */
export function artSvg(stage: Stage, seed: number, aspect: number, p: Palette): string {
  const W = 800;
  const H = Math.round(W / aspect);
  const shapes = compose(seed, W, H);
  const r = rng(seed + stage.length * 977);
  let body = '';

  switch (stage) {
    case 'final': {
      const id = `dots-${seed}`;
      body += `<defs><pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="2.6" fill="${p.dark}" fill-opacity="0.22"/></pattern></defs>`;
      body += `<rect width="${W}" height="${H}" fill="${p.bg}"/>`;
      body += shapes.map((s) => shapeSvg(s, `fill="${p[s.f]}"`)).join('');
      const ground = shapes.find((s) => s.t === 'rect' && s.f === 'c');
      if (ground) body += shapeSvg(ground, `fill="url(#${id})"`);
      body += shapes.filter((s) => s.f === 'dark').map((s) => shapeSvg(s, `fill="none" stroke="${p.bg}" stroke-width="3"`, 6, 6)).join('');
      break;
    }
    case 'flats': {
      body += `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      body += shapes.map((s) => shapeSvg(s, `fill="${p[s.f]}"`)).join('');
      // colour notes in the corner
      (['a', 'b', 'c', 'dark'] as Fill[]).forEach((f, i) => {
        body += `<rect x="${24 + i * 34}" y="24" width="26" height="26" fill="${p[f]}" stroke="${INK}" stroke-width="2"/>`;
      });
      break;
    }
    case 'study': {
      body += `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      body += shapes.map((s) => shapeSvg(s, `fill="${p[s.f]}" fill-opacity="0.75"`, (r() * 2 - 1) * 14, (r() * 2 - 1) * 14)).join('');
      break;
    }
    case 'lines': {
      body += `<rect width="${W}" height="${H}" fill="#fbfaf8"/>`;
      body += shapes.map((s) => shapeSvg(s, `fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"`)).join('');
      // a little hatching under the blocks
      for (const s of shapes.filter((x) => x.f === 'dark')) {
        if (s.t !== 'rect') continue;
        for (let k = 12; k < s.h; k += 14) {
          body += `<line x1="${n1(s.x)}" y1="${n1(s.y + k)}" x2="${n1(s.x + s.w)}" y2="${n1(s.y + k - 10)}" stroke="${INK}" stroke-width="1.5"/>`;
        }
      }
      break;
    }
    case 'sketch': {
      body += `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      // construction lines: thirds
      for (const f of [1 / 3, 2 / 3]) {
        body += `<line x1="${n1(W * f)}" y1="0" x2="${n1(W * f)}" y2="${H}" stroke="${PENCIL}" stroke-opacity="0.35" stroke-width="1.5"/>`;
        body += `<line x1="0" y1="${n1(H * f)}" x2="${W}" y2="${n1(H * f)}" stroke="${PENCIL}" stroke-opacity="0.35" stroke-width="1.5"/>`;
      }
      body += pencil(shapes, r, 3, 9);
      break;
    }
    case 'thumbs': {
      body += `<rect width="${W}" height="${H}" fill="${PAPER}"/>`;
      const cols = aspect >= 1.4 ? 2 : aspect < 0.85 ? 2 : 3;
      const rows = aspect >= 1.4 ? 2 : aspect < 0.85 ? 3 : 2;
      const m = 40;
      const cellW = (W - m * (cols + 1)) / cols;
      const cellH = (H - m * (rows + 1)) / rows;
      const fw = Math.min(cellW, cellH * aspect);
      const fh = fw / aspect;
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const x = m + col * (cellW + m) + (cellW - fw) / 2;
          const y = m + row * (cellH + m) + (cellH - fh) / 2;
          const mini = compose(seed + (row * cols + col) * 13, W, H);
          body += `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(fw)}" height="${n1(fh)}" fill="none" stroke="${PENCIL}" stroke-width="2.5"/>`;
          body += `<svg x="${n1(x)}" y="${n1(y)}" width="${n1(fw)}" height="${n1(fh)}" viewBox="0 0 ${W} ${H}">${pencil(mini, r, 9, 16)}</svg>`;
        }
      }
      break;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" aria-hidden="true" focusable="false">${body}</svg>`;
}
