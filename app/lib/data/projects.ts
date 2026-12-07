export interface ProjectShot {
  /**
   * 파일 이름이자 메시지 키. `public/images/projects/` 아래 두 파일
   * (`<id>-thumb.jpg`는 스트립용, `<id>.jpg`는 뷰어용)과
   * `projects.items.<key>.shots.<id>`의 캡션으로 이어진다.
   */
  id: string;
  /** 원본 이미지의 고유 크기. 로드되는 동안 레이아웃이 밀리지 않게 한다. */
  width: number;
  height: number;
}

/**
 * 프로젝트 하나. 문장은 전부 메시지 파일(`projects.items.<key>`)에 있고,
 * 여기에는 어떤 블록이 있는지와 번역하지 않는 값만 둔다.
 *
 * 메시지 쪽 구조:
 *   title · role · headline(접힌 행의 한 줄 성과) · summary
 *   problem?   — `hasProblem`
 *   backstory? — `hasBackstory`
 *   results.<resultKey>    { value?, label }  수치가 없으면 value를 뺀다
 *   highlights.<highlightKey>
 *   decisions.<decisionKey> { area, v1, v2, why }
 *   method?    — `hasMethod`
 *
 * results와 highlights를 가른 이유: 앞은 "무엇이 달라졌는가"(셀 수 있는
 * 결과)이고 뒤는 "무엇을 만들었는가"(구현)다. 한 목록에 섞으면 읽는 사람이
 * 성과를 구현 설명 사이에서 골라내야 한다.
 */
export interface Project {
  key: string;
  type: 'work' | 'personal';
  /** 업무 프로젝트의 기간. 소속 이름은 메시지의 `org`에 있다. */
  period?: string;
  techStack: string[];
  /** 이전 버전의 스택. 지금 스택 아래에 따로 적는다. */
  legacyStack?: string[];
  resultKeys: string[];
  highlightKeys: string[];
  /** 무엇이 문제였는지를 적는다. */
  hasProblem?: boolean;
  /** 이 프로젝트 이전 단계(v1)에서 한 일을 한 줄로 적는다. */
  hasBackstory?: boolean;
  /** 개발 방식을 구현 목록과 따로 한 줄로 적는다. */
  hasMethod?: boolean;
  /** 기술 결정 표의 행. 순서 그대로 그린다. */
  decisionKeys?: string[];
  /** 화면 대신 아키텍처 다이어그램을 그린다. */
  diagram?: boolean;
  /** 스크린샷. 스트립과 뷰어가 보여주는 순서 그대로. */
  shots?: ProjectShot[];
  /**
   * NDA 대상 작업. 화면이 들어갈 자리에 그 사실을 적는다. 빈 칸은 사유가
   * 아니라 누락으로 읽히기 때문이다.
   */
  confidential?: boolean;
  /** 화면이 들어갈 자리에 25건 고객사 원장을 렌더링한다. */
  ledger?: boolean;
  /** 없는 링크는 그리지 않는다. */
  links?: {
    live?: string;
    github?: string;
  };
}

export const projects: Project[] = [
  {
    // v1과 v2를 한 사례로 묶었다. 따로 두면 같은 제품이 목록의 두 칸을
    // 차지하고, 정작 말하려는 것(무엇을 왜 바꿨는가)이 둘 사이에 끼어 사라진다.
    key: 'lobby',
    type: 'work',
    period: '2024.10 — 2026.03',
    techStack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Jotai',
      'TanStack Query',
      'SCSS Modules',
      'next-intl',
      'Motion / React',
      'WebSocket',
      'Playwright',
      'Vitest',
    ],
    legacyStack: ['Next.js 14', 'React 18', 'Recoil', 'SWR', 'next-auth'],
    resultKeys: ['r1', 'r2', 'r3'],
    highlightKeys: ['h1', 'h2', 'h3', 'h4'],
    hasProblem: true,
    hasBackstory: true,
    decisionKeys: ['state', 'data', 'testing', 'framework'],
    diagram: true,
    confidential: true,
  },
  {
    key: 'publishing',
    type: 'work',
    period: '2017.12 — 2023.09',
    techStack: [
      'HTML5',
      'CSS3',
      'SCSS / Sass',
      'JavaScript',
      'jQuery',
      'Gulp',
      'Web Accessibility',
    ],
    resultKeys: ['r1', 'r2', 'r3'],
    highlightKeys: ['h1', 'h2', 'h3'],
    ledger: true,
  },
  {
    key: 'reviewAnalyzer',
    type: 'personal',
    techStack: [
      'Chrome MV3',
      'TypeScript',
      'Vite',
      'Vitest',
      'Cloudflare Workers',
      'Supabase',
      'Gemini API',
      'Paddle Billing',
    ],
    resultKeys: ['r1', 'r2'],
    highlightKeys: ['h1', 'h2', 'h3'],
    hasMethod: true,
    shots: [
      { id: 'review-analyzer-1', width: 1000, height: 626 },
      { id: 'review-analyzer-2', width: 1000, height: 626 },
      { id: 'review-analyzer-3', width: 1000, height: 626 },
      { id: 'review-analyzer-4', width: 1000, height: 626 },
      { id: 'review-analyzer-5', width: 1000, height: 626 },
    ],
    links: {
      live: 'https://chromewebstore.google.com/detail/place-review-analyzer-for/okcpoanbjoeajobklbobjbhhmlfkljeg',
      github: 'https://github.com/UihyunJung/review-analyzer',
    },
  },
  {
    key: 'averageDown',
    type: 'personal',
    techStack: [
      'Chrome MV3',
      'Vanilla JS',
      'Vite',
      'Vercel Serverless',
      'Upstash Redis',
      'Paddle Billing',
    ],
    resultKeys: ['r1', 'r2', 'r3'],
    highlightKeys: ['h1', 'h2', 'h3'],
    hasMethod: true,
    shots: [
      { id: 'average-down-1', width: 1000, height: 626 },
      { id: 'average-down-2', width: 1000, height: 626 },
      { id: 'average-down-3', width: 1000, height: 626 },
      { id: 'average-down-4', width: 1000, height: 626 },
      { id: 'average-down-5', width: 1000, height: 626 },
    ],
    links: {
      live: 'https://chromewebstore.google.com/detail/stock-average-down-calcul/dbadoampjeambpjcanmfaadkjibpgefl',
      github: 'https://github.com/UihyunJung/average-down-extension',
    },
  },
  {
    key: 'noopdaaBlog',
    type: 'personal',
    techStack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Turborepo',
      'Supabase',
      'TailwindCSS',
      'Recharts',
      'Zod',
      'Resend',
    ],
    resultKeys: ['r1', 'r2'],
    highlightKeys: ['h1', 'h2'],
    shots: [
      { id: 'noopdaa-blog-1', width: 1000, height: 852 },
      { id: 'noopdaa-blog-2', width: 1000, height: 852 },
      { id: 'noopdaa-blog-3', width: 1000, height: 615 },
      { id: 'noopdaa-blog-4', width: 1000, height: 860 },
      { id: 'noopdaa-blog-5', width: 1000, height: 856 },
    ],
    links: {
      live: 'https://noopdaa.com',
      github: 'https://github.com/UihyunJung/noopdaa-blog',
    },
  },
];
