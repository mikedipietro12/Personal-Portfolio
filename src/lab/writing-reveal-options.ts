// Writing reveal taste test (lab only, never shipped): the options that weren't picked, kept to compare in the lab.
// Built from the same helpers as the homepage's picks (src/scripts/writing-reveal-fx.ts).

import {
  type Bead,
  CUT,
  type Fx,
  MID,
  VIEW,
  beads,
  confetti,
  el,
  fadeFigure,
  fadeGround,
  figure,
  gooFilter,
  hingeL,
  hingeR,
  inCubic,
  inOut,
  jelly,
  loop,
  orbit,
  outBack,
  outCubic,
  place,
  prog,
  rad,
  rattle,
  rng,
  showEdges,
  toStage,
  wobble,
} from '../scripts/writing-reveal-fx';

/** 2 · Unzip: the ring turns, then every other squiggle parts from its neighbours: one set spins out and away, the other spins in to nothing. */
export const genesUnzip: Fx = (c) => () => {
  const { C, list } = beads(c);
  const rand = rng(7);
  const jit = list.map(() => 0.8 + rand() * 0.4);
  const SPLIT = 780;
  return loop(c, (t) => {
    const θ = 210 * inOut(prog(t, 0, 980));
    const k = prog(t, SPLIT, 620);
    const e = k * k * (3 - 2 * k);
    list.forEach((b, i) => {
      const extra = b.odd ? 110 * e : -160 * e;
      const radial = b.odd ? 1 + 1.25 * e * jit[i] : 1 - 0.9 * e * jit[i];
      const [x, y] = orbit(b, C, θ + extra, radial);
      place(b, x, y, θ + extra, b.odd ? 1 + 0.35 * e : 1 - 0.6 * e);
      b.el.style.opacity = String(1 - prog(t, SPLIT + 220, 400 * jit[i]));
    });
    fadeGround(c, t, SPLIT + 60);
    return t < SPLIT + 760;
  });
};


/** 3 · Unspool: the ring spins like a reel; it breaks at the bottom and pays out as a straight strand, off to the left. */
export const genesUnspool: Fx = (c) => () => {
  const { C, list } = beads(c);
  const CUT = 640;
  const EXIT = 180; // the bottom of the ring
  let θ = 0;
  let θcut = -1;
  const exitAt = new Map<Bead, number>();
  return loop(c, (t, dt) => {
    const ω = 0.06 + 0.6 * Math.min(1, t / 760) ** 2;
    θ += ω * dt;
    if (t >= CUT && θcut < 0) {
      θcut = θ;
      for (const b of list) exitAt.set(b, θcut + ((((EXIT - b.a - θcut) % 360) + 360) % 360));
    }
    for (const b of list) {
      const θe = exitAt.get(b);
      if (θe !== undefined && θ >= θe) {
        // paid out: it keeps the ring's pace, so the strand keeps the ring's spacing
        const [x0, y0] = orbit(b, C, θe);
        place(b, x0 - rad(θ - θe) * b.r, y0, θe);
      } else {
        const [x, y] = orbit(b, C, θ);
        place(b, x, y, θ);
      }
    }
    if (θcut >= 0) fadeGround(c, t, CUT);
    return θcut < 0 || θ < θcut + 360 + 170;
  });
};


/** 4 · Snap: the ring turns, settles with a shudder, then snaps at the top and falls off both sides like a broken necklace. */
export const genesSnap: Fx = (c) => () => {
  const { C, list } = beads(c);
  const rand = rng(11);
  const TURN = 140;
  const SNAP = 860;
  const st = list.map((b) => {
    const φ = (b.a + TURN) % 360;
    const d = Math.min(φ, 360 - φ);
    return { b, tr: SNAP + d * 2.4, free: false, x: 0, y: 0, vx: 0, vy: 0, rot: TURN, vr: (rand() - 0.5) * 0.5, side: φ < 180 ? 1 : -1 };
  });
  return loop(c, (t, dt) => {
    const θ = TURN * outBack(prog(t, 0, 760), 2.2);
    for (const s of st) {
      if (!s.free && t >= s.tr) {
        [s.x, s.y] = orbit(s.b, C, TURN);
        s.vx = s.b.ux * 0.6 + s.side * (0.2 + rand() * 0.5);
        s.vy = -0.4 - rand() * 0.6;
        s.free = true;
      }
      if (s.free) {
        s.vy += 0.0075 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.vr * dt;
        place(s.b, s.x, s.y, s.rot);
        s.b.el.style.opacity = String(1 - prog(t, s.tr + 500, 380));
      } else {
        const [x, y] = orbit(s.b, C, θ);
        place(s.b, x, y, θ);
      }
    }
    fadeGround(c, t, SNAP + 120);
    return t < SNAP + 432 + 900;
  });
};


/** 2 · Splash: it wobbles, then bursts into hundreds of drops of its own colours that merge and pull apart as they spray out. */
export const shySplash: Fx = (c) => {
  const j = jelly(c);
  const rand = rng(9);
  const im = new Image();
  im.src = j.src;
  const ready = im.decode().catch(() => undefined);
  gooFilter(j.defs, `${j.id}-pxgoo`, 5, 'px');
  const POP = 900;
  return async () => {
    await ready;
    let canvas: HTMLCanvasElement | null = null;
    let ctx: CanvasRenderingContext2D | null = null;
    let M = 0;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    type Drop = { x: number; y: number; vx: number; vy: number; r: number; col: string };
    const drops: Drop[] = [];
    await loop(c, (t, dt) => {
      if (t < POP) {
        wobble(j, t, POP);
        return true;
      }
      if (!canvas) {
        // Sample the picture as it sits on screen, then swap it for drops
        const sr = c.stage.getBoundingClientRect();
        const ar = c.art.getBoundingClientRect();
        M = Math.max(sr.width, sr.height);
        canvas = document.createElement('canvas');
        canvas.className = 'wr-canvas';
        canvas.width = (sr.width + 2 * M) * dpr;
        canvas.height = (sr.height + 2 * M) * dpr;
        Object.assign(canvas.style, { left: `${-M}px`, top: `${-M}px`, width: `${sr.width + 2 * M}px`, height: `${sr.height + 2 * M}px`, filter: `url(#${j.id}-pxgoo)` });
        c.stage.append(canvas);
        ctx = canvas.getContext('2d')!;
        ctx.scale(dpr, dpr);
        const w = Math.round(ar.width), h = Math.round(ar.height);
        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const o = off.getContext('2d', { willReadFrequently: true })!;
        o.drawImage(im, 0, 0, w, h);
        const px = o.getImageData(0, 0, w, h).data;
        const step = 7;
        const ox = ar.left - sr.left + M, oy = ar.top - sr.top + M;
        const Px = ox + (j.P.x / j.W) * w, Py = oy + (j.P.y / j.H) * h;
        const maxD = Math.hypot(w, h) / 2;
        for (let y = step / 2; y < h; y += step)
          for (let x = step / 2; x < w; x += step) {
            const i = (Math.floor(y) * w + Math.floor(x)) * 4;
            if (px[i + 3] < 120) continue;
            const X = ox + x, Y = oy + y;
            const dx = X - Px, dy = Y - Py, d = Math.hypot(dx, dy) || 1;
            const v = 0.06 + 0.42 * (d / maxD) ** 0.8 + rand() * 0.1;
            drops.push({ x: X, y: Y, vx: (dx / d) * v + (rand() - 0.5) * 0.05, vy: (dy / d) * v - 0.12, r: step * (0.7 + rand() * 0.45), col: `rgb(${px[i]} ${px[i + 1]} ${px[i + 2]})` });
          }
        j.jig.style.opacity = '0';
      }
      const τ = t - POP;
      const shrink = 1 - 0.65 * prog(τ, 250, 600);
      ctx!.clearRect(0, 0, canvas.width, canvas.height);
      for (const d of drops) {
        d.vy += 0.0011 * dt;
        d.vx *= 0.999 ** dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        ctx!.fillStyle = d.col;
        ctx!.beginPath();
        ctx!.arc(d.x, d.y, d.r * shrink, 0, Math.PI * 2);
        ctx!.fill();
      }
      canvas.style.opacity = String(1 - prog(τ, 480, 420));
      fadeGround(c, t, POP);
      return τ < 920;
    });
  };
};


/** 3 · Inflate & pop: it swells and rounds off like a balloon being filled, the skin snaps away, and jelly drops burst out. */
export const shyInflate: Fx = (c) => {
  const j = jelly(c);
  const rand = rng(3);
  const { blur } = gooFilter(j.defs, `${j.id}-inflate`, 0);
  j.wrap.setAttribute('filter', `url(#${j.id}-inflate)`);
  gooFilter(j.defs, `${j.id}-drops`, 7);
  const layer = el('g', { filter: `url(#${j.id}-drops)` }, j.fx);
  const palette = ['#f2737c', '#ef6f78', '#7d7a99', '#9f94d4', '#f4b6f1', '#7f9cf1', '#13a084', '#e9858a'];
  const drops = Array.from({ length: 34 }, (_, i) => {
    const big = i < 18;
    const a = rand() * Math.PI * 2;
    const spread = rand() ** 0.6;
    const x = j.P.x + Math.cos(a) * spread * j.W * 0.32;
    const y = j.P.y + Math.sin(a) * spread * j.H * 0.36;
    const v = (big ? 1.2 : 1.8) + rand() * 1.8;
    const r = big ? 26 + rand() * 30 : 7 + rand() * 9;
    const e = el('ellipse', { cx: 0, cy: 0, rx: r, ry: r, fill: palette[Math.floor(rand() * palette.length)], opacity: 0 }, layer);
    return { e, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.4, r };
  });
  const POP = 880;
  return () =>
    loop(c, (t, dt) => {
      if (t < POP) {
        const k = outCubic(prog(t, 0, POP));
        const s = 1 + 0.2 * k + 0.025 * k * Math.sin((t / 1000) * 2 * Math.PI * 6);
        j.jig.setAttribute('transform', `translate(${j.P.x} ${j.P.y}) scale(${s} ${s * (1 - 0.03 * k)}) translate(${-j.P.x} ${-j.P.y})`);
        blur.setAttribute('stdDeviation', String(26 * k)); // the limbs fatten and round off
        j.disp.setAttribute('scale', String(30 * k));
        j.off.setAttribute('dx', String(t * 0.08));
        return true;
      }
      const τ = t - POP;
      // the skin snaps back to nothing
      const snap = prog(τ, 0, 150);
      const s = 1.22 * (1 - inCubic(snap));
      j.jig.setAttribute('transform', `translate(${j.P.x} ${j.P.y}) scale(${s}) translate(${-j.P.x} ${-j.P.y})`);
      j.jig.style.opacity = String(1 - snap);
      for (const d of drops) {
        d.vy += 0.0085 * dt;
        d.vx *= 0.998 ** dt;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        const sp = Math.hypot(d.vx, d.vy);
        const stretch = 1 + Math.min(0.7, sp * 0.16);
        d.e.setAttribute('transform', `translate(${d.x} ${d.y}) rotate(${(Math.atan2(d.vy, d.vx) * 180) / Math.PI})`);
        d.e.setAttribute('rx', String(d.r * stretch * (1 - 0.4 * prog(τ, 300, 500))));
        d.e.setAttribute('ry', String((d.r / stretch) * (1 - 0.4 * prog(τ, 300, 500))));
        d.e.setAttribute('opacity', String(1 - prog(τ, 420, 420)));
      }
      fadeGround(c, t, POP);
      return τ < 860;
    });
};


/** 4 · Tear: it wobbles, then a hole tears open in the middle and races outward, pushing what's left into blobs. */
export const shyTear: Fx = (c) => {
  const j = jelly(c);
  const mask = el('mask', { id: `${j.id}-m`, maskUnits: 'userSpaceOnUse', x: -j.W * 2, y: -j.H * 2, width: j.W * 5, height: j.H * 5 }, j.defs);
  el('rect', { x: -j.W * 2, y: -j.H * 2, width: j.W * 5, height: j.H * 5, fill: '#fff' }, mask);
  const hole = el('path', { d: '', fill: '#000' }, mask);
  gooFilter(j.defs, `${j.id}-goo`, 12);
  const TEAR = 760;
  const maxR = Math.hypot(j.W, j.H) * 0.9;
  return () =>
    loop(c, (t) => {
      if (t < TEAR) {
        wobble(j, t, TEAR);
        return true;
      }
      if (!j.masked.hasAttribute('mask')) {
        j.masked.setAttribute('mask', `url(#${j.id}-m)`);
        j.wrap.setAttribute('filter', `url(#${j.id}-goo)`);
      }
      const τ = t - TEAR;
      const R = maxR * (τ / 700) ** 1.7;
      let d = '';
      const N = 56;
      for (let i = 0; i <= N; i++) {
        const a = (i / N) * Math.PI * 2;
        const r = R * (1 + 0.24 * Math.sin(3 * a + τ / 110) + 0.13 * Math.sin(5 * a - τ / 80 + 1) + 0.08 * Math.sin(11 * a + 2));
        d += `${i ? 'L' : 'M'}${j.P.x + Math.cos(a) * r} ${j.P.y + Math.sin(a) * r}`;
      }
      hole.setAttribute('d', `${d}Z`);
      // the material is pushed outward as the hole opens, still rippling
      const s = 1 + 0.5 * prog(τ, 0, 700) ** 2;
      j.jig.setAttribute('transform', `translate(${j.P.x} ${j.P.y}) scale(${s}) translate(${-j.P.x} ${-j.P.y})`);
      j.disp.setAttribute('scale', String(70 + 60 * prog(τ, 0, 600)));
      j.off.setAttribute('dx', String(t * 0.08));
      j.jig.style.opacity = String(1 - prog(τ, 420, 320));
      fadeGround(c, t, TEAR + 120);
      return τ < 760;
    });
};


/** 2 · Flaps: the head opens like a cardboard box, two flaps folding outward, and paper confetti shoots up and flutters down. */
export const figFlaps: Fx = (c) => {
  const f = figure(c, true);
  return () => {
    const cf = confetti(c, 0.3, 33);
    let spawned = false;
    return loop(c, (t, dt) => {
      const OPEN = 320;
      const r = t < OPEN ? rattle(t, 60, OPEN, 4) : 0;
      f.flapL.setAttribute('transform', hingeL(r - 118 * outBack(prog(t, OPEN, 440), 1.2)));
      f.flapR.setAttribute('transform', hingeR(-r + 118 * outBack(prog(t, OPEN + 70, 440), 1.2)));
      showEdges(f, t, OPEN);
      if (!spawned && t >= OPEN + 120) {
        spawned = true;
        const o = toStage(c, MID, CUT);
        for (let i = 0; i < 48; i++) {
          const a = rad(-90 + (cf.rand() - 0.5) * 80);
          const v = 0.3 + cf.rand() * 0.28;
          cf.add(o.x + (cf.rand() - 0.5) * 30, o.y, Math.cos(a) * v, Math.sin(a) * v, OPEN + 120 + i * 7);
        }
      }
      const alive = cf.step(t, dt, 0.0008, 0.9982, 0.07, 1700);
      fadeFigure(c, f, 1 - prog(t, 1000, 380));
      fadeGround(c, t, 950);
      return !spawned || alive > 0 || t < 1500;
    });
  };
};


/** 3 · Pop-up: the figure squashes down, the lid launches off the top like a jack-in-the-box and symbols burst out every way. */
export const figPop: Fx = (c) => {
  const f = figure(c, false);
  return () => {
    const cf = confetti(c, 0.25, 45);
    let spawned = false;
    return loop(c, (t, dt) => {
      const LAUNCH = 400;
      // squash from the feet, then spring back past and settle
      const sy = t < LAUNCH ? 1 - 0.09 * inOut(prog(t, 0, LAUNCH)) : 1 + 0.1 * Math.exp(-(t - LAUNCH) / 130) * Math.sin((t - LAUNCH) / 38 + 0.2) - 0.09 * Math.exp(-(t - LAUNCH) / 40);
      f.whole.setAttribute('transform', `translate(0 ${VIEW.y + VIEW.h}) scale(1 ${sy}) translate(0 ${-(VIEW.y + VIEW.h)})`);
      const k = prog(t, LAUNCH, 700);
      f.lid.setAttribute('transform', t < LAUNCH ? hingeL(rattle(t, 80, LAUNCH, 6)) : `translate(${120 * k} ${-1900 * outCubic(k)}) rotate(${260 * k} ${MID} ${CUT - 120})`);
      showEdges(f, t, LAUNCH);
      if (!spawned && t >= LAUNCH + 20) {
        spawned = true;
        const o = toStage(c, MID, CUT);
        for (let i = 0; i < 56; i++) {
          const a = cf.rand() * Math.PI * 2;
          const v = 0.22 + cf.rand() * 0.5;
          cf.add(o.x, o.y, Math.cos(a) * v, Math.sin(a) * v - 0.18, LAUNCH + 20 + i * 3);
        }
      }
      const alive = cf.step(t, dt, 0.0012, 0.9985, 0, 1400, 90);
      fadeFigure(c, f, 1 - prog(t, 950, 350));
      fadeGround(c, t, 760);
      return !spawned || alive > 0 || t < 1400;
    });
  };
};


/** 4 · Stream: the lid lifts slowly and the symbols drift out one at a time, rising like thoughts, while he sinks away. Ink only. */
export const figStream: Fx = (c) => {
  const f = figure(c, false);
  return () => {
    const cf = confetti(c, 0, 57);
    let next = 0;
    const N = 18;
    return loop(c, (t, dt) => {
      f.lid.setAttribute('transform', hingeR(104 * inOut(prog(t, 120, 560))));
      showEdges(f, t, 120);
      const START = 420;
      while (next < N && t >= START + next * 70) {
        const o = toStage(c, MID + (cf.rand() - 0.5) * 300, CUT);
        cf.add(o.x, o.y, (cf.rand() - 0.5) * 0.05, -0.07 - cf.rand() * 0.06, START + next * 70, 13 + cf.rand() * 5);
        next++;
      }
      const alive = cf.step(t, dt, -0.00002, 1, 0.03, 1100, 260);
      const sink = inCubic(prog(t, 900, 700));
      f.whole.setAttribute('transform', `translate(0 ${VIEW.h * 0.55 * sink})`);
      fadeFigure(c, f, 1 - prog(t, 1100, 500));
      fadeGround(c, t, 950, 320);
      return next < N || alive > 0;
    });
  };
};

