// 개발용: 섹션 하나를 지정한 폭으로 찍는다. 프로덕션 서버가 3100에 떠 있어야 한다.
//
//   npx next start -p 3100
//   node scripts/shoot.mjs <selector> <width> [path] [openAll]
import { chromium } from '@playwright/test';

const [selector = 'body', width = '1440', path = '/', openAll] =
  process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: Number(width), height: 900 },
  reducedMotion: 'reduce',
});
await page.goto(`http://localhost:3100${path}`);
if (openAll)
  await page.evaluate(() => {
    for (const d of document.querySelectorAll('details')) d.open = true;
  });
await page.evaluate(() => document.fonts.ready);
const file = `test-results/shots/${selector.replace(/[^a-z0-9]+/gi, '_')}-${width}.png`;
await page.locator(selector).first().screenshot({ path: file });
console.log(file);
await browser.close();
