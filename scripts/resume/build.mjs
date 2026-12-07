// 이력서 HTML을 PDF로 낸다.
//
//   node scripts/resume/build.mjs
//
// 원본은 이 폴더의 ko.html / en.html이고 결과가 public/resume/에 떨어진다.
// 사이트는 그 폴더에 파일이 있는 로케일에만 이력서 링크를 그린다
// (app/lib/resume.ts).
//
// 국문판의 증명사진(photo.jpg)은 저장소에 넣지 않는다(.gitignore). 사진 없이
// 돌리면 국문판을 건너뛴다 — 사진 자리가 빈 이력서가 배포되는 것보다 낫다.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const HERE = import.meta.dirname;
const OUT = path.resolve(HERE, '../../public/resume');
fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
try {
  for (const locale of ['ko', 'en']) {
    if (locale === 'ko' && !fs.existsSync(path.join(HERE, 'photo.jpg'))) {
      console.warn('photo.jpg가 없어 국문판을 건너뛴다.');
      continue;
    }
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(HERE, `${locale}.html`)).href);
    await page.evaluate(() => document.fonts.ready);
    const file = path.join(OUT, `uihyun-jung-${locale}.pdf`);
    await page.pdf({ path: file, format: 'A4', printBackground: true });
    await page.close();
    console.log(`${locale}: ${(fs.statSync(file).size / 1024).toFixed(0)}KB`);
  }
} finally {
  await browser.close();
}
