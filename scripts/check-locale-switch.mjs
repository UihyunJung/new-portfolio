// 개발용: 언어 전환을 눌렀을 때 콘솔 오류가 나는지 본다.
//
//   node scripts/check-locale-switch.mjs [baseUrl]
//
// 개발 서버(기본 http://localhost:3000)를 상대로 돌린다. React의 "script
// 태그를 렌더링했다" 경고는 개발 모드에서만 나서, 프로덕션 빌드를 보는
// e2e로는 잡히지 않는다.
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('console', (message) => {
  if (message.type() === 'error') errors.push(message.text().slice(0, 200));
});
page.on('pageerror', (error) => errors.push(String(error).slice(0, 200)));

await page.goto(base, { waitUntil: 'networkidle' });
for (const name of [/Switch to English/, /한국어로 전환/]) {
  await page.locator('#projects').scrollIntoViewIfNeeded();
  await page.getByRole('link', { name }).click();
  await page.waitForLoadState('networkidle');
  console.log(
    `→ ${page.url()} lang=${await page.locator('html').getAttribute('lang')}`,
  );
}
await browser.close();

if (errors.length) {
  console.error(`콘솔 오류 ${errors.length}건:`);
  for (const error of errors) console.error(`  ${error}`);
  process.exit(1);
}
console.log('콘솔 오류 없음');
