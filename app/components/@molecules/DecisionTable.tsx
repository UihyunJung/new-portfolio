import { useTranslations } from 'next-intl';
import styles from './DecisionTable.module.scss';

interface DecisionTableProps {
  projectKey: string;
  decisionKeys: string[];
}

/**
 * 기술 결정 표 — 영역 / v1 / v2 / 바꾼 이유.
 *
 * 진짜 `<table>`이다. 네 열이 서로 대응하는 표 데이터라, 스크린 리더가 셀을
 * 읽을 때 "상태 관리, v2, Jotai"처럼 행·열 머리를 함께 읽어 줘야 뜻이 통한다.
 * 좁은 화면에서는 CSS가 행을 세로로 쌓고, 그때는 각 셀이 `data-label`로 자기
 * 열 이름을 앞에 붙인다(가로로 넘치는 표를 만들지 않기 위해서다).
 */
export default function DecisionTable({
  projectKey,
  decisionKeys,
}: DecisionTableProps) {
  const t = useTranslations('projects');
  const cell = (key: string, column: string) =>
    t(`items.${projectKey}.decisions.${key}.${column}`);

  return (
    <table className={styles.table}>
      <caption className="sr-only">{t('decisionsCaption')}</caption>
      <thead>
        <tr>
          <th scope="col">{t('decisionArea')}</th>
          <th scope="col">v1</th>
          <th scope="col">v2</th>
          <th scope="col">{t('decisionWhy')}</th>
        </tr>
      </thead>
      <tbody>
        {decisionKeys.map((key) => (
          <tr key={key}>
            <th scope="row">{cell(key, 'area')}</th>
            <td data-label="v1" className={styles.from}>
              {cell(key, 'v1')}
            </td>
            <td data-label="v2" className={styles.to}>
              {cell(key, 'v2')}
            </td>
            <td data-label={t('decisionWhy')} className={styles.why}>
              {cell(key, 'why')}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
