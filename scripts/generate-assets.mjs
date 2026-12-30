// The icons, and the picture people see when the site is shared. Needs Google Chrome for the words.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { VIEW, plain } from '../src/lib/marks.mjs';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
for (const [size, file] of [[180, 'apple-touch-icon'], [48, 'favicon']]) {
  await sharp('public/logo.svg', { density: 300 }).resize(size, size).png().toFile(`public/${file}.png`);
}

const font = readFileSync('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-opsz-normal.woff2').toString('base64');
const dir = mkdtempSync(join(tmpdir(), 'share-'));
writeFileSync(join(dir, 'card.html'), `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: B; font-weight: 200 800; src: url(data:font/woff2;base64,${font}) }
body { margin: 0; width: 1200px; height: 630px; background: #0a0a0a; color: #edeae3; font-family: B; display: grid; justify-items: center; align-content: center; gap: 34px }
svg { height: 420px } p { margin: 0; font-size: 58px; font-weight: 500; letter-spacing: -0.025em; line-height: 1 }
</style><svg viewBox="${VIEW}">${plain()}</svg><p>Software that starts as a sentence.</p>`);
const shot = join(dir, 'card.png');
execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=2', `--user-data-dir=${join(dir, 'chrome')}`, '--window-size=1200,900', '--virtual-time-budget=2000', `--screenshot=${shot}`, `file://${join(dir, 'card.html')}`], { stdio: 'ignore', timeout: 30000 });
await sharp(shot).extract({ left: 0, top: 0, width: 2400, height: 1260 }).resize(1200, 630).png().toFile('public/share-card.png');
rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log('wrote public/share-card.png, public/apple-touch-icon.png, public/favicon.png');
