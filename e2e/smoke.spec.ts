import { expect, test, type Page } from '@playwright/test';

// 눈으로는 안 보이고 조용히 깨지는 것만 본다. 화면을 열면 바로 보이는 것
// (섹션 구성, 문구, 배치)과 브라우저가 책임지는 동작(네이티브 <details>와
// <button>의 키보드 조작)은 여기 두지 않는다 — 디자인을 고칠 때마다 테스트가
// 먼저 깨지면 테스트를 안 돌리게 된다.
//
// 프로덕션 빌드를 상대로 돈다. Chromium과 WebKit(iPhone) 두 엔진에서.

const LOCALES = [
  { path: '/', lang: 'ko', name: '정의현', resume: '정의현_이력서.pdf' },
  {
    path: '/en',
    lang: 'en',
    name: 'Uihyun Jung',
    resume: 'uihyun-jung_resume.pdf',
  },
] as const;

async function overflowX(page: Page) {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
}

for (const { path, lang, name, resume } of LOCALES) {
  test.describe(`${lang} (${path})`, () => {
    // 깨져도 화면은 멀쩡하다. 검색 노출이 떨어진 뒤에야 알게 되는 것들.
    test('해당 언어로 렌더링되고 hreflang·canonical이 맞다', async ({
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

    // 브라우저에서 스크립트가 돈 뒤에도 본문이 남아 있는지. 어떤 엔진에서만
    // 던져지는 오류는 오류 경계가 페이지 전체를 "문제가 발생했습니다"로
    // 바꾼다 — OffscreenCanvas가 없는 WebKit에서 실제로 그랬다. 서버 HTML은
    // 멀쩡해서 상태 코드로는 알 수 없다.
    test('하이드레이션 뒤에도 본문이 그대로다', async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(String(error)));
      await page.goto(path, { waitUntil: 'load' });
      await page.waitForTimeout(1500);

      expect(errors).toEqual([]);
      // 히어로부터 Contact까지 여섯 섹션(패널 안의 작은 section은 세지 않는다).
      await expect(page.locator('main > section')).toHaveCount(6);
      // 글자 분할 애니메이션이 제목 텍스트를 한 번 더 싣지 않는다.
      expect(await page.locator('h1').evaluate((el) => el.textContent)).toBe(
        name,
      );
    });

    // 좁은 화면에서만 나는 문제는 데스크톱에서 작업하는 동안 보이지 않는다.
    for (const width of [375, 1440]) {
      test(`${width}px에서 가로 스크롤이 없다`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        // 접힌 패널까지 전부 펼쳐서 잰다. 넘치는 건 대개 펼친 안쪽이다.
        await page.evaluate(() => {
          for (const d of document.querySelectorAll('details')) d.open = true;
        });
        expect(await overflowX(page)).toBeLessThanOrEqual(0);
      });
    }

    test('이력서 링크가 PDF를 지정한 이름으로 내려받는다', async ({
      page,
      request,
    }) => {
      await page.goto(path);
      const href = `/resume/${encodeURIComponent(resume)}`;
      // 히어로와 Contact 두 곳.
      const links = page.locator(`a[href="${href}"]`);
      await expect(links).toHaveCount(2);
      // 저장될 이름은 download 속성이 정한다.
      await expect(links.first()).toHaveAttribute('download', resume);

      const response = await request.get(href);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('pdf');
    });

    test('og:image와 twitter:image가 응답한다', async ({ page, request }) => {
      await page.goto(path);
      for (const selector of [
        'meta[property="og:image"]',
        'meta[name="twitter:image"]',
      ]) {
        const url = await page.locator(selector).getAttribute('content');
        expect(url).toBeTruthy();
        // 메타에는 배포 주소가 적힌다. 같은 경로를 로컬 서버에서 받아 본다.
        const local = new URL(url!);
        const response = await request.get(local.pathname + local.search);
        expect(response.status()).toBe(200);
        expect(response.headers()['content-type']).toContain('image/png');
      }
    });
  });
}

test('기본 로케일의 접두사 주소는 접두사 없는 주소로 간다', async ({
  request,
}) => {
  // 미들웨어가 살아 있는지도 함께 본다. matcher의 정규식이 어긋나면 `/ko`가
  // 리다이렉트 없이 200으로 열려 같은 페이지에 주소가 둘이 된다 — 실제로
  // 백슬래시 하나가 빠져 그렇게 된 적이 있다.
  const response = await request.get('/ko', { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()['location']).toBe('/');
});

test('언어 전환은 보던 섹션을 유지하고 문서를 통째로 다시 받는다', async ({
  page,
}) => {
  // 클라이언트 이동이면 `[locale]` 레이아웃이 브라우저에서 새로 마운트되어
  // next-themes의 초기화 스크립트를 클라이언트에서 렌더링하고, React가 오류로
  // 보고한다. 그 경고는 개발 모드에서만 나므로 여기서는 원인 쪽을 본다 —
  // 이동 뒤에 페이지에 심어 둔 표식이 사라졌는지.
  await page.goto('/');
  for (const [name, lang, url] of [
    [/Switch to English/, 'en', /\/en#projects$/],
    [/한국어로 전환/, 'ko', /\/#projects$/],
  ] as const) {
    await page.locator('#projects').scrollIntoViewIfNeeded();
    const link = page.getByRole('link', { name });
    await expect(link).toHaveAttribute('href', /#projects$/);
    await page.evaluate(() => {
      (window as unknown as { __sameDocument?: true }).__sameDocument = true;
    });
    await link.click();
    await expect(page).toHaveURL(url);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    expect(
      await page.evaluate(
        () => (window as unknown as { __sameDocument?: true }).__sameDocument,
      ),
    ).toBeUndefined();
  }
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
  expect(fonts.some((font) => /WantedSans_rest/i.test(font.url))).toBe(false);
});
