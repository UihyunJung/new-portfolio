'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';
import { Copy, Check, Download } from 'lucide-react';
import SectionWrapper from '@components/@atoms/SectionWrapper';
import SectionHeading from '@components/@atoms/SectionHeading';
import { socialLinks } from '@lib/data/socialLinks';
import type { Resume } from '@lib/resume';
import styles from './ContactSection.module.scss';

const EMAIL = 'uihyun.jung@gmail.com';

interface ContactSectionProps {
  /** 이 로케일의 이력서 PDF. 파일이 없으면 링크를 그리지 않는다. */
  resume?: Resume;
}

export default function ContactSection({ resume }: ContactSectionProps) {
  const t = useTranslations('contact');
  const a11y = useTranslations('a11y');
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
    </SectionWrapper>
  );
}
