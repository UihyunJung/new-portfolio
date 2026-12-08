import { useTranslations } from 'next-intl';
import { ArrowUpRight, Lock } from 'lucide-react';
import DecisionTable from './DecisionTable';
import LobbyArchitecture from './LobbyArchitecture';
import ProjectShots from './ProjectShots';
import PublishingLedger from './PublishingLedger';
import type { Project } from '@lib/data/projects';
import styles from './ProjectCard.module.scss';

interface ProjectCardProps {
  project: Project;
}

/**
 * ProjectsSection의 행이 펼치는 프로젝트 본문.
 *
 * 전부 항목명 위에 내용이 오는 구조다. 왼쪽은 좁은 필드 레일, 오른쪽은 리드
 * 문장과 라벨이 붙은 그룹들. 항목명은 11px mono에 --color-muted, 내용은 본문
 * 서체에 먹색이다. 서체·크기·굵기·명도가 모두 다른 이유는, 크기가 1px 차이
 * 나는 두 가지는 계층이 아니기 때문이다.
 *
 * 그룹의 순서가 곧 읽는 순서다 — 무엇이 문제였나, 무엇을 바꿨나, 그래서
 * 무엇이 달라졌나(RESULTS), 무엇을 만들었나(HIGHLIGHTS). 성과가 구현 목록보다
 * 항상 위에 온다. 그 뒤가 그 프로젝트의 증거이고, 실제로 가진 것에 따라
 * 달라진다 — 다이어그램, 화면, 고객사 원장, 또는 보여줄 수 없다는 사유.
 */
export default function ProjectCard({ project }: ProjectCardProps) {
  const t = useTranslations('projects');
  const a11y = useTranslations('a11y');
  const {
    key,
    type,
    period,
    techStack,
    legacyStack,
    resultKeys,
    highlightKeys,
    decisionKeys,
    shots,
    links,
  } = project;
  const item = (path: string) => `items.${key}.${path}`;
  // 소속은 업무 프로젝트에만 있다. 키가 없으면 그 칸을 그리지 않는다.
  const hasOrg = t.has(item('org'));

  return (
    <div className={styles.panel}>
      <dl className={styles.rail}>
        <div className={styles.field}>
          <dt className={styles.key}>{t('typeLabel')}</dt>
          <dd className={styles.value}>
            {t(type === 'work' ? 'typeBadgeWork' : 'typeBadgePersonal')}
          </dd>
        </div>
        {hasOrg && (
          <div className={styles.field}>
            <dt className={styles.key}>{t('orgLabel')}</dt>
            <dd className={styles.value}>{t(item('org'))}</dd>
          </div>
        )}
        {period && (
          <div className={styles.field}>
            <dt className={styles.key}>{t('periodLabel')}</dt>
            <dd className={styles.value}>{period}</dd>
          </div>
        )}
        <div className={styles.field}>
          <dt className={styles.key}>{t('roleLabel')}</dt>
          <dd className={styles.value}>{t(item('role'))}</dd>
        </div>
        {(links?.live || links?.github) && (
          <div className={styles.field}>
            <dt className={styles.key}>{t('linkLabel')}</dt>
            {/* 서비스와 저장소는 다른 목적지라 따로 적는다. 없는 쪽은
                그리지 않는다. */}
            <dd className={styles.value}>
              {links.live && (
                <a
                  href={links.live}
                  className={styles.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('linkLive')}
                  <span className="sr-only"> {a11y('newWindow')}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
              {links.github && (
                <a
                  href={links.github}
                  className={styles.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('linkGithub')}
                  <span className="sr-only"> {a11y('newWindow')}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              )}
            </dd>
          </div>
        )}
      </dl>

      <div className={styles.body}>
        {/* 라벨이 없는 유일한 블록이고 나머지보다 한 단계 크고 진하다.
            그래서 리드로 읽힌다. */}
        <p className={styles.description}>{t(item('summary'))}</p>

        {project.hasProblem && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('problemLabel')}</h4>
            <p className={styles.prose}>{t(item('problem'))}</p>
          </section>
        )}

        {project.hasBackstory && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('backstoryLabel')}</h4>
            <p className={styles.prose}>{t(item('backstory'))}</p>
          </section>
        )}

        {decisionKeys && decisionKeys.length > 0 && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('decisionsLabel')}</h4>
            <DecisionTable projectKey={key} decisionKeys={decisionKeys} />
          </section>
        )}

        <section className={styles.group}>
          <h4 className={styles.groupKey}>{t('resultsLabel')}</h4>
          {/* 수치가 있는 줄만 수치를 세운다. 수치가 없는 성과에 숫자처럼
              보이는 것을 붙이지 않는다 — 데이터가 아닌 것을 데이터처럼
              보이게 하지 않는다(DESIGN.md). */}
          <ul className={styles.results}>
            {resultKeys.map((rKey) => {
              const valueKey = item(`results.${rKey}.value`);
              return (
                <li key={rKey} className={styles.result}>
                  {t.has(valueKey) && (
                    <strong className={styles.figure}>{t(valueKey)}</strong>
                  )}
                  <span className={styles.resultLabel}>
                    {t(item(`results.${rKey}.label`))}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className={styles.group}>
          <h4 className={styles.groupKey}>{t('highlightsLabel')}</h4>
          <ul className={styles.highlights}>
            {highlightKeys.map((hKey) => (
              <li key={hKey} className={styles.highlight}>
                {t(item(`highlights.${hKey}`))}
              </li>
            ))}
          </ul>
        </section>

        {project.hasMethod && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('methodLabel')}</h4>
            <p className={styles.prose}>{t(item('method'))}</p>
          </section>
        )}

        {project.diagram && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('diagramLabel')}</h4>
            <LobbyArchitecture />
          </section>
        )}

        {shots && shots.length > 0 && (
          <section className={styles.group}>
            {/* 힌트는 제목 밖에 둔다. 안에 두면 제목 목록에 "눌러서 크게
                보기"까지 제목으로 읽힌다. */}
            <div className={styles.groupKey}>
              <h4>
                {t('shotsLabel')} · {shots.length}
              </h4>
              <span className={styles.hint}>{t('shotsHint')}</span>
            </div>
            <ProjectShots projectKey={key} shots={shots} />
          </section>
        )}

        {project.ledger && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('ledgerLabel')}</h4>
            <PublishingLedger />
          </section>
        )}

        {project.confidential && (
          <section className={styles.group}>
            <h4 className={styles.groupKey}>{t('accessLabel')}</h4>
            <p className={styles.sealed}>
              <Lock size={14} aria-hidden="true" />
              {t('confidential')}
            </p>
          </section>
        )}

        <section className={styles.group}>
          <h4 className={styles.groupKey}>
            {t('stackLabel')} · {techStack.length}
          </h4>
          <ul className={styles.chips}>
            {techStack.map((tech) => (
              <li key={tech} className={styles.chip}>
                {tech}
              </li>
            ))}
          </ul>
          {legacyStack && (
            // 이전 버전의 스택. 같은 칩이지만 흐리게, 앞에 라벨을 붙여
            // 지금 스택과 섞이지 않게 한다.
            <div className={styles.legacy}>
              <span className={styles.legacyKey}>{t('legacyStackLabel')}</span>
              <ul className={styles.chips}>
                {legacyStack.map((tech) => (
                  <li key={tech} className={styles.chipLegacy}>
                    {tech}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
