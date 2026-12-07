// Wanted Sans 가변 폰트를 두 파일로 나눠 다시 굽는다.
//
//   npm run fonts:subset
//
//   site  사이트가 실제로 그리는 글자 + 기본 라틴. 첫 화면에 preload된다.
//   rest  KS X 1001 한글 2,350자 중 site에 없는 나머지. 평소에는 받지 않고,
//         문구를 고친 뒤 이 스크립트를 안 돌렸을 때만 그 글자를 위해 내려온다.
//
// 한 파일로 2,350자를 다 담으면 312KB라 초기 로드 예산(폰트 합계 300KB)을
// 혼자 넘긴다. 굵기 축을 좁히거나 OpenType 기능을 떼도 284KB까지만 내려가서,
// unicode-range로 나누는 쪽을 택했다.
//
// 원본(1.26MB, 한글 11,172자)은 scripts/fonts/src에 두고 번들에 넣지 않는다.
// 문구를 고쳐 새 글자가 생기면 이 스크립트를 다시 돌리고 `npm run fonts:check`.
import fs from 'node:fs';
import path from 'node:path';
import subsetFont from 'subset-font';
import * as fontkit from 'fontkit';
import { collectContentChars } from './content-chars.mjs';
import { basicLatin, ksx1001Hangul, unicodeRange } from './charsets.mjs';

const HERE = import.meta.dirname;
const SOURCE = path.join(HERE, 'src/WantedSansVariable.woff2');
const OUT_DIR = path.resolve(HERE, '../../app/fonts');

const source = fs.readFileSync(SOURCE);
const original = fontkit.create(source);
const has = (char) => original.hasGlyphForCodePoint(char.codePointAt(0));

const hangul = ksx1001Hangul();

// 원본에 글리프가 있는 것만 담는다. 없는 글자를 unicode-range에 넣으면
// 브라우저가 그 글자를 찾으러 rest까지 받으러 간다.
const siteChars = [
  ...new Set([...basicLatin(), ...(await collectContentChars()).keys()]),
].filter(has);
const siteSet = new Set(siteChars);
const restChars = hangul.filter((char) => !siteSet.has(char) && has(char));

const site = await subsetFont(source, siteChars.join(''), {
  targetFormat: 'woff2',
});
const rest = await subsetFont(source, restChars.join(''), {
  targetFormat: 'woff2',
});

fs.writeFileSync(path.join(OUT_DIR, 'WantedSans.site.woff2'), site);
fs.writeFileSync(path.join(OUT_DIR, 'WantedSans.rest.woff2'), rest);

// next/font는 인자가 리터럴이어야 해서 구간 문자열을 변수로 넘길 수 없다.
// 그래서 호출부를 통째로 생성한다.
const generated = `// 생성 파일 — 직접 고치지 말 것. \`npm run fonts:subset\`이 다시 쓴다.
// 왜 두 파일인지는 scripts/fonts/subset.mjs 머리말에.
import localFont from 'next/font/local';

export const wantedSansSite = localFont({
  src: './WantedSans.site.woff2',
  variable: '--font-wanted-sans-site',
  display: 'swap',
  weight: '400 1000',
  declarations: [
    {
      prop: 'unicode-range',
      value:
        '${unicodeRange(siteChars)}',
    },
  ],
});

// rest는 preload하지 않고 폴백 보정도 만들지 않는다(site가 이미 만든다).
// 구간은 한글 음절 블록 전체로 넓게 준다. 스택에서 site 뒤에 있으므로 site에
// 없는 한글에만 쓰이고, 정확한 2,000여 개 목록은 CSS만 10KB 불린다.
export const wantedSansRest = localFont({
  src: './WantedSans.rest.woff2',
  variable: '--font-wanted-sans-rest',
  display: 'swap',
  weight: '400 1000',
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+AC00-D7A3' }],
});
`;
fs.writeFileSync(path.join(OUT_DIR, 'wantedSans.generated.ts'), generated);

// ---- OG 이미지용 ----------------------------------------------------------
// next/og(Satori)는 woff2와 가변 폰트를 읽지 못한다. 굵기를 고정한 TTF 두
// 벌을, OG 이미지에 실제로 들어가는 글자(히어로의 이름·직함·소개 + 주소)만
// 담아 따로 굽는다. 번들에 실리지 않고 빌드 때 이미지를 그릴 때만 읽힌다.
const ogText = new Set(basicLatin());
for (const locale of ['ko', 'en']) {
  const { hero } = JSON.parse(
    fs.readFileSync(path.resolve(HERE, `../../messages/${locale}.json`), 'utf8'),
  );
  for (const text of [hero.name, hero.title, hero.description])
    for (const char of text) ogText.add(char);
}
const ogChars = [...ogText].filter(has).join('');
fs.mkdirSync(path.join(OUT_DIR, 'og'), { recursive: true });
for (const weight of [400, 700]) {
  const ttf = await subsetFont(source, ogChars, {
    targetFormat: 'sfnt',
    variationAxes: { wght: weight },
    // OpenType 기능을 전부 뗀다. Satori의 글꼴 파서가 이 서체의 GSUB
    // 연쇄 문맥 치환(lookup 6)을 읽다가 죽는다. 이름과 문장 하나를 그리는
    // 데에는 합자나 대체 글리프가 필요 없다.
    keepFeatures: [],
  });
  fs.writeFileSync(path.join(OUT_DIR, `og/WantedSans-${weight}.ttf`), ttf);
}

const kb = (buffer) => `${(buffer.length / 1024).toFixed(1)}KB`;
console.log(`원본 ${kb(source)}`);
console.log(`site ${siteChars.length}자 ${kb(site)} (preload)`);
console.log(`rest ${restChars.length}자 ${kb(rest)} (필요할 때만)`);
console.log(`og ${[...ogChars].length}자 × 2 굵기 (빌드 때만)`);
