import { useTranslations } from 'next-intl';
import SectionWrapper from '@components/@atoms/SectionWrapper';
import SectionHeading from '@components/@atoms/SectionHeading';
import { skillCategories, type SkillLevel } from '@lib/data/skills';
import styles from './SkillsSection.module.scss';

const LEVELS: SkillLevel[] = ['core', 'used'];

export default function SkillsSection() {
  const t = useTranslations('skills');

  return (
    <SectionWrapper id="skills" surface>
      <SectionHeading>{t('heading')}</SectionHeading>

      {/* 두 무게의 범례. 아래 시트에서 진한 것이 주력, 흐린 것이 사용
          경험이다 — 색만으로 가르지 않도록 행 안에서도 줄을 나누고 사용
          경험 줄에는 보이지 않는 이름표를 붙인다. */}
      <p className={styles.legend}>
        <span className={styles.legendCore}>{t('levels.core')}</span>
        <span className={styles.legendUsed}>{t('levels.used')}</span>
      </p>

      {/* 표 형식 스펙 시트 — 이름, 값, 각주. 헤어라인 행과 등폭 숫자.
          아이콘도 칩도 카드도 없다. */}
      <dl className={styles.sheet}>
        {skillCategories.map((category) => (
          <div key={category.key} className={styles.row}>
            <dt className={styles.key}>{t(`categories.${category.key}`)}</dt>
            <dd className={styles.value}>
              {LEVELS.map((level) => {
                const names = category.skills
                  .filter((skill) => skill.level === level)
                  .map((skill) => skill.name);
                if (names.length === 0) return null;
                return (
                  <span key={level} className={styles[level]}>
                    <span className="sr-only">{t(`levels.${level}`)}: </span>
                    {names.join('  ·  ')}
                  </span>
                );
              })}
            </dd>
            <span className={styles.count} aria-hidden="true">
              {String(category.skills.length).padStart(2, '0')}
            </span>
          </div>
        ))}
      </dl>
    </SectionWrapper>
  );
}
