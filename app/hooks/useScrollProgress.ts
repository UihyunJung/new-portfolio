'use client';

import { useEffect, type RefObject } from 'react';

/**
 * 요소가 스크롤포트 위로 빠져나간 정도 p∈[0,1]을 콜백으로 넘긴다.
 * 요소의 위가 스크롤포트 위에 닿아 있을 때가 0, 요소가 전부 올라가 사라진
 * 순간이 1이다.
 *
 * 이 훅이 이 사이트에서 스크롤로 모션을 구동하는 유일한 JS다. 캔버스에는
 * CSS 타임라인이 닿지 않아서이고, 그래서 두 가지를 지킨다.
 *
 * - 이 훅 자체는 루프를 돌리지 않는다. scroll·resize 이벤트를 프레임 하나로
 *   모아 그때만 부른다(usePointerField와 같은 게이트). 캔버스의 앰비언트
 *   루프는 HeroCanvas가 화면에 있을 때만 따로 돌린다.
 * - reduced-motion에서는 스크롤을 듣지 않는다. p=0을 한 번 넘기고 끝난다 —
 *   스크롤에 반응해 그림이 바뀌는 것 자체가 그 사용자가 끈 모션이다.
 */
export default function useScrollProgress<T extends HTMLElement>(
  subjectRef: RefObject<T | null>,
  onProgress: (p: number) => void,
): void {
  useEffect(() => {
    const subject = subjectRef.current;
    if (!subject) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onProgress(0);
      return;
    }

    let frame = 0;
    let last = -1;

    const measure = () => {
      frame = 0;
      const rect = subject.getBoundingClientRect();
      const p =
        rect.height > 0 ? Math.min(1, Math.max(0, -rect.top / rect.height)) : 0;
      if (p === last) return;
      last = p;
      onProgress(p);
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [subjectRef, onProgress]);
}
