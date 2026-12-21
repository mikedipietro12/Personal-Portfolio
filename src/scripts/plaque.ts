/**
 * The plaque: open on intent, settle instantly, click to grow through.
 *
 * - Fine pointer: hover opens; moving off the open panel onto the wall closes it. Onto another panel opens that one;
 *   onto the red slab keeps it open (nothing moves under the pointer) until the pointer leaves the slab.
 * - Keyboard: focus inside a panel opens it; Esc closes.
 * - Touch, or the stacked layout: first tap opens, tapping the title again closes, Enter → goes through.
 * - Click (unmodified) on an open panel: the panel grows to fill the screen, then navigates in the same tab.
 *   SOEV instead: its four season rectangles slide into place on a sketch of the SOEV homepage.
 *   Cmd/Ctrl/Shift/Alt/middle clicks are left alone (new tab, no animation). No JS = plain links.
 * - Contact: a small red tab hangs under the plaque while the red slab is hovered or focused (CSS). On a wide touch
 *   screen a tap on the slab shows it (data-contact) and a tap elsewhere hides it. Clicking it grows into /contact.
 */

const plaque = document.querySelector<HTMLElement>('[data-plaque]');
if (plaque) initPlaque(plaque);

function initPlaque(plaque: HTMLElement) {
  const panels = Array.from(plaque.querySelectorAll<HTMLElement>('[data-panel]'));
  const coarse = window.matchMedia('(hover: none), (pointer: coarse)');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  let current: HTMLElement | null = null;
  let closeTimer: number | undefined;
  let suppressFocusOpen = false;
  let pointerFocus = false; // focus caused by a tap or click: let the click handler decide
  let going = false;
  const preconnected = new Set<string>();

  const isStacked = () => getComputedStyle(plaque).flexDirection === 'column';
  const touchLike = () => coarse.matches || isStacked();
  const linkOf = (panel: HTMLElement | null) => panel?.querySelector<HTMLAnchorElement>('.panel-link') ?? null;
  const center = plaque.querySelector<HTMLElement>('.memory-center');
  const hideContact = () => center?.removeAttribute('data-contact');

  function open(panel: HTMLElement) {
    window.clearTimeout(closeTimer);
    if (current === panel) return;
    hideContact();
    if (current) {
      delete current.dataset.open;
      linkOf(current)?.setAttribute('aria-expanded', 'false');
    }
    current = panel;
    panel.dataset.open = '';
    plaque.dataset.open = panel.dataset.panel ?? '';
    linkOf(panel)?.setAttribute('aria-expanded', 'true');
    preconnect(panel.dataset.href);
  }

  function close() {
    window.clearTimeout(closeTimer);
    if (!current) return;
    delete current.dataset.open;
    linkOf(current)?.setAttribute('aria-expanded', 'false');
    current = null;
    delete plaque.dataset.open;
  }

  function preconnect(href?: string) {
    if (!href) return;
    let origin: string;
    try {
      origin = new URL(href, location.href).origin;
    } catch {
      return;
    }
    if (origin === location.origin || preconnected.has(origin)) return;
    preconnected.add(origin);
    const link = document.createElement('link');
    link.rel = 'preconnect';
    link.href = origin;
    document.head.append(link);
  }

  // ---------- intent ----------
  for (const panel of panels) {
    panel.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch' || isStacked()) return;
      open(panel);
    });

    panel.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch' || isStacked() || current !== panel) return;
      // Short grace period: crossing the gap to a neighbouring panel opens that one instead.
      // If a keyboard user is working in a panel, go back to that one rather than closing.
      scheduleClose();
    });

    panel.addEventListener('pointerdown', () => {
      pointerFocus = true;
      window.setTimeout(() => (pointerFocus = false), 600);
    });

    panel.addEventListener('focusin', () => {
      if (suppressFocusOpen || pointerFocus) return;
      open(panel);
    });

    panel.addEventListener('click', (e) => onClick(e, panel));
  }

  /**
   * Close the open panel after a short grace period. The pointer resting on the red slab keeps the layout as it is:
   * closing then would slide the slab (and its neighbours) out from under the pointer, which lands on a panel and
   * opens it again, over and over, as a flicker. The panel closes once the pointer leaves the slab for the wall.
   */
  function scheduleClose() {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (center?.matches(':hover')) return;
      const kb = keyboardPanel();
      if (kb) open(kb);
      else close();
    }, 120);
  }

  center?.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'touch' || isStacked() || !current) return;
    scheduleClose(); // crossing straight into a panel opens that one instead (its pointerenter cancels this)
  });

  /** The panel holding keyboard focus (focus-visible), if any. */
  function keyboardPanel(): HTMLElement | null {
    const a = document.activeElement;
    if (!a || !plaque.contains(a) || !a.matches(':focus-visible')) return null;
    return a.closest<HTMLElement>('[data-panel]');
  }

  plaque.addEventListener('focusout', (e) => {
    const next = e.relatedTarget as Node | null;
    if (!next || !plaque.contains(next)) {
      // A tap or click inside a panel can move focus to the page (e.g. tapping a SOEV rectangle):
      // that is not leaving, so let the click handler decide.
      if (pointerFocus) return;
      // Only close for keyboard moves; a mouse still hovering keeps its panel.
      if (!plaque.matches(':hover') || touchLike()) close();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !current) return;
    const link = linkOf(current);
    const focusWasInside = current.contains(document.activeElement);
    close();
    if (focusWasInside && link) {
      // Keep focus on the panel's title without reopening it.
      suppressFocusOpen = true;
      link.focus();
      suppressFocusOpen = false;
    }
  });

  // ---------- contact ----------
  // Wide touch screens have no hover: a tap on the slab shows the plate under it, another tap (or one elsewhere) hides it.
  center?.addEventListener('click', (e) => {
    if (!coarse.matches || isStacked() || (e.target as Element).closest('.contact')) return;
    close();
    center.toggleAttribute('data-contact');
  });
  document.addEventListener('pointerdown', (e) => {
    if (center?.hasAttribute('data-contact') && !center.contains(e.target as Node)) hideContact();
  });
  for (const wrap of document.querySelectorAll<HTMLElement>('[data-door="contact"]')) {
    const link = wrap.querySelector<HTMLAnchorElement>('.contact-plate');
    link?.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      growThrough(wrap, link.href, link);
    });
  }

  // ---------- click ----------
  function onClick(e: MouseEvent, panel: HTMLElement) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const a = (e.target as Element).closest('a');
    const isTitle = !!a?.classList.contains('panel-link');
    const isOpen = current === panel;

    if (!isOpen) {
      // Touch / stack: the first tap only opens. Desktop: hover has usually opened it already,
      // so a click on a closed panel (e.g. hover skipped) goes straight through.
      if (touchLike()) {
        e.preventDefault();
        open(panel);
        return;
      }
      open(panel);
    } else if (touchLike() && isTitle) {
      // Tapping the title of an open panel closes it again (accordion).
      e.preventDefault();
      close();
      return;
    }

    // Where are we going? A link inside the preview goes to itself; the title goes to the panel's href.
    const target = a && !isTitle ? a.getAttribute('href') : panel.dataset.href;
    if (!target || target.startsWith('#')) {
      if (isTitle) e.preventDefault(); // panel with nowhere to go yet (e.g. no Substack): just stay open
      return;
    }
    e.preventDefault();
    growThrough(panel, (a && !isTitle ? a.href : new URL(target, location.href).href), a && !isTitle ? a : null);
  }

  // ---------- the door ----------
  function cssMs(name: string, fallback: number) {
    // The CSS minifier may rewrite 500ms as .5s, so handle both units.
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    const n = parseFloat(v);
    if (!Number.isFinite(n)) return fallback;
    return v.endsWith('ms') ? n : v.endsWith('s') ? n * 1000 : n;
  }

  function growThrough(panel: HTMLElement, href: string, link: HTMLAnchorElement | null = null) {
    if (going) return;
    going = true;

    // A link with its own door art (a Design & Art column) grows from itself, into its own page.
    const ownArt = link?.parentElement?.querySelector<HTMLTemplateElement>(':scope > template[data-door-art]') ?? null;
    const box = ownArt ? link! : (panel.querySelector<HTMLElement>('.box') ?? panel);
    const r = box.getBoundingClientRect();
    const door = document.createElement('div');
    door.className = `door door--${panel.dataset.panel ?? panel.dataset.door}`;
    door.setAttribute('aria-hidden', 'true');

    const art = ownArt ?? panel.querySelector<HTMLTemplateElement>('template[data-door-art]');
    if (art) {
      door.append(art.content.cloneNode(true));
    } else {
      const frame = document.createElement('div');
      frame.className = 'door-frame';
      const title = document.createElement('span');
      title.className = 'caps-title';
      title.textContent = panel.dataset.title ?? '';
      frame.append(title);
      door.append(frame);
    }
    document.body.append(door);

    const sliding = panel.dataset.panel === 'soev' && !reduce.matches;
    const duration = sliding ? cssMs('--dur-slide', 750) : cssMs('--dur-grow', 500);
    // A door with a message to read (template[data-hold]) stays up a moment before leaving
    const hold = art?.hasAttribute('data-hold') ? cssMs('--hold-door-message', 1600) : 0;
    let left = false;
    const go = () => {
      if (left) return;
      left = true;
      window.location.assign(href);
    };
    const fallback = window.setTimeout(go, duration + hold + 300); // navigation is guaranteed

    let anim: Animation;
    if (sliding) {
      anim = slideIntoPlace(panel, door, duration);
    } else if (reduce.matches) {
      anim = door.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: 'linear', fill: 'forwards' });
    } else {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      anim = door.animate(
        [
          { clipPath: `inset(${r.top}px ${vw - r.right}px ${vh - r.bottom}px ${r.left}px)` },
          { clipPath: 'inset(0px 0px 0px 0px)' },
        ],
        { duration, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
      );
    }
    anim.finished
      .then(() => {
        window.clearTimeout(fallback);
        window.setTimeout(go, hold);
      })
      .catch(go);
  }

  /**
   * SOEV: each season rectangle in the panel flies to its tile on the full-screen homepage sketch
   * (FLIP: start at the panel's rectangle, end at the tile), while the sketch's sky and nav fade in.
   * Returns the longest animation, so the caller navigates when it ends.
   */
  function slideIntoPlace(panel: HTMLElement, door: HTMLElement, duration: number): Animation {
    const from = Array.from(panel.querySelectorAll<HTMLElement>('.soev-block'));
    const to = Array.from(door.querySelectorAll<HTMLElement>('.soev-photo'));
    const ease = 'cubic-bezier(0.65, 0, 0.35, 1)'; // even in-out, so the slide reads as a slide
    panel.dataset.going = ''; // hide the originals while their copies fly
    to.forEach((tile, i) => {
      const a = from[i]?.getBoundingClientRect();
      if (!a) return;
      const b = tile.getBoundingClientRect();
      tile.style.transformOrigin = '0 0';
      tile.animate(
        [
          { transform: `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width}, ${a.height / b.height})` },
          { transform: 'none' },
        ],
        { duration: duration * 0.8, easing: ease, fill: 'both' },
      );
    });
    door.querySelectorAll<HTMLElement>('.soev-chrome').forEach((el) =>
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: duration * 0.4, delay: duration * 0.55, fill: 'both' }),
    );
    const bg = door.querySelector<HTMLElement>('.soev-bg') ?? door;
    return bg.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: duration * 0.6,
      delay: duration * 0.4,
      easing: 'ease-out',
      fill: 'both',
    });
  }

  // Back button (bfcache): return to a clean, closed plaque.
  window.addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    document.querySelectorAll('.door').forEach((d) => d.remove());
    panels.forEach((p) => delete p.dataset.going);
    going = false;
    close();
    hideContact();
  });
}
