import type { Metadata } from 'next';
import Script from 'next/script';
import { NextIntlClientProvider, hasLocale } from 'next-intl';
import { notFound } from 'next/navigation';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import ThemeProvider from '@/components/@layout/ThemeProvider';
import Header from '@/components/@layout/Header';
import Footer from '@/components/@layout/Footer';
import ScrollToTop from '@/components/@atoms/ScrollToTop';
import { SITE_URL, GTM_ID } from '@lib/constants';
import { routing } from '@i18n/routing';
import { fontClassName } from '@/fonts/fonts';
import '@/assets/styles/globals.scss';

// 애널리틱스는 프로덕션 배포에만 붙는다. Vercel이 VERCEL_ENV를
// 'production' | 'preview' | 'development'로 설정하고 로컬에는 없으므로
// `npm run dev`, `npm run start`, 모든 프리뷰 배포가 GA 속성에서 빠진다.
// 서버에서 읽으므로(레이아웃은 서버 컴포넌트) NEXT_PUBLIC_ 접두사가 필요 없다.
const analyticsEnabled = process.env.VERCEL_ENV === 'production';

type Locale = (typeof routing.locales)[number];

// 로케일마다 고유한 URL이 있다. 기본 로케일은 접두사가 없다(routing.ts).
const PATHS: Record<Locale, string> = { ko: '/', en: '/en' };

const META = {
  ko: {
    title: '정의현 | Frontend Developer',
    description:
      '프론트엔드 개발자 정의현의 포트폴리오. React, Next.js, TypeScript 전문.',
    ogLocale: 'ko_KR',
    person: { name: '정의현', alternateName: 'Uihyun Jung' },
  },
  en: {
    title: 'Uihyun Jung | Frontend Developer',
    description:
      'Frontend developer portfolio of Uihyun Jung. Specializing in React, Next.js, and TypeScript.',
    ogLocale: 'en_US',
    person: { name: 'Uihyun Jung', alternateName: '정의현' },
  },
} as const;

// 두 로케일을 빌드 때 구워 둔다. 요청마다 다시 그릴 내용이 없다.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const key: Locale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const m = META[key];
  const path = PATHS[key];

  return {
    metadataBase: new URL(SITE_URL),
    title: m.title,
    description: m.description,
    authors: [{ name: '정의현 (Uihyun Jung)' }],
    // canonical은 자기 자신이고, hreflang이 두 언어판을 서로 가리킨다.
    // x-default는 감지 없이 누구에게나 나가는 한국어판이다.
    alternates: {
      canonical: path,
      languages: { ko: PATHS.ko, en: PATHS.en, 'x-default': PATHS.ko },
    },
    openGraph: {
      title: m.title,
      description: m.description,
      type: 'website',
      locale: m.ogLocale,
      alternateLocale: key === 'ko' ? 'en_US' : 'ko_KR',
      url: path,
    },
    twitter: {
      card: 'summary_large_image',
      title: m.title,
      description: m.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  // 미들웨어 matcher가 점(.)이 든 경로를 건너뛰어 `/la.html` 같은 요청이
  // locale="la.html"로 여기까지 온다. 검증 없이는 기본 로케일 내용이 200으로
  // 나가므로 알 수 없는 세그먼트는 404로 끊는다. 루트 레이아웃 경계에서
  // 던지는 notFound()라 Next는 404 상태와 빈 셸을 보내고 `app/not-found.tsx`를
  // 클라이언트에서 그린다(next-intl 문서의 구성과 같다). dynamicParams=false로
  // 라우팅 단계에서 끊어 봤지만 결과가 같아 단순한 쪽을 남겼다.
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // 정적 렌더링을 켠다. next-intl의 어떤 함수보다 먼저 불러야 한다.
  setRequestLocale(locale);
  const messages = await getMessages();
  const a11y = await getTranslations('a11y');

  return (
    <html
      lang={locale}
      // _reset.scss의 전역 `scroll-behavior: smooth`에 대해 Next의 라우트 전환
      // 처리를 켠다. 앵커 이동은 부드럽게 유지되고, 라우트 변경(언어 전환
      // 포함)은 즉시 이동한다.
      data-scroll-behavior="smooth"
      className={fontClassName}
      suppressHydrationWarning
    >
      <head>
        {analyticsEnabled && (
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
      </head>
      <body>
        {analyticsEnabled && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}
        <a href="#main-content" className="skip-to-content">
          {a11y('skip')}
        </a>
        <ThemeProvider>
          <NextIntlClientProvider messages={messages}>
            <Header />
            <main id="main-content">
              {children}
              <ScrollToTop />
            </main>
            <Footer />
          </NextIntlClientProvider>
        </ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              ...META[locale].person,
              jobTitle: 'Frontend Developer',
              url: new URL(PATHS[locale], SITE_URL).href,
              sameAs: [
                'https://github.com/UihyunJung',
                'https://www.linkedin.com/in/uihyunjung',
              ],
            }),
          }}
        />
      </body>
    </html>
  );
}
