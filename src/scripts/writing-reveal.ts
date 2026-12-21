/**
 * Writing reveal: the first time a visitor opens the Writing panel in a visit, each section starts under a picture
 * (template[data-cover] in WritingPreview.astro, by section slug) that is destroyed to show the section underneath.
 * The sections' contents wait, hidden, until every picture has gone, then fade in left to right.
 *
 * - Once per visit (sessionStorage). Later opens, and later pages in the same tab, show the sections straight away.
 * - Pace: --pace-writing-reveal in tokens.css. Reduced motion: each picture crossfades away quickly.
 * - Never in the way: covers take no clicks; keyboard focus inside the panel ends the show at once, so a focused link
 *   is never invisible; covers that aren't ready before the first open are simply skipped. No JS = no covers.
 * - The animations are in writing-reveal-fx.ts. The lab (/lab/writing-reveal) reuses `writingReveal` to compare options.
 */
import { buildCover, figLid, genesCentrifuge, shyChunks, type Cover, type Fx, type Run } from './writing-reveal-fx';

/** The picks, by section slug (writingSections in site.ts) */
const PICKS: Record<string, Fx> = { genes: genesCentrifuge, insoevide: shyChunks, departures: figLid };
const SEEN = 'mikecldi:writing-reveal-seen';

export function writingReveal(panel: HTMLElement) {
  const sections = [...panel.querySelectorAll<HTMLElement>('.section[data-section]')];
  let ctrl: AbortController | null = null;
  let covers: { cover: Cover; play: Run }[] = [];
  let ready = false;

  /** Take every cover away and show the contents as a normal open would. */
  function unmount() {
    ctrl?.abort();
    ctrl = null;
    covers.forEach(({ cover }) => cover.el.remove());
    covers = [];
    ready = false;
    sections.forEach((s) => {
      delete s.dataset.covered;
      [...s.children].forEach((child) => {
        child.getAnimations().forEach((a) => a.cancel());
        (child as HTMLElement).style.transition = '';
      });
    });
    delete panel.dataset.veiled;
  }

  /** Build a cover over each section that has a picture and an effect. Resolves true when they are all in place. */
  async function mount(fxFor: (slug: string) => Fx | undefined, slow: number) {
    unmount();
    const c = (ctrl = new AbortController());
    const built = await Promise.all(
      sections.map(async (section) => {
        const slug = section.dataset.section ?? '';
        const fx = fxFor(slug);
        const tpl = panel.querySelector<HTMLTemplateElement>(`template[data-cover="${slug}"]`);
        return fx && tpl ? { section, fx, cover: await buildCover(tpl, slow, c.signal) } : null;
      }),
    ).catch(() => null); // a drawing failed to load: no show, nothing lost
    if (c.signal.aborted || !built) return false;
    covers = built.flatMap((b) => {
      if (!b) return [];
      b.section.dataset.covered = '';
      b.section.prepend(b.cover.el);
      return [{ cover: b.cover, play: b.fx(b.cover) }];
    });
    if (covers.length) panel.dataset.veiled = '';
    ready = covers.length > 0;
    return ready;
  }

  /** Destroy the covers left to right as the drawer finishes opening; then the contents fade in. */
  function play(reduced: boolean, slow: number) {
    if (!ready || !ctrl) return Promise.resolve();
    ready = false;
    const signal = ctrl.signal;
    const done = covers.map(
      ({ cover, play }, i) =>
        new Promise<void>((resolve) => {
          window.setTimeout(async () => {
            if (signal.aborted) return resolve();
            if (reduced) await cover.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220 * slow, easing: 'ease', fill: 'forwards' }).finished.catch(() => {});
            else await play();
            if (!signal.aborted) cover.el.remove();
            resolve();
          }, (reduced ? 120 + i * 60 : 330 + i * 170) * slow);
        }),
    );
    return Promise.all(done).then(() => {
      if (!signal.aborted) reveal(reduced, slow);
    });
  }

  /** Every cover has gone: the contents fade in, compartment by compartment. */
  function reveal(reduced: boolean, slow: number) {
    sections.forEach((s, i) => {
      delete s.dataset.covered;
      [...s.children].forEach((child, j) => {
        (child as HTMLElement).style.transition = 'none'; // this fade stands in for the panel's own rise-in
        child.animate(
          reduced ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, translate: '0 0.4rem' }, { opacity: 1, translate: '0 0' }],
          { duration: 420 * slow, delay: (reduced ? 0 : i * 110 + j * 60) * slow, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'backwards' },
        );
      });
    });
    delete panel.dataset.veiled;
  }

  return { mount, play, unmount };
}

// ---------- the homepage ----------
const plaque = document.querySelector<HTMLElement>('[data-plaque]');
const panel = document.querySelector<HTMLElement>('.panel[data-panel="writing"]');
if (plaque && panel && !document.querySelector('[data-writing-reveal-lab]') && !seen()) start(plaque, panel);

function seen() {
  try {
    return sessionStorage.getItem(SEEN) === '1';
  } catch {
    return false; // storage blocked: then it plays once per page load
  }
}
function markSeen() {
  try {
    sessionStorage.setItem(SEEN, '1');
  } catch {
    /* storage blocked */
  }
}

async function start(plaque: HTMLElement, panel: HTMLElement) {
  const reveal = writingReveal(panel);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pace = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pace-writing-reveal')) || 1;
  const isOpen = () => plaque.dataset.open === 'writing';

  // Build after the page has settled. If Writing is already open by then, leave it alone (try again next visit).
  await new Promise((r) => ('requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 1200 }) : setTimeout(r, 300)));
  if (isOpen() || !(await reveal.mount((slug) => PICKS[slug], pace)) || isOpen()) {
    reveal.unmount();
    return;
  }

  const watch = new MutationObserver(() => {
    if (!isOpen()) return;
    watch.disconnect();
    markSeen();
    void reveal.play(reduce.matches, reduce.matches ? 1 : pace);
  });
  watch.observe(plaque, { attributes: true, attributeFilter: ['data-open'] });

  // Keyboard: focus inside the panel ends the show at once (this runs before the open is seen above)
  panel.addEventListener('focusin', (e) => {
    if (!(e.target as Element).matches(':focus-visible')) return;
    watch.disconnect();
    markSeen();
    reveal.unmount();
  });
  // Back from Substack mid-show (bfcache): the plaque resets closed, so the covers go too
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && seen()) reveal.unmount();
  });
}
