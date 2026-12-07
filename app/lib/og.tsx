import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getTranslations } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from '@i18n/routing';

export const OG_SIZE = { width: 1200, height: 630 };

// 색은 다크 테마의 토큰을 sRGB로 옮긴 값이다. Satori는 oklch를 모른다.
const PAPER = '#0b1220';
const INK = '#eef2f8';
const INK_2 = '#b4bfd0';
const RULE = '#1b2638';
const ACCENT = '#4d8dff';

// 굵기를 고정한 TTF. Satori가 woff2와 가변 폰트를 읽지 못해
// scripts/fonts/subset.mjs가 이 이미지에 들어가는 글자만 담아 따로 굽는다.
const font = (weight: 400 | 700) =>
  readFile(join(process.cwd(), `app/fonts/og/WantedSans-${weight}.ttf`));

// 히어로의 리본을 닮은 선 다발. 같은 곡선을 조금씩 어긋나게 겹친다.
const RIBBON = Array.from({ length: 22 }, (_, i) => {
  const shift = i * 7;
  return `M-40 ${430 + shift * 0.5} C 260 ${300 + shift}, 520 ${
    560 - shift
  }, 780 ${380 + shift * 0.4} S 1120 ${250 + shift}, 1260 ${330 + shift * 0.6}`;
});

/**
 * 공유 미리보기 이미지. 로케일마다 한 장 — 이름, 직함, 한 줄 소개.
 *
 * 문구를 따로 두지 않고 히어로의 메시지를 그대로 읽는다. 사이트의 첫 화면과
 * 링크 미리보기가 다른 말을 하지 않게 하기 위해서다. opengraph-image와
 * twitter-image가 같은 그림을 쓴다.
 */
export async function renderOgImage(locale: string) {
  const t = await getTranslations({
    locale: hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
    namespace: 'hero',
  });
  const [regular, bold] = await Promise.all([font(400), font(700)]);

  return new ImageResponse(
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        width: '100%',
        height: '100%',
        padding: '72px 80px',
        background: PAPER,
        color: INK,
        fontFamily: 'Wanted Sans',
      }}
    >
      {/* 규칙선 밭과 리본. 글자 뒤에 깔린다. */}
      <svg
        width={OG_SIZE.width}
        height={OG_SIZE.height}
        viewBox={`0 0 ${OG_SIZE.width} ${OG_SIZE.height}`}
        style={{ position: 'absolute', top: 0, left: 0 }}
      >
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={`v${i}`}
            d={`M${i * 80} 0 V${OG_SIZE.height}`}
            stroke={RULE}
            strokeWidth="1"
          />
        ))}
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={`h${i}`}
            d={`M0 ${i * 80} H${OG_SIZE.width}`}
            stroke={RULE}
            strokeWidth="1"
          />
        ))}
        {RIBBON.map((d, i) => (
          <path
            key={i}
            d={d}
            fill="none"
            stroke={ACCENT}
            strokeWidth="1.5"
            opacity={0.12 + (i / RIBBON.length) * 0.4}
          />
        ))}
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 112, fontWeight: 700, lineHeight: 1.1 }}>
          {t('name')}
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 20,
            paddingBottom: 14,
            borderBottom: `4px solid ${ACCENT}`,
            alignSelf: 'flex-start',
            fontSize: 36,
            letterSpacing: 5,
            color: INK_2,
          }}
        >
          {t('title').toUpperCase()}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div
          style={{
            maxWidth: 940,
            fontSize: 33,
            lineHeight: 1.5,
            color: INK,
            // 한국어는 어절 단위로 줄을 바꾼다. 기본값은 낱말 중간을 자른다.
            wordBreak: 'keep-all',
          }}
        >
          {t('description')}
        </div>
        <div style={{ marginTop: 28, fontSize: 24, color: ACCENT }}>
          nooroong.com
        </div>
      </div>
    </div>,
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Wanted Sans', data: regular, style: 'normal', weight: 400 },
        { name: 'Wanted Sans', data: bold, style: 'normal', weight: 700 },
      ],
    },
  );
}
