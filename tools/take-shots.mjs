// Capture screenshots/ from shots.json using Playwright Chromium.
// Waits for window.__shotReady, which the game sets after painting a scene.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const base = process.argv[2] || 'http://localhost:8942';
const shots = JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'));
const { chromium } = await import('/home/hatch/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ executablePath: '/home/hatch/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome' });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (m) => { if (m.type() === 'error') console.error('page error: ' + m.text()); });
page.on('pageerror', (e) => console.error('page exception: ' + e.message));
for (const shot of shots) {
  await page.goto(base + '/' + shot.query, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 20000 });
  await page.screenshot({ path: join(root, 'screenshots', shot.name), type: 'jpeg', quality: 88 });
  console.log('shot ' + shot.name);
}
await browser.close();
