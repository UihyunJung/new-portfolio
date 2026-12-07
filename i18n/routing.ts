import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['ko', 'en'],
  defaultLocale: 'ko',
  // 한국어는 `/`, 영어는 `/en`. 예전의 'never'는 두 언어가 한 URL을 쿠키로
  // 나눠 써서 영어 페이지가 검색엔진에 존재하지 않았다.
  localePrefix: 'as-needed',
  // `/`는 누가 와도 한국어다. 감지를 켜면 영어 브라우저와 크롤러의 `/`가
  // `/en`으로 리다이렉트되어 URL 하나가 요청마다 다른 답을 내고, 두 페이지를
  // 정적으로 구워 둘 수도 없다. 영어는 헤더의 링크와 hreflang으로 안내한다.
  localeDetection: false,
});
