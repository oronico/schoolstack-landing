import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { serveSite } from './lib/harness.mjs';

const ROOT = resolve(import.meta.dirname, '..');
const CARDS = [
  { page: 'holiday.html', gif: 'holiday-card.gif' },
  { page: 'holiday-colleagues.html', gif: 'holiday-card-colleagues.gif' },
];
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const site = await serveSite();
const browser = await chromium.launch();

for (const card of CARDS) {
  const out = join(ROOT, 'images', card.gif);
  const work = mkdtempSync(join(tmpdir(), 'holiday-gif-'));
  const context = await browser.newContext({
    viewport: { width: 1200, height: 800 },
    recordVideo: { dir: work, size: { width: 1200, height: 800 } },
  });
  const page = await context.newPage();
  const started = Date.now();
  await page.goto(`${site.base}/${card.page}`, { waitUntil: 'domcontentloaded' });
  await page.addStyleTag({ content: 'nav, #cookie-consent, .holiday-cue, .env-hint { display: none !important; } .section.holiday { padding-block: 0 !important; min-height: 800px !important; }' });
  await page.waitForTimeout(1200);
  const clickAt = (Date.now() - started) / 1000;
  await page.evaluate(() => document.querySelector('[data-envelope-open]').click());
  await page.waitForTimeout(7000);
  await context.close();

  const video = join(work, readdirSync(work).find((f) => f.endsWith('.webm')));
  const filters = 'fps=10,scale=600:-1:flags=lanczos';
  execFileSync('ffmpeg', [
    '-y', '-i', video,
    '-filter_complex',
    `[0:v]trim=start=${(clickAt - 0.8).toFixed(2)}:end=${(clickAt + 4.6).toFixed(2)},setpts=PTS-STARTPTS,${filters}[build];` +
    `[0:v]trim=start=${(clickAt + 4.6).toFixed(2)}:end=${(clickAt + 6.4).toFixed(2)},setpts=PTS-STARTPTS,${filters}[hold];` +
    '[hold][build]concat=n=2:v=1:a=0,split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
    '-loop', '0', out,
  ], { stdio: 'ignore' });
  rmSync(work, { recursive: true, force: true });
  console.log(`images/${card.gif}  ${(statSync(out).size / 1024).toFixed(0)} KB`);
}

await browser.close();
site.close();
