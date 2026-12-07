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

      {/* 표 형식 스펙 시트 — 이름, 값, 각주. 헤어라인 행과 등폭 숫자.
          아이콘도 칩도 카드도 없다.

          행마다 두 줄이다. 윗줄(굵고 진한)이 주력, 아랫줄(작고 흐린)이
          사용 경험. 눈에 보이는 범례는 두지 않는다 — 무게 차이로 읽힌다.
          화면을 보지 않는 사람에게는 줄마다 보이지 않는 이름표가 그 구분을
          전한다. */}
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
