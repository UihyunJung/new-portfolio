'use client';

import { useLocale } from 'next-intl';
import { Languages } from 'lucide-react';
import { Link } from '@i18n/navigation';
import styles from './LocaleSwitcher.module.scss';

interface LocaleSwitcherProps {
  /** 지금 화면에 있는 섹션. 언어를 바꿔도 같은 자리에 내려앉게 한다. */
  section: string;
}

/**
 * 다른 언어판으로 가는 링크.
 *
 * 버튼이 아니라 `<a>`다. 두 언어가 각자 URL(`/`, `/en`)을 가지므로 전환은
 * 상태 변경이 아니라 이동이고, 링크여야 크롤러가 따라가고 새 탭으로 열 수
 * 있으며 키보드 동작이 브라우저 몫이 된다. 두 페이지가 빌드 때 구워져 있어
 * 예전처럼 서버 왕복을 기다리는 대기 표시도 필요 없다.
 */
export default function LocaleSwitcher({ section }: LocaleSwitcherProps) {
  const locale = useLocale();
  const next = locale === 'ko' ? 'en' : 'ko';

  return (
    <Link
      // 히어로에서는 hash를 붙이지 않는다 — 맨 위는 주소가 깨끗해야 한다.
      href={section === 'hero' ? '/' : { pathname: '/', hash: section }}
      locale={next}
      hrefLang={next}
      className={styles.switcher}
    >
      {/* 두 글자 코드만으로는 "언어 컨트롤"이라는 맥락이 서지 않아 아이콘이
          그 역할을 맡는다. 코드는 지금 언어가 아니라 누르면 갈 언어다. */}
      <Languages size={14} aria-hidden="true" />
      <span>{locale === 'ko' ? 'EN' : 'KO'}</span>
      {/* aria-label로 덮지 않는다. 보이는 "EN"이 접근성 이름에 남아야 음성
          제어로 부를 수 있고(2.5.3), 설명은 바뀔 언어로 적으므로 lang을
          붙여야 리더가 그 언어로 읽는다. */}
      {locale === 'ko' ? (
        <span className="sr-only" lang="en">
          {' '}
          Switch to English
        </span>
      ) : (
        <span className="sr-only" lang="ko">
          {' '}
          한국어로 전환
        </span>
      )}
    </Link>
  );
}
