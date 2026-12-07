// 사이트의 모든 글자가 서브셋 폰트에 들어 있는지 검사한다.
//
//   npm run fonts:check
//
// 문구를 고치고 서브셋을 다시 굽지 않으면 새 글자가 site 파일에 없다. 화면은
// 깨지지 않지만(rest나 시스템 서체가 받는다) 그 글자 하나 때문에 235KB짜리
// rest를 받거나 서체가 섞인다. 이 검사가 그걸 빌드 전에 잡는다.
import fs from 'node:fs';
import path from 'node:path';
import * as fontkit from 'fontkit';
import { collectContentChars, FEED_SOURCE } from './content-chars.mjs';
import { ksx1001Hangul } from './charsets.mjs';

const HERE = import.meta.dirname;
const FONTS = path.resolve(HERE, '../../app/fonts');
// 초기 로드 폰트 합계 300KB 중 Wanted Sans의 몫. 나머지는 라틴 두 서체다.
const SITE_BUDGET = 150 * 1024;

const open = (file) => fontkit.create(fs.readFileSync(file));
const original = open(path.join(HERE, 'src/WantedSansVariable.woff2'));
const sitePath = path.join(FONTS, 'WantedSans.site.woff2');
const site = open(sitePath);
const rest = open(path.join(FONTS, 'WantedSans.rest.woff2'));

const label = (char) =>
  `'${char}' U+${char.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;

const missing = [];
const unsupported = [];
// 블로그의 새 글 제목에만 있는 글자. 저장소가 바뀌지 않아도 생기므로 실패로
// 치지 않는다 — 화면에서는 rest 서브셋이 받아 같은 서체로 그려진다.
const fromFeed = [];
for (const [char, file] of await collectContentChars()) {
  const code = char.codePointAt(0);
  // 제어 문자(줄바꿈 등)는 글리프가 필요 없다.
  if (code < 0x20) continue;
  if (site.hasGlyphForCodePoint(code)) continue;
  if (!original.hasGlyphForCodePoint(code))
    unsupported.push(`${label(char)} — ${file}`);
  else if (file.startsWith(FEED_SOURCE))
    fromFeed.push(`${label(char)} — ${file}`);
  else missing.push(`${label(char)} — ${file}`);
}

const uncovered = ksx1001Hangul().filter((char) => {
  const code = char.codePointAt(0);
  return !site.hasGlyphForCodePoint(code) && !rest.hasGlyphForCodePoint(code);
});

const siteBytes = fs.statSync(sitePath).size;
const kb = (bytes) => `${(bytes / 1024).toFixed(1)}KB`;
let failed = false;

if (unsupported.length) {
  // 원본 서체에도 없는 글자. 서브셋 문제가 아니며 시스템 서체가 그린다.
  console.warn(
    `원본 Wanted Sans에 없는 글자 ${unsupported.length}개 (시스템 서체로 표시):`,
  );
  for (const line of unsupported) console.warn(`  ${line}`);
}
if (fromFeed.length) {
  console.warn(
    `블로그 새 글의 글자 ${fromFeed.length}개가 site 서브셋에 없다. 방문자는 이 글자 때문에 rest 서브셋을 받는다 — npm run fonts:subset 을 돌려 둘 것:`,
  );
  for (const line of fromFeed) console.warn(`  ${line}`);
}
if (missing.length) {
  failed = true;
  console.error(
    `site 서브셋에 빠진 글자 ${missing.length}개 — npm run fonts:subset 을 다시 돌릴 것:`,
  );
  for (const line of missing) console.error(`  ${line}`);
}
if (uncovered.length) {
  failed = true;
  console.error(
    `KS X 1001 한글 중 어느 파일에도 없는 글자 ${uncovered.length}개: ${uncovered.join('')}`,
  );
}
if (siteBytes > SITE_BUDGET) {
  failed = true;
  console.error(
    `site 서브셋이 예산을 넘는다: ${kb(siteBytes)} > ${kb(SITE_BUDGET)}`,
  );
}

if (failed) process.exit(1);
console.log(
  `글리프 검사 통과 — 사이트 글자가 전부 site 서브셋(${kb(siteBytes)})에 있고, KS X 1001 한글 2,350자가 두 파일에 모두 있다.`,
);
