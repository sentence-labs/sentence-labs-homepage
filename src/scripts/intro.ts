// The opening. A sentence arrives; its own letters travel to spell the company's name; the name
// goes up into the header while its full stop comes down to be the logo's. One continuous move.
const FROM = 'It all begins as a sentence.';
const TO = 'Sentence Labs.';
/** For each letter of TO, the letter of FROM it comes from. */
const SOURCE: Record<number, number> = { 0: 19, 1: 20, 2: 21, 3: 22, 4: 23, 5: 24, 6: 25, 7: 26, 9: 4, 10: 3, 11: 7, 12: 12 };
const ARRIVE = 80, MORPH = 1380, SETTLE = 2480, LANDED = SETTLE + 1080 + 12 * 12;
const ACROSS = 'cubic-bezier(0.7, 0, 0.12, 1)', DOWN = 'cubic-bezier(0.45, 0, 0.05, 1)', OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const root = document.documentElement;
const q = <T extends Element>(s: string) => document.querySelector<T>(s)!;

/** Where each letter of a piece of text sits on screen. */
function letters(el: Element) {
  const node = el.firstChild as Text, range = document.createRange();
  return [...node.data].map((_, i) => { range.setStart(node, i); range.setEnd(node, i + 1); return range.getBoundingClientRect(); });
}
/** The line the letters of an element stand on. */
function baseline(el: Element) {
  const probe = document.createElement('b');
  probe.style.cssText = 'display:inline-block;width:0;height:0';
  el.append(probe);
  const y = probe.getBoundingClientRect().bottom;
  probe.remove();
  return y;
}
const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);

export async function intro(drawLogo: () => void) {
  if (!root.classList.contains('intro')) return;
  const stage = document.createElement('div');
  stage.className = 'intro-stage';
  stage.setAttribute('aria-hidden', 'true');
  stage.innerHTML = `<p class="intro-from">${FROM.slice(0, -1)}<i></i></p><p class="intro-to">${TO.slice(0, -1)}<i></i></p>`;
  const all: Animation[] = [];
  let rate = 1;
  const hurry = () => { rate = 5; all.forEach((a) => a.updatePlaybackRate(rate)); };
  const go = (el: Element, frames: Keyframe[], delay: number, duration: number, easing = OUT) => {
    const a = el.animate(frames, { delay, duration, easing, fill: 'forwards' });
    a.updatePlaybackRate(rate); all.push(a); return a;
  };
  const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const;
  try {
    await Promise.race([document.fonts.load('600 100px "Bricolage Grotesque Variable"', FROM), new Promise((r) => setTimeout(r, 1500))]);
    document.body.append(stage);
    events.forEach((e) => addEventListener(e, hurry, { passive: true }));

    const [from, to] = [q('.intro-from'), q('.intro-to')], h1 = q('h1');
    const a = letters(from), b = letters(to), c = letters(h1);
    const full = size(to), small = size(from) / full, tiny = size(h1) / full;
    // The browser sets small text on whole device pixels, so the letters must land on one too.
    const ground = Math.round(baseline(h1) * devicePixelRatio) / devicePixelRatio;

    /** One letter: across, down and scale move on separate layers, so its path is a curve. */
    const glyph = (char: string, cut?: number) => {
      const x = document.createElement('span'), y = document.createElement('span'), face = document.createElement('span');
      face.textContent = char;
      if (cut) face.style.fontVariationSettings = `'opsz' ${cut}`;
      y.append(face); x.append(y); stage.append(x);
      const own = letters(face)[0], stands = baseline(face);
      return { face, at: (r: DOMRect, s: number) => ({ x: `translateX(${r.left - own.left * s}px)`, y: `translateY(${r.top - own.top * s}px) scale(${s})` }), land: (r: DOMRect, s: number) => ({ x: `translateX(${r.left - own.left * s}px)`, y: `translateY(${ground - stands * s}px) scale(${s})` }), x, y };
    };
    const place = (g: ReturnType<typeof glyph>, r: DOMRect, s: number) => { const p = g.at(r, s); g.x.style.transform = p.x; g.y.style.transform = p.y; return p; };
    const arrive = (face: Element, i: number) => go(face, [{ opacity: 0, transform: 'translateY(0.42em)' }, { opacity: 1, transform: 'none' }], ARRIVE + i * 26, 720);

    // Letters the name doesn't need: they arrive, then sink away.
    const used = new Set(Object.values(SOURCE));
    [...FROM.slice(0, -1)].forEach((char, i) => {
      if (char === ' ' || used.has(i)) return;
      const g = glyph(char); place(g, a[i], small); arrive(g.face, i);
      go(g.face, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(0.3em)' }], MORPH - 60 + i * 9, 420, 'ease-in');
    });
    // Letters that travel. Two of them grow into capitals on the way.
    for (const [key, i] of Object.entries(SOURCE)) {
      const n = Number(key), was = FROM[i], is = TO[n], late = MORPH + n * 24, home = SETTLE + n * 12;
      for (const char of was === is ? [is] : [was, is]) {
        const g = glyph(char), p0 = place(g, a[i], small), p1 = g.at(b[n], 1);
        if (char === was) arrive(g.face, i);
        go(g.x, [{ transform: p0.x }, { transform: p1.x }], late, 1020, ACROSS);
        go(g.y, [{ transform: p0.y }, { transform: p1.y }], late, 1020, DOWN);
        if (n >= 9) { // the second word hops over the first, so no letter crosses another
          const hop = g.x.animate([{ transform: 'translateY(0)', easing: 'cubic-bezier(0.3, 0, 0.3, 1)' }, { transform: `translateY(${-full * 0.86}px)`, offset: 0.42, easing: 'cubic-bezier(0.6, 0, 0.2, 1)' }, { transform: 'translateY(0)' }], { delay: late - 60, duration: 1080, composite: 'add' });
          hop.updatePlaybackRate(rate); all.push(hop);
        }
        if (was !== is) go(g.face, [{ opacity: char === was ? 1 : 0 }, { opacity: char === was ? 0 : 1 }], late + 380, 240, 'linear');
        if (char !== is) continue;
        // For the way up it changes into the small cut of the typeface, the one the header is set in.
        const h = glyph(is, size(h1)), h1st = place(h, b[n], 1), h2nd = h.land(c[n], tiny), p2 = g.land(c[n], tiny);
        for (const [layer, start, end] of [[g, p1, p2], [h, h1st, h2nd]] as const) {
          go(layer.x, [{ transform: start.x }, { transform: end.x }], home, 1080, ACROSS);
          go(layer.y, [{ transform: start.y }, { transform: end.y }], home, 1080, DOWN);
        }
        go(h.face, [{ opacity: 0 }, { opacity: 1 }], home + 260, 200, 'linear');
        go(g.face, [{ opacity: 1 }, { opacity: 0 }], home + 400, 200, 'linear');
        go(h.face, [{ opacity: 1 }, { opacity: 0 }], LANDED + 140, 140, 'linear');
      }
    }
    // The full stop, on its way to being the logo's.
    const logo = q('.logo').getBoundingClientRect(), unit = logo.width / 536, d = 62 * unit;
    const stops = [from, to].map((p) => p.querySelector('i')!.getBoundingClientRect());
    const [dx, dy] = [document.createElement('span'), document.createElement('i')];
    dy.style.cssText = `width:${d}px;height:${d}px`; dx.append(dy); stage.append(dx);
    const spots = [...stops.map((r) => ({ x: r.left, y: r.top, s: r.width / d })), { x: logo.left + 486 * unit - d / 2, y: logo.top + 407 * unit - d / 2, s: 1 }];
    const X = spots.map((s) => `translateX(${s.x}px)`), Y = spots.map((s) => `translateY(${s.y}px) scale(${s.s})`);
    dx.style.transform = X[0]; dy.style.transform = Y[0];
    go(dy, [{ opacity: 0 }, { opacity: 1 }], ARRIVE + 27 * 26, 300);
    go(dx, [{ transform: X[0] }, { transform: X[1] }], MORPH + 300, 1000, ACROSS);
    go(dy, [{ transform: Y[0] }, { transform: Y[1] }], MORPH + 300, 1000, DOWN);
    go(dx, [{ transform: X[1] }, { transform: X[2] }], SETTLE + 120, 1100, ACROSS);
    go(dy, [{ transform: Y[1] }, { transform: Y[2] }], SETTLE + 120, 1100, DOWN);
    root.classList.add('intro-set');

    // The page arrives underneath, while the name is still on its way up.
    const rise = (s: string, delay: number, y = 22) => go(q(s), [{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], delay, 900);
    go(h1, [{ opacity: 0 }, { opacity: 1 }], LANDED, 140, 'linear');
    rise('.line', SETTLE + 760);
    rise('.strip', SETTLE + 860, 40);
    const last = rise('header nav', SETTLE + 760, -10);
    // A silent clock on the logo box, so hurrying along hurries the drawing too.
    await go(q('.logo'), [{ opacity: 0 }, { opacity: 0 }], 0, SETTLE + 420).finished;
    go(q('.logo'), [{ opacity: 1 }, { opacity: 1 }], 0, 1);
    drawLogo();
    q('.logo').getAnimations({ subtree: true }).filter((x) => 'animationName' in x).forEach((x) => { x.updatePlaybackRate(rate); all.push(x); });
    await Promise.all([last.finished, ...all.map((x) => x.finished)]);
  } catch { /* Whatever happens, the page is shown. */ } finally {
    root.classList.remove('intro', 'intro-set');
    all.forEach((x) => x.cancel());
    stage.remove();
    events.forEach((e) => removeEventListener(e, hurry));
  }
}
