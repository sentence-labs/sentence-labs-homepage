// The SL. mark, redrawn in the material of each app. Every function returns the inside of an <svg>
// using VIEW. Pieces that arrive one by one carry class "a" and --i, their place in the order.
// Used by the page and by scripts/generate-assets.mjs, so the share card matches the site.
export const VIEW = '-14 -14 536 454';
const K = '#0a0a0a';

// Centre lines, with real corners (bends) and with square ones.
const bend = (pts, r) => {
  let d = `M${pts[0]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [p, c, n] = [pts[i - 1], pts[i], pts[i + 1]];
    const at = (q) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + ((q[0] - c[0]) / l) * r, c[1] + ((q[1] - c[1]) / l) * r]; };
    d += `L${at(p)}Q${c} ${at(n)}`;
  }
  return d + `L${pts.at(-1)}`;
};
const S = [[286, 30], [30, 30], [30, 138], [170, 138], [170, 393], [30, 393], [30, 290]];
const L = [[262, 114], [262, 393], [400, 393]];
// Round ends reach further than square ones, so the round L stops earlier to clear the full stop.
const SB = bend(S, 38), LB = bend([[262, 114], [262, 393], [384, 393]], 38);
const DOT = [472, 393];

/** Evenly spaced points along a line, with the direction of travel. */
const walk = (pts, step) => {
  const out = []; let left = 0;
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const u = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    let t = left;
    for (; t <= len; t += step) out.push({ x: a[0] + u[0] * t, y: a[1] + u[1] * t, deg: (Math.atan2(u[1], u[0]) * 180) / Math.PI });
    left = t - len;
  }
  return out;
};
const rand = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const f = (n) => Math.round(n * 10) / 10;
const line = (c, w, i = 0) => [SB, LB].map((d) => `<path class="draw" style="--i:${i}" pathLength="1" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
/** The full stop. It lands last. */
const stop = (inner) => `<g class="stop">${inner}</g>`;

export const plain = (c = '#edeae3') =>
  ['M292 30H30V138H170V394H30V284', 'M262 108V394H408'].map((d, i) => `<path class="draw" style="--i:${i * 5}" pathLength="1" d="${d}" fill="none" stroke="${c}" stroke-width="60"/>`).join('')
  + stop(`<circle cx="${DOT[0]}" cy="${DOT[1]}" r="31" fill="${c}"/>`);

export const noodle = () => {
  const onion = [[92, 24], [198, 38], [36, 88], [120, 144], [176, 214], [164, 322], [82, 386], [256, 178], [268, 300], [326, 398]];
  return line('#ffd98f', 64) + line(K, 43) + line('#ffebbd', 38, 2) + line(K, 17) + line('#fbc566', 12, 4)
    + onion.map(([x, y], i) => `<g class="a" style="--i:${34 + i * 3}"><circle cx="${x}" cy="${y}" r="8.5" fill="none" stroke="#5fae4e" stroke-width="5"/><circle cx="${x}" cy="${y}" r="8.5" fill="none" stroke="#a9dc83" stroke-width="1.6"/></g>`).join('')
    + stop(`<path d="M472 354c23-2 41 15 41 37s-15 42-40 42-42-15-42-40 18-37 41-39z" fill="#fffaf0"/><circle cx="471" cy="393" r="19" fill="#f59a23"/><circle cx="471" cy="393" r="15" fill="#ffb43c"/><path d="M461 386a13 13 0 0 1 10-7" fill="none" stroke="#ffe3a8" stroke-width="4" stroke-linecap="round"/>`);
};

export const garden = () => {
  const greens = ['#2f7d46', '#4c9d55', '#74bd62', '#a4d977'];
  let i = 0;
  const leaves = [S, L].flatMap((p, s) => walk(p, 10.5).map((q, n) => {
    const k = n + s * 100, side = n % 2 ? 1 : -1, len = 34 + rand(k) * 14, a = q.deg + side * (38 + rand(k + 7) * 34);
    const w = 11 + rand(k + 3) * 5;
    return `<g transform="translate(${f(q.x)} ${f(q.y)}) rotate(${f(a)})"><g class="a leaf" style="--i:${i++ * 0.5}"><path d="M0 0Q${f(len * 0.35)} ${f(-w)} ${f(len)} 0Q${f(len * 0.35)} ${f(w)} 0 0z" fill="${greens[Math.floor(rand(k + 5) * 4)]}"/><path d="M3 0H${f(len * 0.72)}" stroke="#0a2413" stroke-opacity=".35" stroke-width="1.2"/></g></g>`;
  })).join('');
  const flower = ([x, y, c], n) => `<g class="a" style="--i:${38 + n * 4}">${[0, 72, 144, 216, 288].map((r) => `<ellipse cx="${x}" cy="${y - 8}" rx="5.6" ry="8.4" fill="${c}" transform="rotate(${r + n * 20} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="4.6" fill="#f7c948"/></g>`;
  return line('#1f5a34', 9) + leaves
    + [[214, 24, '#ffd7e3'], [34, 82, '#fff6e6'], [128, 146, '#ff9fbd'], [176, 262, '#fff6e6'], [90, 398, '#ffd7e3'], [258, 214, '#ff9fbd'], [330, 388, '#fff6e6'], [264, 330, '#ffd7e3']].map(flower).join('')
    + stop(`<circle cx="472" cy="393" r="33" fill="#f8ecc6"/><path d="M491 366a33 33 0 1 1-46 45 37 37 0 0 0 46-45z" fill="#e6d29a"/><circle cx="462" cy="382" r="5" fill="#ead9a8"/><circle cx="478" cy="398" r="3.4" fill="#ead9a8"/>`);
};

export const coins = () => {
  let i = 0;
  const coin = (x, y, r, k, inner = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${k ? '#f6c23c' : '#ffd766'}" stroke="#7a4a07" stroke-width="2"/><circle cx="${f(x)}" cy="${f(y)}" r="${r - 6.5}" fill="none" stroke="#c98a17" stroke-width="2"/><path d="M${f(x - r + 11)} ${f(y - 4)}a${r - 11} ${r - 11} 0 0 1 ${r - 13} ${-(r - 15)}" fill="none" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>${inner}`;
  return [S, L].map((p) => walk(p, 15.5).map((q, n) => `<g class="a" style="--i:${i++ * 0.75}">${coin(q.x, q.y, 31, n % 2)}</g>`).join('')).join('')
    + stop(coin(472, 393, 35, 0, `<path d="M460 379h24M460 388h24M460 379c22-1 22 18 0 18l17 14" fill="none" stroke="#7a4a07" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`));
};

export const plates = () => {
  // Competition colours, the way they load a bar: big ones in the middle of each run.
  const kinds = [['#2f6be0', '#6e9bf5', 72], ['#2f6be0', '#6e9bf5', 72], ['#e0433b', '#f58279', 72], ['#f2c230', '#ffe07d', 64], ['#3aa266', '#7ccc9c', 56], ['#e9e6de', '#ffffff', 48]];
  let i = 0, out = '';
  for (const p of [S, L]) for (let n = 1; n < p.length; n++) {
    const [a, b] = [p[n - 1], p[n]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / len, dy = (b[1] - a[1]) / len;
    const from = n === 1 ? 0 : 28, to = len - (n === p.length - 1 ? 0 : 28), count = Math.floor((to - from) / 14), gap = (to - from) / count;
    for (let c = 0; c < count; c++) {
      const t = from + gap * (c + 0.5), edge = Math.min(c, count - 1 - c), kind = kinds[count < 5 ? 0 : Math.max(0, 5 - Math.min(edge, 5))];
      const h = Math.min(kind[2], 66);
      out += `<g transform="translate(${f(a[0] + dx * t)} ${f(a[1] + dy * t)}) rotate(${dx ? 0 : 90})"><g class="a" style="--i:${i++ * 0.9}"><rect x="-6" y="${-h / 2}" width="12" height="${h}" rx="3.4" fill="${kind[0]}"/><rect x="-4" y="${-h / 2 + 4}" width="2.6" height="${h - 8}" rx="1.3" fill="${kind[1]}"/></g></g>`;
    }
  }
  const hubs = [S[1], S[2], S[3], S[4], S[5], L[1]].map(([x, y], n) => `<g class="a" style="--i:${n * 6}"><rect x="${x - 24}" y="${y - 24}" width="48" height="48" rx="11" fill="#cfd4d9"/><rect x="${x - 24}" y="${y - 24}" width="48" height="24" rx="11" fill="#e8ebee"/><circle cx="${x}" cy="${y}" r="10" fill="#8b939b"/><circle cx="${x}" cy="${y}" r="4.5" fill="#3a4046"/></g>`).join('');
  const bar = [S, L].map((p) => `<path d="M${p.join('L')}" fill="none" stroke="#9aa2aa" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
  return bar + out + hubs + stop('<circle cx="472" cy="393" r="35" fill="#2f6be0"/><circle cx="472" cy="393" r="27" fill="none" stroke="#6e9bf5" stroke-width="2.5"/><circle cx="472" cy="393" r="13" fill="#cfd4d9"/><circle cx="472" cy="393" r="6" fill="#0a0a0a"/>');
};

export const pager = () => {
  // The screen has a real pixel grid: every centre line sits on a multiple of the pitch.
  const P = 10, lines = [[[290, 30], [30, 30], [30, 140], [170, 140], [170, 390], [30, 390], [30, 290]], [[260, 120], [260, 390], [380, 390]]];
  const body = lines.map((p) => bend(p, 38));
  const near = (p) => { // points along the bent line, corners included
    const out = [];
    for (let i = 1; i < p.length; i++) {
      const cut = (q, c) => { const l = Math.hypot(q[0] - c[0], q[1] - c[1]); return [c[0] + ((q[0] - c[0]) / l) * 38, c[1] + ((q[1] - c[1]) / l) * 38]; };
      const a = i === 1 ? p[0] : cut(p[i], p[i - 1]), b = i === p.length - 1 ? p[i] : cut(p[i - 1], p[i]);
      for (let s = 0; s <= 40; s++) out.push([a[0] + ((b[0] - a[0]) * s) / 40, a[1] + ((b[1] - a[1]) * s) / 40]);
      if (i < p.length - 1) { const n = cut(p[i + 1], p[i]); for (let s = 1; s < 12; s++) { const u = s / 12; out.push([0, 1].map((k) => (1 - u) ** 2 * b[k] + 2 * u * (1 - u) * p[i][k] + u * u * n[k])); } }
    }
    return out;
  };
  let lit = '', off = '';
  for (const p of lines) {
    const pts = near(p);
    for (let x = 0; x <= 420; x += P) for (let y = 0; y <= 420; y += P) {
      let best = 1e9, at = 0;
      pts.forEach((q, i) => { const d = Math.hypot(q[0] - x, q[1] - y); if (d < best) { best = d; at = i; } });
      const px = `x="${x - 4.2}" y="${y - 4.2}" width="8.4" height="8.4" rx="1.2"/>`;
      if (best <= 14.5) lit += `<rect class="px" style="--i:${Math.round((at / pts.length) * 100)}" ${px}`;
      else if (best <= 23) off += `<rect ${px}`;
    }
  }
  const ink = (c, w) => body.map((d) => `<path class="draw" style="--i:0" pathLength="1" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  return ink('#8f1f49', 74) + ink('#d8477c', 69) + ink('#5e1230', 58) + ink('#c9d8a0', 54)
    + `<g fill="#232d16" fill-opacity=".1">${off}</g><g fill="#232d16">${lit}</g>`
    + stop('<circle cx="472" cy="393" r="35" fill="#8f1f49"/><circle cx="472" cy="391" r="33" fill="#d8477c"/><circle cx="472" cy="391" r="22" fill="#ffe4ee"/><path d="M462 391l7 7 13-14" fill="none" stroke="#8f1f49" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>');
};

export const mice = () => {
  const walls = [['#59b7a8', '#6cc6b7'], ['#f4b93f', '#f9c960'], ['#a88ce0', '#b79fe8'], ['#f0795a', '#f58f74']];
  const furs = [['#a7b0c0', '#858fa6'], ['#d9a066', '#b57f48'], ['#f3efe6', '#d5cdbd'], ['#8a7f92', '#6b6175']], ties = ['#d9433a', '#2f7d46', '#2b1d3a', '#f4b93f'];
  const mouse = (x, y, n) => { const [c, d] = furs[n % 4]; return `<g transform="translate(${x} ${y})"><path d="M-13 0c0-14 5-20 13-20s13 6 13 20z" fill="${c}"/><path d="M0-17l4 5-4 11-4-11z" fill="${ties[n % 4]}"/><circle cx="-10" cy="-36" r="7.5" fill="${d}"/><circle cx="10" cy="-36" r="7.5" fill="${d}"/><circle cx="-10" cy="-36" r="4" fill="#f3a9a6"/><circle cx="10" cy="-36" r="4" fill="#f3a9a6"/><path d="M-12-27c0-8 5-11 12-11s12 3 12 11c0 6-6 11-12 11s-12-5-12-11z" fill="${c}"/><circle cx="-4.500" cy="-28" r="1.9" fill="#1d1426"/><circle cx="4.500" cy="-28" r="1.9" fill="#1d1426"/><circle cy="-22" r="2.300" fill="#e8686a"/>${n % 3 === 1 ? '<g fill="none" stroke="#1d1426" stroke-width="1.500"><circle cx="-4.800" cy="-28" r="4"/><circle cx="4.800" cy="-28" r="4"/></g>' : ''}</g>`; };
  const rooms = [];
  for (let k = 0; k < 4; k++) rooms.push([k * 73, 0, 73, 62]);
  rooms.push([0, 62, 62, 46]);
  for (let k = 0; k < 3; k++) rooms.push([k * 67.3, 108, 67.3, 62]);
  for (let k = 0; k < 3; k++) rooms.push([140, 170 + k * 64, 62, 64]);
  rooms.push([140, 362, 62, 62], [70, 362, 70, 62], [0, 362, 70, 62], [0, 290, 62, 72]);
  for (let k = 0; k < 5; k++) rooms.push([232, 108 + k * 63.2, 62, 63.2]);
  rooms.push([294, 361, 57, 63], [351, 361, 57, 63]);
  const prop = (x, y, w, n) => [
    `<path d="M${x + w - 19} ${y - 16}h13v16h-13z" fill="#2b1d3a"/><path d="M${x + w - 17} ${y - 14}h9v7h-9z" fill="#ffe9a8"/>`,
    `<circle cx="${x + 11}" cy="${y - 38}" r="6.500" fill="#fff8ea" stroke="#2b1d3a" stroke-width="2"/><path d="M${x + 11} ${y - 42}v4h3" fill="none" stroke="#2b1d3a" stroke-width="1.500"/>`,
    `<path d="M${x + w - 15} ${y - 10}h9l-1.500 10h-6z" fill="#c4562f"/><path d="M${x + w - 10.500} ${y - 10}c-9-4-6-12-4-13 3 2 4 6 4 13 0-8 3-11 7-11 1 6-3 10-7 11z" fill="#2f7d46"/>`][n % 3];
  return rooms.map(([x, y, w, h], n) => {
    const [c, s] = walls[(n * 3 + (n > 8 ? 1 : 0)) % 4], floor = y + h - 7, small = h < 50;
    return `<g class="a" style="--i:${n * 2.6}"><rect x="${f(x)}" y="${y}" width="${f(w)}" height="${h}" fill="${c}"/>${[0.12, 0.36, 0.6, 0.84].map((q) => `<rect x="${f(x + w * q)}" y="${y}" width="${f(w * 0.1)}" height="${h}" fill="${s}"/>`).join('')}<rect x="${f(x)}" y="${floor}" width="${f(w)}" height="7" fill="#5b3a2c"/>${small ? `<path d="M${x + 14} ${y + h - 7}v-9h11v-9h11v-9h12v27z" fill="#fff8ea"/>` : `${prop(x, floor, w, n)}<g class="nod" style="--n:${n}">${mouse(f(x + w * (n % 3 === 0 ? 0.4 : n % 3 === 1 ? 0.6 : 0.42)), floor, n)}</g>`}<rect x="${f(x)}" y="${y}" width="${f(w)}" height="${h}" fill="none" stroke="#2b1d3a" stroke-width="3.500"/></g>`;
  }).join('') + stop('<circle cx="472" cy="395" r="34" fill="#c98a17"/><circle cx="472" cy="391" r="34" fill="#ffcf45"/><path d="M459 385h26M459 397h26" stroke="#2b1d3a" stroke-width="6" stroke-linecap="round"/>');
};

/** What people asked for, what it became, and the colour it brings to the page. */
export const ASKS = [
  { id: 'noodle-timer', draw: noodle, ask: 'A cup noodle timer, please.', name: 'Noodle Timer', tone: '#f2a24b' },
  { id: 'little-garden', draw: garden, ask: 'A plant I water once a day.', name: 'Little Garden', tone: '#9ccf7a' },
  { id: 'tiny-staff', draw: mice, ask: 'A calculator, but make it funny.', name: 'Tiny Staff', tone: '#f58a6c' },
  { id: 'gym-log', draw: plates, ask: 'Log my gym sets.', name: 'Gym Log', tone: '#86adf7' },
  { id: 'money-book', draw: coins, ask: 'Keep track of who owes me.', name: 'Money Book', tone: '#f5c84c' },
  { id: 'pocket-pager', draw: pager, ask: 'My to-dos on a retro pager.', name: 'Pocket Pager', tone: '#f08cb0' },
];
export { DOT };
