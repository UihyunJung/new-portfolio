import type { MetadataRoute } from 'next';
import { SITE_URL } from '@lib/constants';

// 두 언어판이 서로를 alternate로 가리킨다. 레이아웃의 hreflang과 같은 표다.
const languages = {
  ko: SITE_URL,
  en: `${SITE_URL}/en`,
  'x-default': SITE_URL,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return [SITE_URL, `${SITE_URL}/en`].map((url) => ({
    url,
    lastModified: '2026-12-07',
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }));
}
