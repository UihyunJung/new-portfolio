// 사이트가 실제로 화면에 그리는 문자를 모은다. 서브셋 생성(subset.mjs)과
// 검사(check-glyphs.mjs)가 같은 목록을 봐야 하므로 한 곳에 둔다.
//
// 주석은 세지 않는다. 한국어 주석에 쓴 화살표나 기호까지 폰트에 넣을 이유가
// 없고, 넣으면 검사가 화면과 무관한 글자로 실패한다. 그래서 정규식이 아니라
// TypeScript 파서로 문자열 리터럴과 JSX 텍스트만 꺼낸다.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const ROOT = path.resolve(import.meta.dirname, '../..');

function walk(dir, exts, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, exts, out);
    else if (exts.some((ext) => entry.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function jsonStrings(value, out) {
  if (typeof value === 'string') out.push(value);
  else if (value && typeof value === 'object')
    for (const child of Object.values(value)) jsonStrings(child, out);
}

function sourceStrings(file, out) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const visit = (node) => {
    if (
      ts.isStringLiteral(node) ||
      ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) ||
      ts.isTemplateMiddle(node) ||
      ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      out.push(node.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

// Contact의 블로그 글 제목은 빌드 때가 아니라 RSS에서 온다(app/lib/writing.ts).
// 지금 피드에 있는 최신 글의 제목을 함께 센다. 이 표시로 시작하는 출처는
// 저장소 밖의 글자라, 검사는 실패가 아니라 경고로 다룬다.
export const FEED_SOURCE = 'RSS';
const FEED_URL = 'https://noopdaa.com/rss.xml';
const FEED_ITEMS = 3;

async function feedTitles() {
  try {
    const response = await fetch(FEED_URL, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = await response.text();
    return [...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)]
      .slice(0, FEED_ITEMS)
      .map(
        ([, item]) => /<title[^>]*>([\s\S]*?)<\/title>/.exec(item)?.[1] ?? '',
      )
      .map((title) => title.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'));
  } catch (error) {
    console.warn(
      `블로그 피드를 읽지 못했다(${error.message}). 글 제목 없이 진행한다.`,
    );
    return [];
  }
}

/** @returns {Promise<Map<string, string>>} 문자 → 처음 발견된 곳(검사 보고용) */
export async function collectContentChars() {
  const seen = new Map();
  const add = (strings, file) => {
    for (const text of strings)
      for (const char of text)
        if (!seen.has(char)) seen.set(char, path.relative(ROOT, file));
  };

  for (const file of walk(path.join(ROOT, 'messages'), ['.json'])) {
    const strings = [];
    jsonStrings(JSON.parse(fs.readFileSync(file, 'utf8')), strings);
    add(strings, file);
  }
  for (const file of walk(path.join(ROOT, 'app'), ['.ts', '.tsx'])) {
    const strings = [];
    sourceStrings(file, strings);
    add(strings, file);
  }
  for (const title of await feedTitles())
    for (const char of title)
      if (!seen.has(char)) seen.set(char, `${FEED_SOURCE}: ${title}`);
  return seen;
}
