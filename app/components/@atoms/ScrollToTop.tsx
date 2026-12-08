'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { scrollToTop } from '@lib/scrollTo';
import styles from './ScrollToTop.module.scss';

// 맨 위로 버튼은 누룽이다 — 도메인 이름의 주인인 고양이.
// 맨 위에서는 자고, 스크롤하는 동안 깨어 있고, 바닥에서는 손을 흔든다.

// 이만큼 내려오면 깬다. SCSS의 `$wake`와 같은 값이어야 한다 — 그쪽은 스크롤
// 타임라인이 프레임을 넘기기 시작하는 자리다.
const WAKE = 400;
// 바닥까지 이만큼 남으면 손을 흔든다.
const END = 160;

type State = 'sleep' | 'awake' | 'end';

export default function ScrollToTop() {
  const t = useTranslations('nav');
  // 서버는 스크롤 위치를 모른다. 처음에는 상태를 비워 두고, 그동안은 CSS의
  // 스크롤 타임라인이 고른 프레임만 보인다. 'sleep'으로 시작하면 페이지
  // 중간에서 새로 고칠 때 앉은 고양이 위에 잠꼬대가 번쩍인다.
  const [state, setState] = useState<State | null>(null);

  useEffect(() => {
    const sync = () => {
      const y = window.scrollY;
      const left =
        document.documentElement.scrollHeight - window.innerHeight - y;
      setState(y <= WAKE ? 'sleep' : left <= END ? 'end' : 'awake');
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  const awake = state === 'awake' || state === 'end';

  // 항상 마운트해 둔다. 자는 동안에는 `inert`로 탭 순서와 클릭에서 뺀다 —
  // 맨 위에서는 갈 곳이 없는 버튼이다.
  return (
    <div className={styles.container}>
      <button
        className={styles.btn}
        onClick={scrollToTop}
        type="button"
        aria-label={t('backToTop')}
        data-state={state ?? undefined}
        inert={!awake ? true : undefined}
      >
        <span className={styles.cat} />
        <span className={styles.wave} />
        <span className={styles.zzz} />
        <span className={styles.bubble} />
      </button>
    </div>
  );
}
