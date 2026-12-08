import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // 공유 이미지 경로는 미들웨어를 건너뛴다. 기본 로케일은 접두사가 없어서
  // 미들웨어가 `/ko/...`를 `/...`로 리다이렉트하는데, og:image 주소가
  // `/ko/opengraph-image`라 미리보기를 가져가는 크롤러가 307을 먼저 받게
  // 된다. 리다이렉트를 따라가지 않는 크롤러에서는 이미지가 비어 보인다.
  matcher:
    '/((?!api|trpc|_next|_vercel|.*\\..*|.*opengraph-image|.*twitter-image).*)',
};
