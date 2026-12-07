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
  // hreflang은 레이아웃의 메타데이터가 낸다(alternates.languages). 미들웨어가
  // 같은 것을 Link 응답 헤더로 한 번 더 내면 두 곳을 맞춰 관리해야 하고,
  // 헤더 쪽은 요청 호스트로 주소를 만들어 프리뷰·로컬에서 canonical과
  // 어긋난다.
  alternateLinks: false,
});
