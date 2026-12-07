import { defineConfig, devices } from '@playwright/test';

// 프로덕션 빌드를 상대로 돈다. 개발 서버는 CSS를 최소화하지 않아 빌드에서만
// 나는 문제를 못 잡는다(CLAUDE.md의 Branches & Deploy). `npm run build`를
// 먼저 돌려 둘 것.
const PORT = 3100;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // 이 사이트가 실제로 깨졌던 곳은 iPhone이었다. Playwright의 WebKit은
    // 실기기의 Safari와 같지 않아서(빌드도 OS도 다르다) 실기기 확인을
    // 대신하지는 못하지만, 엔진이 달라서 나는 문제의 일부는 여기서 걸린다.
    { name: 'webkit-iphone', use: { ...devices['iPhone 14'] } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
