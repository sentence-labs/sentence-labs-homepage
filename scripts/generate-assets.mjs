import sharp from 'sharp';
import { noodle } from '../src/lib/marks.mjs';

const mark = 'assets/logo.svg';
// The share card: the noodle logo, centred by eye on the letters and the egg together.
const og = Buffer.from(`<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0a0a0a"/>
  <g transform="translate(301 72) scale(1.16)">${noodle().replace(/ class="[^"]*"| style="[^"]*"| pathLength="1"/g, '')}</g>
</svg>`);

await sharp(og).png().toFile('public/og.png');
for (const [size, file] of [[180, 'apple-touch-icon'], [48, 'favicon']]) {
  await sharp(mark, { density: 300 }).resize(size, size, { fit: 'contain', background: '#030303' }).png().toFile(`public/${file}.png`);
}
console.log('wrote public/og.png, public/apple-touch-icon.png, public/favicon.png');
