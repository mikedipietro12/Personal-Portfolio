// Plaque on a wall taste test (lab only, never shipped).
// "Homepage" shows the real plaque as built (pale paint, white acrylic, no mount, soft light).
// Sets data-* attributes on <html> that PlaqueWallLab.astro's styles dress the real plaque with, adds the four pieces of
// hardware to the plate, and can hold a panel open. State lives in the URL, so a look can be shared or reloaded.
// Keys: 1–5 presets, H hides the switcher (for a clean look or a screenshot).

type Key = 'wall' | 'plate' | 'mount' | 'light' | 'slab' | 'open';
type State = Record<Key, string>;

const PRESETS: Record<string, Partial<State>> = {
  today: { wall: 'off' },
  film: { wall: 'steel', plate: 'aluminium', mount: 'screws', light: 'soft', slab: 'proud' },
  gallery: { wall: 'plaster', plate: 'acrylic', mount: 'standoffs', light: 'soft', slab: 'flush' },
  spotlit: { wall: 'charcoal', plate: 'aluminium', mount: 'standoffs', light: 'spot', slab: 'proud' },
  quiet: { wall: 'pale', plate: 'matte', mount: 'none', light: 'soft', slab: 'flush' },
};
const KEYS: Key[] = ['wall', 'plate', 'mount', 'light', 'slab', 'open'];

const root = document.documentElement;
const plaque = document.querySelector<HTMLElement>('[data-plaque]');
const switcher = document.querySelector<HTMLElement>('[data-lab-switch]');
const presetButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-preset]')];
const optionButtons = [...document.querySelectorAll<HTMLButtonElement>('[data-key]')];
const mixButton = document.querySelector<HTMLButtonElement>('[data-mix]');
const mixRows = document.querySelector<HTMLElement>('[data-mix-rows]');
const hideButton = document.querySelector<HTMLButtonElement>('[data-hide]');

if (plaque && switcher && mixButton && mixRows && hideButton) {
  // Hardware: one piece in each corner of the plate, each screw turned a different way
  (['tl', 'tr', 'bl', 'br'] as const).forEach((corner, i) => {
    const hw = document.createElement('span');
    hw.className = `wall-hw wall-hw--${corner}`;
    hw.setAttribute('aria-hidden', 'true');
    hw.style.setProperty('--rot', `${[14, 71, 38, 103][i]}deg`);
    plaque.append(hw);
  });

  const params = new URLSearchParams(location.search);
  const state: State = { ...(PRESETS.film as State), open: 'none' };
  const fromUrl = params.get('preset');
  if (fromUrl && PRESETS[fromUrl]) Object.assign(state, PRESETS[fromUrl]);
  KEYS.forEach((k) => { const v = params.get(k); if (v) state[k] = v; });

  const panelOf = (id: string) => plaque.querySelector<HTMLElement>(`.panel[data-panel="${id}"]`);
  const openHeld = () => {
    if (state.open === 'none') return;
    panelOf(state.open)?.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
  };

  function render() {
    const mounted = state.wall !== 'off';
    root.toggleAttribute('data-mounted', mounted);
    (['wall', 'plate', 'mount', 'light', 'slab'] as const).forEach((k) => {
      if (mounted) root.dataset[k] = state[k];
      else delete root.dataset[k];
    });

    optionButtons.forEach((b) => {
      const on = b.dataset.key === 'open' || mounted ? state[b.dataset.key as Key] === b.dataset.value : false;
      b.setAttribute('aria-pressed', String(on));
    });
    const matching = Object.entries(PRESETS).find(([, p]) =>
      (Object.keys(p) as Key[]).every((k) => state[k] === p[k]),
    )?.[0];
    presetButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === matching)));

    const q = new URLSearchParams();
    if (matching && Object.keys(PRESETS[matching]).length === 5) q.set('preset', matching);
    else if (!mounted) q.set('preset', 'today');
    else (['wall', 'plate', 'mount', 'light', 'slab'] as const).forEach((k) => q.set(k, state[k]));
    if (state.open !== 'none') q.set('open', state.open);
    document.querySelectorAll<HTMLInputElement>('[data-size]').forEach((input) => q.set(input.dataset.size!, input.value));
    history.replaceState(null, '', `?${q}`);

    openHeld();
  }

  function preset(name: string) {
    if (!PRESETS[name]) return;
    Object.assign(state, PRESETS[name]);
    render();
  }

  presetButtons.forEach((b) => b.addEventListener('click', () => preset(b.dataset.preset!)));
  optionButtons.forEach((b) =>
    b.addEventListener('click', () => {
      const key = b.dataset.key as Key;
      // Changing a material while on the flat version puts the plaque back on a wall first
      if (key !== 'open' && state.wall === 'off') Object.assign(state, PRESETS.film);
      state[key] = b.dataset.value!;
      render();
    }),
  );
  mixButton.addEventListener('click', () => {
    const show = mixRows.hidden;
    mixRows.hidden = !show;
    mixButton.setAttribute('aria-expanded', String(show));
  });
  const toggleHide = () => switcher.toggleAttribute('data-hidden');
  hideButton.addEventListener('click', toggleHide);
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'h' || e.key === 'H') return toggleHide();
    const n = Number(e.key);
    if (n >= 1 && n <= presetButtons.length) preset(presetButtons[n - 1].dataset.preset!);
  });

  // Holding a panel open: whenever the plaque closes it (pointer leaves, Esc), open it again
  new MutationObserver(() => {
    if (state.open !== 'none' && plaque.dataset.open !== state.open) window.setTimeout(openHeld, 200);
  }).observe(plaque, { attributes: true, attributeFilter: ['data-open'] });

  // Plate size sliders: % of the screen, set on the homepage's own tokens (--plate-w, --plate-h; the plate never goes
  // under 28rem tall). The readout gives the plate's size in pixels at this window size
  const sliders = [...document.querySelectorAll<HTMLInputElement>('[data-size]')];
  const showSize = () => {
    const box = plaque.getBoundingClientRect();
    sliders.forEach((input) => {
      const out = document.querySelector<HTMLOutputElement>(`[data-size-out="${input.dataset.size}"]`);
      const px = Math.round(input.dataset.size === 'w' ? box.width : box.height);
      if (out) out.value = `${input.value}% · ${px}px`;
    });
  };
  const setSize = () => {
    const q = new URLSearchParams(location.search);
    sliders.forEach((input) => {
      root.style.setProperty(input.dataset.size === 'w' ? '--plate-w' : '--plate-h', `${input.value}${input.dataset.size === 'w' ? 'vw' : 'dvh'}`);
      q.set(input.dataset.size!, input.value);
    });
    history.replaceState(null, '', `?${q}`);
    requestAnimationFrame(showSize);
  };
  sliders.forEach((input) => {
    const v = params.get(input.dataset.size!);
    if (v) input.value = v;
    input.addEventListener('input', setSize);
  });
  window.addEventListener('resize', showSize);

  if (params.get('mix') !== null) mixButton.click();
  render();
  setSize();
}
