// Design & Art placeholders taste test (lab only, never shipped).
// Holds the Design & Art panel open on the real plaque and slots the chosen option into its two columns.
// Keys 1–4 switch options; "Hold open" keeps the panel open while you use the switcher (turn it off to try the hover).

const panel = document.querySelector<HTMLElement>('.panel[data-panel="design"]');
const plaque = document.querySelector<HTMLElement>('[data-plaque]');
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-option]')];
const holdButton = document.querySelector<HTMLButtonElement>('[data-hold]');

if (panel && plaque && holdButton) {
  const columns = [...panel.querySelectorAll<HTMLElement>('.path')];
  let hold = true;

  const openDesign = () => panel.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));

  function apply(option: string) {
    columns.forEach((col, i) => {
      col.querySelector('.ph')?.remove();
      const tpl = document.querySelector<HTMLTemplateElement>(`template[data-ph="${option}-${i === 0 ? 'design' : 'art'}"]`);
      if (tpl) col.insertBefore(tpl.content.cloneNode(true), col.querySelector('.path-go'));
    });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.option === option)));
    history.replaceState(null, '', `?option=${option}`);
    if (hold) openDesign();
  }

  // Keep it open: whenever the plaque closes or opens another panel, put Design & Art back
  new MutationObserver(() => {
    if (hold && plaque.dataset.open !== 'design') window.setTimeout(() => hold && openDesign(), 200);
  }).observe(plaque, { attributes: true, attributeFilter: ['data-open'] });

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.option!)));
  holdButton.addEventListener('click', () => {
    hold = !hold;
    holdButton.setAttribute('aria-pressed', String(hold));
    if (hold) openDesign();
  });
  document.addEventListener('keydown', (e) => {
    const n = Number(e.key);
    if (n >= 1 && n <= buttons.length && !e.metaKey && !e.ctrlKey) apply(buttons[n - 1].dataset.option!);
  });

  apply(new URLSearchParams(location.search).get('option') ?? 'miniature');
}
