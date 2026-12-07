import { useTranslations } from 'next-intl';
import SectionWrapper from '@components/@atoms/SectionWrapper';
import SectionHeading from '@components/@atoms/SectionHeading';
import ExperienceCard from '@components/@molecules/ExperienceCard';
import { experiences } from '@lib/data/experience';
import styles from './ExperienceSection.module.scss';

export default function ExperienceSection() {
  const t = useTranslations('experience');

  return (
    <SectionWrapper id="experience">
      <SectionHeading>{t('heading')}</SectionHeading>

      {/* 규칙선으로 나뉜 행의 인덱스 — 기간은 여백에, 기록은 그 옆에, 섹션이
          지나가는 동안 채워지는 레일이 홈통을 따라 내려간다. 스크롤 위치를
          문자 그대로 그리는 유일한 곳이다. */}
      <div className={styles.index}>
        {experiences.map((exp) => (
          <ExperienceCard key={exp.key} experience={exp} />
        ))}
      </div>

      {/* 학력과 자격. 경력의 부록이라 같은 섹션 아래에 작게 둔다 — 따로
          섹션을 세울 만큼의 내용이 아니다. 항목명은 두 언어 공통의 라틴
          토큰이다. */}
      <dl className={styles.credentials}>
        <div className={styles.credential}>
          <dt className={styles.credentialKey}>EDUCATION</dt>
          <dd className={styles.credentialValue}>
            {t('education.school')}
            <span className={styles.credentialDate}>2008.02</span>
          </dd>
        </div>
        <div className={styles.credential}>
          <dt className={styles.credentialKey}>CERTIFICATION</dt>
          <dd className={styles.credentialValue}>{t('certification.name')}</dd>
        </div>
      </dl>
    </SectionWrapper>
  );
}
