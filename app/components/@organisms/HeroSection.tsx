'use client';

import { useTranslations } from 'next-intl';
import { ArrowRight, Download } from 'lucide-react';
import { scrollToSection } from '@lib/scrollTo';
import SplitText from '@components/@atoms/SplitText';
import StatValue from '@components/@atoms/StatValue';
import HeroCanvas from '@components/@atoms/HeroCanvas';
import useMagnetic from '@hooks/useMagnetic';
import usePointerField from '@hooks/usePointerField';
import { TICKER_SKILL_NAMES } from '@lib/data/skills';
import type { Resume } from '@lib/resume';
import styles from './HeroSection.module.scss';

// 여기 값은 전부 프로젝트의 데이터 파일에서 온다 — skills.ts, projects.ts,
// experience.ts. 지어낸 값은 없다. 테스트 수치는 로비 v2 저장소의 E2E
// 시나리오 27개와 Vitest 테스트 약 300개다.
const SPEC = [
  { key: 'EXPERIENCE', i18nKey: 'years' },
  { key: 'CORE', value: 'React · Next.js · TypeScript' },
  { key: 'STATE', value: 'Jotai · TanStack Query' },
  { key: 'TESTING', value: 'Playwright E2E 27 · Vitest 300' },
  { key: 'I18N', value: 'next-intl · 11 locales' },
] as const;

// 진입은 처음부터 끝까지 CSS이고, 의도적이다. JS 진입은 숨김 상태를 서버
// HTML에 기록하므로 소개문과 CTA, 스펙 패널 전체가 하이드레이션 전까지
// 안 보이고, 하이드레이션이 실패하면 영구히 안 보인다. 블록 단위 큐는
// HeroSection.module.scss의 키프레임 옆에 있고, 여기서 타이밍을 넘겨야 하는
// 건 쪼개진 두 줄뿐이다.
const NAME_CUE = 180;
const NAME_STEP = 70;
const ROLE_CUE = 470;
const ROLE_STEP = 90;

interface HeroSectionProps {
  /** 이 로케일의 이력서 PDF. 파일이 없으면 버튼을 그리지 않는다. */
  resume?: Resume;
}

// 한 화면짜리 히어로. 이름·직함·한 줄 소개·CTA와 프로필 패널이 스크롤 없이
// 전부 보인다. 스크롤로 넘기는 장면은 없다 — 이유는 SCSS 머리말에.
export default function HeroSection({ resume }: HeroSectionProps) {
  const t = useTranslations('hero');
  // 스테이지가 커서 스포트라이트의 기준이자 캔버스 진행률의 기준이다.
  const stageRef = usePointerField<HTMLDivElement>();
  const ctaRef = useMagnetic<HTMLButtonElement>();

  return (
    <section id="hero" className={styles.hero}>
      <div className={styles.stage} ref={stageRef}>
        {/* 분위기 층. 액센트 빛이 가로지르는 규칙선 밭 — 페이지에서 커서를
            따라가는 것이 있는 유일한 곳이다. */}
        <div className={styles.field} aria-hidden="true">
          <span className={styles.grid} />
          <span className={styles.spot} />
          <span className={styles.sweep} />
          <HeroCanvas subjectRef={stageRef} className={styles.canvas} />
        </div>

        <div className={styles.shell}>
          <div className={styles.lede}>
            {/* 소제목이 아니라 인사말 — 문장 대소문자, 본문 서체, 자간
                없음. 데이터시트를 건네기 전에 페이지가 먼저 인사해야
                한다. */}
            <p className={styles.greeting}>{t('greeting')}</p>

            <h1 className={styles.name}>
              <SplitText delay={NAME_CUE} step={NAME_STEP}>
                {t('name')}
              </SplitText>
            </h1>

            {/* 글자가 아니라 단어 단위로 나눈다. mono 디스플레이 크기에서
                이 줄은 휴대폰 화면 하나 폭이라, 글자 마스크로 두면
                브라우저가 단어 중간에서 줄을 바꾼다. */}
            <p className={styles.role}>
              <SplitText by="word" delay={ROLE_CUE} step={ROLE_STEP}>
                {t('title')}
              </SplitText>
              <span className={styles.roleRule} aria-hidden="true" />
            </p>

            <p className={styles.description}>{t('description')}</p>

            <div className={styles.actions}>
              <button
                type="button"
                ref={ctaRef}
                className={styles.primary}
                onClick={() => scrollToSection('projects')}
              >
                {t('ctaProjects')}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
              {/* 내려받기라 버튼이 아니라 링크다. download 속성이 새 탭에서
                  PDF를 여는 대신 파일로 저장하게 하고, 저장될 이름도 정한다. */}
              {resume && (
                <a
                  href={resume.href}
                  download={resume.filename}
                  className={styles.secondary}
                >
                  {t('ctaResume')}
                  <Download size={14} aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                className={styles.secondary}
                onClick={() => scrollToSection('contact')}
              >
                {t('ctaContact')}
              </button>
            </div>
          </div>

          {/* 아티팩트 슬롯. 타이포그래피 프레임 — 위 규칙선, 라벨, 아래
              규칙선. 윈도우 크롬을 다시 그리지 않는다. 다섯 행이 처음부터
              전부 있다. */}
          <div className={styles.spec}>
            {/* 제목은 dl 밖에. dl의 직접 자식은 dt/dd 그룹뿐이어야 한다. */}
            <p className={styles.specHead}>
              <span className={styles.specTitle}>{t('specTitle')}</span>
            </p>
            <dl>
              {SPEC.map((row) => (
                <div key={row.key} className={styles.specRow}>
                  <dt className={styles.specKey}>{row.key}</dt>
                  <dd className={styles.specValue}>
                    {'i18nKey' in row ? (
                      <StatValue>{t(`spec.${row.i18nKey}`)}</StatValue>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <span className={styles.cue} aria-hidden="true">
          <span className={styles.cueRail} />
          <span className={styles.cueText}>SCROLL</span>
        </span>

        {/* 흐르는 스택. 아래 스킬 시트의 장식적 반복이라, 두 번 읽히지 않도록
            읽기 순서에서 숨긴다. 주력 기술만 흐른다 — 써 본 적 있는 것까지
            다 흘리면 무엇을 주로 쓰는지가 묻힌다. 스테이지의 마지막 행이라
            첫 화면의 바닥에 앉는다. */}
        <div className={styles.ticker} aria-hidden="true">
          <div className={styles.tickerTrack}>
            {[0, 1].map((copy) => (
              <p key={copy} className={styles.tickerRun}>
                {TICKER_SKILL_NAMES.map((name) => (
                  <span key={name} className={styles.tickerItem}>
                    {name}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
