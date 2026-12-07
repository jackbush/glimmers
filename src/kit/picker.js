// A picker for one select param at the bottom of the screen, in the round buttons' faint white
// look (the layout's --disc-* variables), for sketches on a dark page. Where every option fits
// across the screen it's a segmented lozenge with all of them; where they don't (phones, or many
// options), one lozenge with the current option and arrows either side that go round and round. It stays when Space hides the other buttons. Sketches skip
// building it in captures.
//
// Its param is `onPage`: saved, but not a setting, so the pane's changes, Reset and Copy leave it
// alone. sync() follows it when something else sets it (a preset).

const CARET_LEFT = 'M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z';
const CARET_RIGHT = 'M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z';

// Phones: the same width at which the pane becomes a bottom sheet (SketchLayout.astro).
const CSS = `
.choices {
  position: fixed; left: 0; bottom: max(14px, env(safe-area-inset-bottom)); z-index: 3; width: 100%;
  display: flex; justify-content: center; pointer-events: none;
  transition: width .28s var(--ease), opacity .2s, visibility .2s;
}
body[data-ui="on"][data-pane="open"] .choices { width: calc(100% - var(--pane-right)); }
.choices > div {
  display: flex; align-items: center; height: var(--disc-size); border-radius: calc(var(--disc-size) / 2);
  background: var(--disc-light); opacity: var(--disc-opacity); pointer-events: auto; transition: opacity .2s;
}
.choices > div:focus-within { opacity: 1; }
.choices button {
  height: 100%; border: 0; border-radius: calc(var(--disc-size) / 2); background: none; color: var(--ink-dim);
  font: 11px/1 var(--mono); letter-spacing: .04em; cursor: pointer; transition: background .2s;
}
.choices button:focus-visible { outline: 1px solid var(--ink-dim); outline-offset: -4px; }
.choices-all button { padding: 0 16px; }
.choices-all button[aria-pressed="true"] { background: var(--disc-light-on); color: var(--ink); }
.choices-one { width: 200px; }
.choices-one span { flex: 1; text-align: center; font: 11px/1 var(--mono); letter-spacing: .04em; color: var(--ink); user-select: none; }
.choices-one button { width: var(--disc-size); padding: 10px; color: var(--ink); }
.choices-one button:active { background: var(--disc-light-on); }
.choices-one svg { width: 100%; height: 100%; display: block; }
@media (hover: hover) {
  .choices > div:hover { opacity: 1; }
  .choices button:hover { background: var(--disc-light); color: var(--ink); }
  .choices-all button[aria-pressed="true"]:hover { background: var(--disc-light-on); }
}
.choices[data-fit="all"] .choices-one, .choices[data-fit="one"] .choices-all { display: none; }
@media (max-width: 699px) {
  /* The open pane is a sheet over the lower half, so the picker steps aside. */
  body[data-ui="on"][data-pane="open"] .choices { opacity: 0; visibility: hidden; }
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
 * @param {import('./types').Param} param a select param with `onPage: true`
 * @param {import('./types').SketchContext['set']} set
 */
export function createPicker(canvas, param, set) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  const options = /** @type {string[]} */ (param.options);
  const bar = document.createElement('div');
  bar.className = 'choices';
  const all = document.createElement('div');
  all.className = 'choices-all';
  all.setAttribute('role', 'group');
  all.setAttribute('aria-label', param.label);
  const segments = options.map((name) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.addEventListener('click', () => set(param, name));
    all.appendChild(b);
    return b;
  });

  const one = document.createElement('div');
  one.className = 'choices-one';
  one.setAttribute('role', 'group');
  one.setAttribute('aria-label', param.label);
  const name = document.createElement('span');
  name.setAttribute('aria-live', 'polite');
  /** Step through the options, round and round. */
  const step = (by) => set(param, options[(options.indexOf(String(param.value)) + by + options.length) % options.length]);
  const arrow = (label, d, by) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.appendChild(caret(d));
    b.addEventListener('click', () => step(by));
    return b;
  };
  one.append(arrow(`Previous ${param.label.toLowerCase()}`, CARET_LEFT, -1), name, arrow(`Next ${param.label.toLowerCase()}`, CARET_RIGHT, 1));
  bar.append(all, one);
  canvas.after(bar);

  // Every option across, if they fit in the bar with a margin either side; otherwise one at a time.
  // The bar's width follows the window and the pane, and showing one or the other doesn't change it.
  const fit = () => {
    bar.dataset.fit = 'all';
    bar.dataset.fit = all.scrollWidth <= bar.clientWidth - 28 ? 'all' : 'one';
  };
  new ResizeObserver(fit).observe(bar);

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
