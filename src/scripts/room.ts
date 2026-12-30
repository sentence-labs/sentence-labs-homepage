// The room: the logo changes material every few seconds.
import { intro } from './intro';
const $ = <T extends Element>(q: string, from: ParentNode = document) => from.querySelector<T>(q)!;
const room = $<HTMLElement>('[data-room]');
const looks = [...room.querySelectorAll<SVGElement>('[data-look]')];
const picks = [...room.querySelectorAll<HTMLButtonElement>('[data-pick]')];
const line = $<HTMLElement>('[data-line]'), hold = $<HTMLButtonElement>('[data-hold]');
const BEAT = 3400;
let at = 0, timer = 0, inView = true, ready = false;
let held = matchMedia('(prefers-reduced-motion: reduce)').matches;

function show(i: number) {
  at = i;
  looks[0].classList.remove('landed');
  const { ask, tone } = picks[i].dataset as Record<string, string>;
  looks.forEach((look, n) => look.classList.toggle('on', n === i));
  picks.forEach((pick, n) => pick.setAttribute('aria-pressed', String(n === i)));
  line.textContent = i ? `“${ask}”` : ask;
  document.documentElement.style.setProperty('--tone', tone);
}
function run() {
  clearTimeout(timer);
  const going = ready && !held && inView && !document.hidden;
  room.toggleAttribute('data-running', going);
  if (going) timer = window.setTimeout(() => { show((at + 1) % picks.length); run(); }, BEAT);
}
function setHeld(value: boolean) {
  held = value;
  hold.setAttribute('aria-pressed', String(held));
  hold.setAttribute('aria-label', held ? 'Let the logo change' : 'Stop the logo changing');
  run();
}

room.style.setProperty('--beat', `${BEAT}ms`);
picks.forEach((pick, i) => pick.addEventListener('click', () => { show(i); setHeld(true); }));
hold.addEventListener('click', () => setHeld(!held));
document.addEventListener('visibilitychange', run);
new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; run(); }, { threshold: 0.15 }).observe(room);
// The opening brings its own full stop, so the logo's keeps out of sight until it has landed.
intro(() => {
  looks[0].classList.remove('on');
  looks[0].getBoundingClientRect();
  looks[0].classList.add('on', 'landed');
}).then(() => { ready = true; setHeld(held); });
