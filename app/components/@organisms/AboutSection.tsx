import { useTranslations } from 'next-intl';
import SectionWrapper from '@components/@atoms/SectionWrapper';
import SectionHeading from '@components/@atoms/SectionHeading';
import StatValue from '@components/@atoms/StatValue';
import styles from './AboutSection.module.scss';

const HIGHLIGHTS = ['highlight1', 'highlight2', 'highlight3'] as const;

// 일하는 방식 세 가지. 히어로가 스크롤로 넘기던 장면의 문장들이다 — 첫
// 화면에서는 무엇을 했는지를 말하고, 어떻게 일하는지는 여기서 읽는다.
const PRINCIPLES = ['user', 'reach', 'lasting'] as const;

export default function AboutSection() {
  const t = useTranslations('about');

  return (
    <SectionWrapper id="about">
      <SectionHeading>{t('heading')}</SectionHeading>

      <p className={styles.bio}>{t('bio')}</p>

      {/* 번호가 붙은 수치 띠 — 실제 숫자를 헤어라인으로 나눈다. 동일한 카드
          세 장을 대체했고, 숫자가 섹션을 지탱하며 처음 스크롤될 때 한 번
          올라간다. */}
      <dl className={styles.strip}>
        {HIGHLIGHTS.map((key) => (
          <div key={key} className={styles.stat}>
            {/* 항목명이 dt, 수치가 dd. 시각 순서(수치가 위)는 CSS order로. */}
            <dt className={styles.label}>{t(`${key}.label`)}</dt>
            <dd className={styles.value}>
              <StatValue>{t(`${key}.value`)}</StatValue>
            </dd>
          </div>
        ))}
      </dl>

      {/* 세 열. 상자가 아니라 헤어라인으로 나눈다 — 이 시스템은 카드를
          쓰지 않는다(DESIGN.md). 번호는 장식이라 읽기 순서에서 뺀다. */}
      <ol className={styles.principles}>
        {PRINCIPLES.map((key, i) => (
          <li key={key} className={styles.principle}>
            <span className={styles.principleNum} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h3 className={styles.principleTitle}>
              {t(`principles.${key}.title`)}
            </h3>
            <p className={styles.principleBody}>
              {t(`principles.${key}.body`)}
            </p>
          </li>
        ))}
      </ol>
    </SectionWrapper>
  );
}
