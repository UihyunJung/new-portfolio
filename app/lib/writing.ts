/**
 * 블로그(noopdaa.com)의 최신 글을 RSS에서 읽는다. 서버에서만 부른다.
 *
 * 페이지는 정적으로 구워지고, 이 fetch의 `revalidate`가 한 시간마다 다시
 * 굽게 한다(ISR). 새 글을 쓰면 배포 없이 한 시간 안에 목록이 바뀐다.
 *
 * 피드를 못 읽으면 빈 배열을 돌려주고 Contact는 그 블록을 그리지 않는다.
 * 블로그가 잠깐 내려가 있다고 포트폴리오의 빌드나 화면이 깨지면 안 된다.
 * 다시 굽다가 실패한 경우에는 Next가 직전에 구운 페이지를 계속 내보낸다.
 *
 * 제목의 글자가 폰트의 site 서브셋에 없으면 그 글자를 위해 rest 서브셋이
 * 내려온다. `npm run fonts:subset`이 실행 시점의 피드 제목을 서브셋에 넣어
 * 주므로, 새 글이 올라온 뒤 한 번 돌려 두면 다시 site만으로 그려진다.
 */
export const FEED_URL = 'https://noopdaa.com/rss.xml';
const REVALIDATE_SECONDS = 60 * 60;

export interface WritingPost {
  href: string;
  title: string;
}

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
};

function decode(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&([a-z]+);/g, (match, name) => ENTITIES[name] ?? match)
    .trim();
}

function tag(item: string, name: string): string {
  const match = new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`).exec(item);
  return match ? decode(match[1]) : '';
}

/** RSS 2.0 본문에서 글을 뽑는다. 피드 순서(최신이 먼저)를 그대로 따른다. */
export function parseFeed(xml: string, limit: number): WritingPost[] {
  const posts: WritingPost[] = [];
  for (const [, item] of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
    const title = tag(item, 'title');
    const href = tag(item, 'link');
    // 자기 블로그로 가는 https 주소만 받는다. 피드가 이상한 값을 실어도
    // 그대로 링크로 내보내지 않는다.
    if (!title || !href.startsWith('https://noopdaa.com/')) continue;
    posts.push({ title, href });
    if (posts.length === limit) break;
  }
  return posts;
}

export async function getLatestPosts(limit = 3): Promise<WritingPost[]> {
  try {
    const response = await fetch(FEED_URL, {
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!response.ok) return [];
    return parseFeed(await response.text(), limit);
  } catch {
    return [];
  }
}
