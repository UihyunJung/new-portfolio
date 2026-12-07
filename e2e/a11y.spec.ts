import { expect, test } from '@playwright/test';

// 키보드와 보조 기술 쪽 완료 기준.

const NAMES = [
  { path: '/', name: '정의현' },
  { path: '/en', name: 'Uihyun Jung' },
] as const;

for (const { path, name } of NAMES) {
  test(`h1의 DOM 텍스트는 이름 한 번이다 — ${path}`, async ({ page }) => {
    await page.goto(path);
    const h1 = page.locator('h1');
    await expect(h1).toHaveCount(1);
    // 글자 분할 애니메이션이 텍스트를 한 번 더 싣지 않는다.
    expect(await h1.evaluate((el) => el.textContent)).toBe(name);
    await expect(h1).toHaveAccessibleName(name);
  });
}

test('영문 이름은 좁은 화면에서 단어 사이에서만 줄을 바꾼다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/en');
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('테마 전환은 키보드로 한다', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const dark = page.getByRole('button', { name: '다크' });
  await dark.focus();
  await page.keyboard.press('Enter');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(dark).toHaveAttribute('aria-pressed', 'true');

  const light = page.getByRole('button', { name: '라이트' });
  await light.focus();
  await page.keyboard.press('Space');
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('건너뛰기 링크가 첫 Tab에 잡히고 본문으로 간다', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.locator('a.skip-to-content');
  await expect(skip).toBeFocused();
  await expect(skip).toHaveAttribute('href', '#main-content');
});

test('묶인 초기 경력은 키보드로 펼친다', async ({ page }) => {
  await page.goto('/');
  const group = page.locator('#experience details');
  await expect(group).toHaveCount(1);
  await expect(group).not.toHaveAttribute('open', '');
  await group.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(group).toHaveAttribute('open', '');
  await expect(group.locator('li')).toHaveCount(3);
});

test('이미지에는 전부 alt가 있다', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => {
    for (const d of document.querySelectorAll('details')) d.open = true;
  });
  const missing = await page.evaluate(
    () =>
      [...document.querySelectorAll('img')].filter(
        (img) => !img.hasAttribute('alt'),
      ).length,
  );
  expect(missing).toBe(0);
});
