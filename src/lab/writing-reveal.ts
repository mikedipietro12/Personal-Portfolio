// Writing reveal taste test (lab only, never shipped).
// The homepage plays GENES 1 · INS(oev)IDE 1 · DiPartures 1 once per visit (src/scripts/writing-reveal.ts). This lab
// reuses that same machinery to compare all four options per section, as often as you like.
//
// Picker: 4 options per section. Replay re-arms the covers and opens the panel again. Speed: 1×, 1.5× (the homepage
// pace), 2×, 4× slower. "Hold open" keeps the panel open; turn it off to try a real first hover. "Reduced" previews
// the reduced-motion crossfade. Keys: R = replay.

import * as picks from '../scripts/writing-reveal-fx';
import * as others from './writing-reveal-options';

const fx = { ...picks, ...others };
import { writingReveal } from '../scripts/writing-reveal';

const effects = {
  genes: [
    { name: 'Centrifuge', fx: fx.genesCentrifuge },
    { name: 'Unzip', fx: fx.genesUnzip },
    { name: 'Unspool', fx: fx.genesUnspool },
    { name: 'Snap', fx: fx.genesSnap },
  ],
  insoevide: [
    { name: 'Jello chunks', fx: fx.shyChunks },
    { name: 'Splash', fx: fx.shySplash },
    { name: 'Inflate & pop', fx: fx.shyInflate },
    { name: 'Tear', fx: fx.shyTear },
  ],
  departures: [
    { name: 'Lid', fx: fx.figLid },
    { name: 'Flaps', fx: fx.figFlaps },
    { name: 'Pop-up', fx: fx.figPop },
    { name: 'Stream', fx: fx.figStream },
  ],
};
type Kind = keyof typeof effects;
const kinds = Object.keys(effects) as Kind[];

const plaque = document.querySelector<HTMLElement>('[data-plaque]');
const panel = document.querySelector<HTMLElement>('.panel[data-panel="writing"]');

if (plaque && panel) {
  const reveal = writingReveal(panel);
  const params = new URLSearchParams(location.search);
  const option = (v: string | null) => (Number(v) >= 1 && Number(v) <= 4 ? Number(v) : 1);
  const choice = Object.fromEntries(kinds.map((k) => [k, option(params.get(k))])) as Record<Kind, number>;
  const speeds = [1, 1.5, 2, 4];
  let slow = speeds.includes(Number(params.get('speed'))) ? Number(params.get('speed')) : 1.5;
  let hold = params.get('hold') !== '0';
  let forceReduced = false;
  const mediaReduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  let armed = false;
  let replaying = false;
  let generation = 0;

  const openWriting = () => panel.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  const closePlaque = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  const isOpen = () => plaque.dataset.open === 'writing';

  async function arm() {
    const mine = ++generation;
    armed = false;
    const ok = await reveal.mount((slug) => (slug in effects ? effects[slug as Kind][choice[slug as Kind] - 1].fx : undefined), slow);
    if (mine !== generation || !ok) return;
    armed = true;
    if (hold) openWriting();
    if (isOpen()) play();
  }

  function play() {
    armed = false;
    const reduced = forceReduced || mediaReduced.matches;
    void reveal.play(reduced, slow);
  }

  function replay() {
    replaying = true;
    armed = false;
    generation++;
    reveal.unmount();
    const wasOpen = isOpen();
    if (wasOpen) closePlaque();
    window.setTimeout(() => {
      replaying = false;
      void arm();
    }, wasOpen ? 480 : 60); // let the drawer close first, so the replay is a real first open
  }

  new MutationObserver(() => {
    if (isOpen() && armed) play();
    if (hold && !replaying && !isOpen()) window.setTimeout(() => hold && !replaying && !isOpen() && openWriting(), 200);
  }).observe(plaque, { attributes: true, attributeFilter: ['data-open'] });

  // ---------- the picker ----------
  const sync = () => {
    document.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) => {
      const [kind, n] = b.dataset.pick!.split(':') as [Kind, string];
      b.setAttribute('aria-pressed', String(choice[kind] === Number(n)));
    });
    document.querySelectorAll<HTMLElement>('[data-name]').forEach((n) => {
      const kind = n.dataset.name as Kind;
      n.textContent = effects[kind][choice[kind] - 1].name;
    });
    document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === slow)));
    document.querySelector('[data-hold]')?.setAttribute('aria-pressed', String(hold));
    document.querySelector('[data-reduced]')?.setAttribute('aria-pressed', String(forceReduced));
    const q = new URLSearchParams(Object.fromEntries(kinds.map((k) => [k, String(choice[k])])));
    q.set('speed', String(slow));
    if (!hold) q.set('hold', '0');
    history.replaceState(null, '', `?${q}`);
  };

  document.querySelectorAll<HTMLButtonElement>('[data-pick]').forEach((b) =>
    b.addEventListener('click', () => {
      const [kind, n] = b.dataset.pick!.split(':') as [Kind, string];
      choice[kind] = Number(n);
      sync();
      replay();
    }),
  );
  document.querySelector('[data-replay]')?.addEventListener('click', replay);
  document.querySelectorAll<HTMLButtonElement>('[data-speed]').forEach((b) =>
    b.addEventListener('click', () => {
      slow = Number(b.dataset.speed);
      sync();
      replay();
    }),
  );
  document.querySelector('[data-reduced]')?.addEventListener('click', () => {
    forceReduced = !forceReduced;
    sync();
    replay();
  });
  document.querySelector('[data-hold]')?.addEventListener('click', () => {
    hold = !hold;
    sync();
    replay();
    if (!hold) window.setTimeout(closePlaque, 520);
  });
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'r' || e.key === 'R') && !e.metaKey && !e.ctrlKey && !e.altKey) replay();
  });

  sync();
  void arm();
}
