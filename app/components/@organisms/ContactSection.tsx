'use client';

import { useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import clsx from 'clsx';
import { ArrowUpRight, Copy, Check, Download } from 'lucide-react';
import SectionWrapper from '@components/@atoms/SectionWrapper';
import SectionHeading from '@components/@atoms/SectionHeading';
import { socialLinks } from '@lib/data/socialLinks';
import type { Resume } from '@lib/resume';
import type { WritingPost } from '@lib/writing';
import styles from './ContactSection.module.scss';

const EMAIL = 'uihyun.jung@gmail.com';

interface ContactSectionProps {
  /** 이 로케일의 이력서 PDF. 파일이 없으면 링크를 그리지 않는다. */
  resume?: Resume;
  /** 블로그 RSS의 최신 글. 피드를 못 읽으면 빈 배열이고 블록을 그리지 않는다. */
  posts: WritingPost[];
}

export default function ContactSection({
  resume,
  posts,
}: ContactSectionProps) {
  const t = useTranslations('contact');
  const a11y = useTranslations('a11y');
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* 클립보드 API를 쓸 수 없는 경우(예: 비보안 컨텍스트) — 조용히 넘긴다 */
    }
  };

  return (
    <SectionWrapper id="contact">
      <SectionHeading>{t('heading')}</SectionHeading>
      {/* 지금 상태 한 줄. 연락할지 말지를 정하는 정보라 안내문보다 먼저
          온다. 점은 장식이다. */}
      <p className={styles.status}>
        <span className={styles.statusDot} aria-hidden="true" />
        {t('status')}
      </p>
      <p className={styles.description}>{t('description')}</p>

      <div className={styles.emailRow}>
        {/* 타이포그래피 링크 — 그라데이션 글자 채움이 아니라 단색 잉크. */}
        <a href={`mailto:${EMAIL}`} className={styles.email}>
          {EMAIL}
        </a>
        <button
          type="button"
          className={styles.copyBtn}
          onClick={copyEmail}
          data-state={copied ? 'success' : 'idle'}
        >
          {/* 두 표시를 항상 마운트해 둬야 교체가 툭 튀지 않고 크로스페이드가
              된다. 조건부 렌더는 전이할 출발점이 없다. */}
          <span className={styles.copyIcon} aria-hidden="true">
            <Copy size={13} className={styles.copyIdle} />
            <Check size={13} className={styles.copyDone} />
          </span>
          {copied ? t('copied') : t('copy')}
        </button>
        {/* 버튼 글자만 바뀌면 스크린 리더는 성공을 모른다. 상태 리전은 항상
            있어야 하고 내용만 바뀌어야 고지된다. */}
        <span role="status" className="sr-only">
          {copied ? t('copied') : ''}
        </span>
      </div>

      <ul className={styles.links}>
        {resume && (
          <li>
            <a
              href={resume.href}
              download={resume.filename}
              className={clsx(styles.link, styles.linkProse)}
            >
              {t('resume')}
              <Download size={13} aria-hidden="true" />
            </a>
          </li>
        )}
        {socialLinks
          .filter((link) => link.icon !== 'email')
          .map((link) => (
            <li key={link.key}>
              <a
                href={link.href}
                className={styles.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t(`links.${link.key}`)}
                <span className="sr-only"> {a11y('newWindow')}</span>
              </a>
            </li>
          ))}
      </ul>

      {/* 블로그의 최신 글 세 개. 페이지(서버)가 RSS를 읽어 넘겨준다.
          연락 수단이 아니라 읽을거리라 위의 링크 줄과 한 묶음으로 보이면
          안 된다 — 프로젝트·경력 목록과 같은 문법(굵은 규칙선, 제목, 헤어라인
          행)으로 따로 선다.

          블로그가 한국어라 제목은 두 언어판 모두 원제이고, 영어판에서도
          리더가 한국어로 읽도록 lang을 붙인다. "새 창" 안내는 페이지의 언어로
          되돌린다. */}
      {posts.length > 0 && (
        <section className={styles.writing} aria-labelledby="writing-heading">
          <div className={styles.writingHead}>
            <h3 id="writing-heading" className={styles.writingTitle}>
              {t('writingHeading')}
            </h3>
            <a
              href="https://noopdaa.com"
              className={styles.link}
              target="_blank"
              rel="noopener noreferrer"
            >
              noopdaa.com
              <span className="sr-only"> {a11y('newWindow')}</span>
            </a>
          </div>
          <ol className={styles.writingList}>
            {posts.map((post, i) => (
              <li key={post.href} className={styles.writingItem}>
                <span className={styles.writingNum} aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <a
                  href={post.href}
                  className={styles.writingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  lang="ko"
                >
                  {post.title}
                  <span className="sr-only" lang={locale}>
                    {' '}
                    {a11y('newWindow')}
                  </span>
                </a>
                <ArrowUpRight
                  size={14}
                  className={styles.writingArrow}
                  aria-hidden="true"
                />
              </li>
            ))}
          </ol>
        </section>
      )}
    </SectionWrapper>
  );
}
