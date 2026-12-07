import { routing } from '@i18n/routing';
import { OG_SIZE, renderOgImage } from '@lib/og';

// 로케일마다 한 장. 그림은 app/lib/og.tsx에 있고 OG와 트위터가 같이 쓴다.
export const alt = 'Uihyun Jung (정의현) — Frontend Developer';
export const size = OG_SIZE;
export const contentType = 'image/png';

// 두 장을 빌드 때 그려 둔다. 요청마다 다시 그릴 이유가 없다.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return renderOgImage(locale);
}
