import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import type { Experience } from '@lib/data/experience';
import styles from './ExperienceCard.module.scss';

interface ExperienceCardProps {
  experience: Experience;
}

/**
 * 경력 한 행 — 기간은 여백에, 기록은 그 옆에.
 *
 * 기록은 역할 한 줄과 그 아래 성과 불릿이다. 문장 하나로 뭉쳐 두면 무엇을
 * 맡았는지와 무엇을 남겼는지가 한 덩어리로 읽힌다.
 *
 * 여러 회사를 묶은 항목은 `<details>`로 접는다. JS 없이 열리고, 접혀 있어도
 * 회사 이름이 서버 HTML에 남아 find-in-page에 걸린다.
 */
export default function ExperienceCard({ experience }: ExperienceCardProps) {
  const t = useTranslations('experience');
  const { key, period, bulletKeys, children } = experience;
  const item = (path: string) => `items.${key}.${path}`;

  return (
    <article className={styles.row}>
      <p className={styles.period}>{period}</p>
      <div className={styles.record}>
        <h3 className={styles.company}>{t(item('company'))}</h3>
        <p className={styles.role}>{t(item('role'))}</p>

        {bulletKeys && (
          <ul className={styles.bullets}>
            {bulletKeys.map((bKey) => (
              <li key={bKey} className={styles.bullet}>
                {t(item(`bullets.${bKey}`))}
              </li>
            ))}
          </ul>
        )}

        {t.has(item('description')) && (
          <p className={styles.description}>{t(item('description'))}</p>
        )}

        {children && (
          <details className={styles.group}>
            <summary className={styles.groupToggle}>
              {t('groupToggle', { count: children.length })}
              <ChevronDown
                size={14}
                className={styles.chevron}
                aria-hidden="true"
              />
            </summary>
            <ul className={styles.members}>
              {children.map((child) => (
                <li key={child.key} className={styles.member}>
                  <span className={styles.memberPeriod}>{child.period}</span>
                  <span className={styles.memberName}>
                    {t(`items.${child.key}.company`)}
                  </span>
                  <span className={styles.memberNote}>
                    {t(`items.${child.key}.description`)}
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </article>
  );
}
