import { useTranslations } from 'next-intl';
import styles from './LobbyArchitecture.module.scss';

const ARROW = 'lobby-arch-arrow';

/**
 * 로비 v2의 데이터 흐름. 화면을 공개할 수 없는 프로젝트라 스크린샷 자리에
 * 구조를 그린다.
 *
 * 직접 그린 SVG다. 이미지 파일이 아니라서 색이 테마 토큰을 따르고, 글자가
 * 번역 파일에서 오며, 확대해도 흐려지지 않는다. 세로로 긴 판형(360 단위
 * 폭)인 이유는 휴대폰 폭에서도 글자가 10px 아래로 내려가지 않게 하기
 * 위해서다 — 가로로 넓게 그리면 375px 화면에서 절반 이하로 줄어든다.
 *
 * 사내 고유 명칭은 없다. 상자는 역할 이름(상태 저장소, 프록시, 서버)이다.
 *
 * 화살표는 데이터가 흐르는 방향이다. 프록시만 양방향(조회와 변경)이다.
 */
export default function LobbyArchitecture() {
  const t = useTranslations('projects.items.lobby.diagram');

  return (
    <svg
      className={styles.diagram}
      viewBox="0 0 360 484"
      role="img"
      aria-labelledby="lobby-arch-title lobby-arch-desc"
    >
      <title id="lobby-arch-title">{t('title')}</title>
      <desc id="lobby-arch-desc">{t('desc')}</desc>

      <defs>
        <marker
          id={ARROW}
          markerWidth="6"
          markerHeight="6"
          refX="5"
          refY="3"
          orient="auto-start-reverse"
        >
          <path d="M0 0 L6 3 L0 6 z" className={styles.head} />
        </marker>
      </defs>

      {/* ---- 화면 ---- */}
      <rect className={styles.boxStrong} x="20" y="12" width="320" height="40" />
      <text className={styles.title} x="180" y="37" textAnchor="middle">
        {t('ui')}
      </text>

      {/* ---- 두 저장소 ---- */}
      <rect className={styles.box} x="20" y="92" width="150" height="56" />
      <text className={styles.title} x="95" y="116" textAnchor="middle">
        {t('client')}
      </text>
      <text className={styles.note} x="95" y="134" textAnchor="middle">
        {t('clientNote')}
      </text>

      <rect className={styles.box} x="190" y="92" width="150" height="56" />
      <text className={styles.title} x="265" y="116" textAnchor="middle">
        {t('server')}
      </text>
      <text className={styles.note} x="265" y="134" textAnchor="middle">
        {t('serverNote')}
      </text>

      <path className={styles.edge} d="M95 92 V55" markerEnd={`url(#${ARROW})`} />
      <text className={styles.edgeLabel} x="103" y="77">
        {t('read')}
      </text>
      <path
        className={styles.edge}
        d="M265 92 V55"
        markerEnd={`url(#${ARROW})`}
      />
      <text className={styles.edgeLabel} x="273" y="77">
        {t('read')}
      </text>

      {/* ---- 소켓과 프록시 ---- */}
      <rect className={styles.box} x="20" y="192" width="150" height="56" />
      <text className={styles.title} x="95" y="216" textAnchor="middle">
        {t('socket')}
      </text>
      <text className={styles.note} x="95" y="234" textAnchor="middle">
        {t('socketNote')}
      </text>

      <rect className={styles.box} x="190" y="192" width="150" height="56" />
      <text className={styles.title} x="265" y="225" textAnchor="middle">
        {t('proxy')}
      </text>

      {/* 소켓 메시지는 두 저장소를 모두 갱신한다. */}
      <path
        className={styles.edge}
        d="M95 192 V151"
        markerEnd={`url(#${ARROW})`}
      />
      <text className={styles.edgeLabel} x="103" y="176">
        {t('patch')}
      </text>
      <path
        className={styles.edge}
        d="M170 206 H180 V132 H187"
        markerEnd={`url(#${ARROW})`}
      />

      <path
        className={styles.edge}
        d="M265 189 V151"
        markerStart={`url(#${ARROW})`}
        markerEnd={`url(#${ARROW})`}
      />
      <text className={styles.edgeLabel} x="273" y="176">
        {t('fetch')}
      </text>

      {/* ---- 서버 ---- */}
      <rect className={styles.box} x="20" y="292" width="320" height="40" />
      <text className={styles.title} x="180" y="317" textAnchor="middle">
        {t('api')}
      </text>

      <path
        className={styles.edge}
        d="M95 292 V251"
        markerEnd={`url(#${ARROW})`}
      />
      <path
        className={styles.edge}
        d="M265 289 V251"
        markerStart={`url(#${ARROW})`}
        markerEnd={`url(#${ARROW})`}
      />

      {/* ---- i18n 파이프라인 ---- 런타임 흐름과 별개라 선으로 갈라 둔다. */}
      <path className={styles.divider} d="M20 356 H340" />
      <text className={styles.section} x="20" y="378">
        {t('i18n')}
      </text>

      <rect className={styles.box} x="20" y="392" width="150" height="32" />
      <text className={styles.step} x="95" y="412" textAnchor="middle">
        {t('i18nScan')}
      </text>
      <rect className={styles.box} x="190" y="392" width="150" height="32" />
      <text className={styles.step} x="265" y="412" textAnchor="middle">
        {t('i18nSheet')}
      </text>
      <rect className={styles.box} x="190" y="440" width="150" height="32" />
      <text className={styles.step} x="265" y="460" textAnchor="middle">
        {t('i18nJson')}
      </text>
      <rect className={styles.box} x="20" y="440" width="150" height="32" />
      <text className={styles.step} x="95" y="460" textAnchor="middle">
        {t('i18nRender')}
      </text>

      {/* 스캔 ↔ 시트는 양방향(업로드와 다운로드), 그 뒤는 한 방향. */}
      <path
        className={styles.edge}
        d="M173 408 H187"
        markerStart={`url(#${ARROW})`}
        markerEnd={`url(#${ARROW})`}
      />
      <path
        className={styles.edge}
        d="M265 424 V437"
        markerEnd={`url(#${ARROW})`}
      />
      <path
        className={styles.edge}
        d="M190 456 H173"
        markerEnd={`url(#${ARROW})`}
      />
    </svg>
  );
}
