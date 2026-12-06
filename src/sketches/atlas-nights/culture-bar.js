// Atlas Nights — the sky culture picker at the bottom of the screen, in the round buttons' look
// (the layout's --disc-* variables): their faint white one, as it sits on the black ridge. Wide screens get a segmented lozenge with every culture;
// phones get one lozenge with the current culture and arrows either side that go round and round.
// It stays when Space hides the other buttons, and isn't drawn in captures.
//
// It sets Sky culture through the kit, as the pane would, so the choice is saved and counts as a
// change; sync() follows the param when something else changes it (Reset, a preset).

const CARET_LEFT = 'M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z';
const CARET_RIGHT = 'M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z';

// Phones: the same width at which the pane becomes a bottom sheet (SketchLayout.astro).
const CSS = `
.cultures {
  position: fixed; left: 0; bottom: max(14px, env(safe-area-inset-bottom)); z-index: 3; width: 100%;
  display: flex; justify-content: center; pointer-events: none;
  transition: width .28s var(--ease), opacity .2s, visibility .2s;
}
body[data-ui="on"][data-pane="open"] .cultures { width: calc(100% - var(--pane-right)); }
.cultures > div {
  display: flex; align-items: center; height: var(--disc-size); border-radius: calc(var(--disc-size) / 2);
  background: var(--disc-light); opacity: var(--disc-opacity); pointer-events: auto; transition: opacity .2s;
}
.cultures > div:focus-within { opacity: 1; }
.cultures button {
  height: 100%; border: 0; border-radius: calc(var(--disc-size) / 2); background: none; color: var(--ink-dim);
  font: 11px/1 var(--mono); letter-spacing: .04em; cursor: pointer; transition: background .2s;
}
.cultures button:focus-visible { outline: 1px solid var(--ink-dim); outline-offset: -4px; }
.cultures-all button { padding: 0 16px; }
.cultures-all button[aria-pressed="true"] { background: var(--disc-light-on); color: var(--ink); }
.cultures-one { width: 200px; }
.cultures-one span { flex: 1; text-align: center; font: 11px/1 var(--mono); letter-spacing: .04em; color: var(--ink); user-select: none; }
.cultures-one button { width: var(--disc-size); padding: 10px; color: var(--ink); }
.cultures-one button:active { background: var(--disc-light-on); }
.cultures-one svg { width: 100%; height: 100%; display: block; }
@media (hover: hover) {
  .cultures > div:hover { opacity: 1; }
  .cultures button:hover { background: var(--disc-light); color: var(--ink); }
  .cultures-all button[aria-pressed="true"]:hover { background: var(--disc-light-on); }
}
@media (min-width: 700px) { .cultures-one { display: none !important; } }
@media (max-width: 699px) {
  .cultures-all { display: none !important; }
  /* The open pane is a sheet over the lower half, so the picker steps aside. */
  body[data-ui="on"][data-pane="open"] .cultures { opacity: 0; visibility: hidden; }
}
`;

function caret(d) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 256 256');
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  svg.appendChild(path);
  return svg;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {import('../../kit/types').Param} param Sky culture
 * @param {import('../../kit/types').SketchContext['set']} set
 */
export function createCultureBar(canvas, param, set) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const options = /** @type {string[]} */ (param.options);
  const bar = document.createElement('div');
  bar.className = 'cultures';
  const all = document.createElement('div');
  all.className = 'cultures-all';
  all.setAttribute('role', 'group');
  all.setAttribute('aria-label', 'Sky culture');
  const segments = options.map((name) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.addEventListener('click', () => set(param, name));
    all.appendChild(b);
    return b;
  });

  const one = document.createElement('div');
  one.className = 'cultures-one';
  one.setAttribute('role', 'group');
  one.setAttribute('aria-label', 'Sky culture');
  const name = document.createElement('span');
  name.setAttribute('aria-live', 'polite');
  /** Step through the cultures, round and round. */
  const step = (by) => set(param, options[(options.indexOf(String(param.value)) + by + options.length) % options.length]);
  const arrow = (label, d, by) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.appendChild(caret(d));
    b.addEventListener('click', () => step(by));
    return b;
  };
  one.append(arrow('Previous sky culture', CARET_LEFT, -1), name, arrow('Next sky culture', CARET_RIGHT, 1));
  bar.append(all, one);
  canvas.after(bar);

  // The arrow keys step too, unless they're moving a control in the pane.
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const t = e.target;
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || (t instanceof Element && t.closest('#panel, input, select, textarea'))) return;
    e.preventDefault();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });

  let shown = '';
  return {
    /** Follow the param. Called every frame; touches the DOM only when it has changed. */
    sync() {
      if (param.value === shown) return;
      shown = String(param.value);
      name.textContent = shown;
      for (let i = 0; i < segments.length; i++) segments[i].setAttribute('aria-pressed', String(options[i] === shown));
    },
  };
}
