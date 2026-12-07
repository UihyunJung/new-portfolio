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

test('초기 로드 폰트 합계가 300KB 이하이고 rest 서브셋은 받지 않는다', async ({
  page,
}) => {
  const fonts: { url: string; bytes: number }[] = [];
  page.on('response', async (response) => {
    if (!response.url().endsWith('.woff2')) return;
    fonts.push({
      url: response.url(),
      bytes: (await response.body()).byteLength,
    });
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  // 접힌 패널의 글자까지 그리게 한 뒤 잰다.
  await page.evaluate(() => {
    for (const d of document.querySelectorAll('details')) d.open = true;
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');

  const total = fonts.reduce((sum, font) => sum + font.bytes, 0);
  expect(fonts.length).toBeGreaterThan(0);
  expect(total).toBeLessThanOrEqual(300 * 1024);
  // rest는 site에 없는 한글이 화면에 있을 때만 내려온다. 내려왔다면 문구를
  // 고치고 `npm run fonts:subset`을 안 돌린 것이다.
  expect(fonts.some((font) => /WantedSans\.rest|WantedSans_rest/i.test(font.url))).toBe(false);
  console.log(
    `fonts: ${fonts.length}개, ${(total / 1024).toFixed(1)}KB — ${fonts.map((f) => `${f.url.split('/').pop()} ${(f.bytes / 1024).toFixed(0)}KB`).join(', ')}`,
  );
});

// 첫 화면(스크롤 0)에 무엇이 보이는지. 데스크톱은 전부, 휴대폰은 프로필
// 패널을 뺀 전부다 — 375px 한 화면에 패널 다섯 행까지는 들어가지 않는다.
for (const view of [
  { name: '데스크톱', width: 1440, height: 900, spec: true },
  { name: '휴대폰', width: 375, height: 667, spec: false },
]) {
  test(`히어로 첫 화면 — ${view.name}`, async ({ page }) => {
    await page.setViewportSize({ width: view.width, height: view.height });
    await page.goto('/');
    // 로드 진입이 끝난 뒤의 자리를 잰다.
    await page.waitForTimeout(2200);

    const hero = await page.locator('#hero').boundingBox();
    expect(hero!.height).toBeLessThanOrEqual(view.height * 2);

    const inView = async (selector: string) => {
      const box = await page.locator(selector).first().boundingBox();
      return box !== null && box.y >= 0 && box.y + box.height <= view.height;
    };
    expect(await inView('#hero h1')).toBe(true);
    expect(await inView('#hero [class*="role"]')).toBe(true);
    expect(await inView('#hero [class*="description"]')).toBe(true);
    expect(await inView('#hero [class*="actions"]')).toBe(true);
    if (view.spec) {
      await expect(page.locator('#hero dl > div')).toHaveCount(5);
      expect(await inView('#hero [class*="spec"]')).toBe(true);
    }
    await page.screenshot({
      path: `test-results/shots/hero-${view.width}.png`,
    });
  });
}

for (const { path, lang } of LOCALES) {
  test(`이력서 링크는 ${lang} PDF를 내려받는다`, async ({ page, request }) => {
    await page.goto(path);
    const href = `/resume/uihyun-jung-${lang}.pdf`;
    // 히어로와 Contact 두 곳.
    const links = page.locator(`a[download][href="${href}"]`);
    await expect(links).toHaveCount(2);

    const response = await request.get(href);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('pdf');

    // 키보드로 닿고, Enter가 다운로드를 시작한다.
    await links.first().focus();
    const download = page.waitForEvent('download');
    await page.keyboard.press('Enter');
    expect((await download).suggestedFilename()).toBe(
      `uihyun-jung-${lang}.pdf`,
    );
  });
}
