/**
 * 경력 한 줄. 문장은 메시지 파일(`experience.items.<key>`)에 있다.
 *
 *   company · role
 *   bullets.<bulletKey>  — 역할 아래의 성과 불릿
 *   description          — 불릿이 없는 항목의 한 줄 설명
 */
export interface Experience {
  key: string;
  period: string;
  bulletKeys?: string[];
  /**
   * 한 항목으로 접어 둔 여러 회사. 같은 직무로 짧게 이어진 초기 경력이라,
   * 각자 한 행씩 차지하면 지금 직무와 관련이 먼 세 줄이 목록의 절반이 된다.
   * 펼치면 회사별로 보인다.
   */
  children?: Experience[];
}

export const experiences: Experience[] = [
  {
    key: 'doubledown',
    period: '2024.10 — 2026.03',
    bulletKeys: ['b1', 'b2', 'b3'],
  },
  {
    key: 'darum',
    period: '2017.12 — 2023.09',
    bulletKeys: ['b1', 'b2'],
  },
  {
    key: 'hexafactory',
    period: '2014.08 — 2017.01',
    bulletKeys: ['b1'],
  },
  {
    key: 'planner',
    period: '2008.02 — 2010.08',
    children: [
      { key: 'itline', period: '2009.05 — 2010.08' },
      { key: 'ise', period: '2008.07 — 2009.02' },
      { key: 'opinity', period: '2008.02 — 2008.06' },
    ],
  },
];
