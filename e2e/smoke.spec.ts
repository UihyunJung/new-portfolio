import { expect, test, type Page } from '@playwright/test';

// 완료 기준을 그대로 옮긴 스모크 테스트. 프로덕션 빌드를 상대로 돈다.

const LOCALES = [
  { path: '/', lang: 'ko' },
  { path: '/en', lang: 'en' },
] as const;

const WIDTHS = [375, 768, 1440];

async function overflowX(page: Page) {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
}

for (const { path, lang } of LOCALES) {
  test.describe(`${lang} (${path})`, () => {
    test('해당 언어로 서버 렌더링되고 hreflang 세 개가 나간다', async ({
      page,
    }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);

      for (const hreflang of ['ko', 'en', 'x-default']) {
        await expect(
          page.locator(`link[rel="alternate"][hreflang="${hreflang}"]`),
        ).toHaveCount(1);
      }
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        lang === 'ko' ? /nooroong\.com\/?$/ : /\/en$/,
      );
    });

    test('플레이스홀더가 화면에 새지 않는다', async ({ page }) => {
      await page.goto(path);
      const html = await page.content();
      expect(html).not.toContain('{{');
      expect(html).not.toContain('TODO');
    });

    for (const width of WIDTHS) {
      test(`${width}px에서 가로 스크롤이 없다`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        // 접힌 패널까지 전부 펼쳐서 잰다. 넘치는 건 대개 펼친 안쪽이다.
        await page.evaluate(() => {
          for (const d of document.querySelectorAll('details')) d.open = true;
        });
        expect(await overflowX(page)).toBeLessThanOrEqual(0);
        await page.screenshot({
          path: `test-results/shots/${lang}-${width}.png`,
          fullPage: true,
        });
      });
    }
  });
}

test('sitemap에 두 URL과 alternate가 있다', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text();
  expect(xml).toContain('<loc>https://nooroong.com</loc>');
  expect(xml).toContain('<loc>https://nooroong.com/en</loc>');
  expect(xml).toContain('hreflang="x-default"');
});

test('언어 전환은 링크이고 보고 있던 섹션을 유지한다', async ({ page }) => {
  await page.goto('/');
  await page.locator('#projects').scrollIntoViewIfNeeded();
  const link = page.getByRole('link', { name: /Switch to English/ });
  await expect(link).toHaveAttribute('href', /\/en#projects$/);
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en#projects$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
