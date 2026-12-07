/**
 * 주력과 사용 경험을 가른다.
 *
 * `core`는 지금 업무에서 주로 쓰는 것이고(시트에서 굵게 보인다), `used`는
 * 이전 프로젝트에서 썼거나 보조로 쓰는 것이다. 전부 같은 무게로 나열하면
 * "무엇을 잘하는가"라는 질문에 답이 안 된다 — Recoil과 Jotai가 나란히 있으면
 * 둘 다 현재형으로 읽힌다.
 */
export type SkillLevel = 'core' | 'used';

export interface Skill {
  name: string;
  level: SkillLevel;
}

export interface SkillCategory {
  key: string;
  skills: Skill[];
}

const core = (name: string): Skill => ({ name, level: 'core' });
const used = (name: string): Skill => ({ name, level: 'used' });

export const skillCategories: SkillCategory[] = [
  {
    key: 'frontend',
    skills: [
      core('React'),
      core('Next.js'),
      core('TypeScript'),
      used('JavaScript'),
      used('HTML5'),
      used('jQuery'),
    ],
  },
  {
    key: 'styling',
    skills: [
      core('SCSS Modules'),
      used('SCSS / Sass'),
      used('Responsive Design'),
      core('Web Accessibility'),
    ],
  },
  {
    key: 'stateManagement',
    skills: [
      core('Jotai'),
      core('TanStack Query'),
      used('Recoil'),
      used('SWR'),
    ],
  },
  {
    key: 'testing',
    skills: [
      core('Playwright'),
      core('Vitest'),
      used('Jest'),
      used('Testing Library'),
    ],
  },
  {
    key: 'tools',
    skills: [
      core('Git'),
      used('Docker'),
      used('Vercel'),
      core('Storybook'),
      used('Gulp'),
      core('ESLint'),
      core('Prettier'),
    ],
  },
  {
    key: 'libraries',
    skills: [
      core('next-intl'),
      used('WebSocket'),
      core('Motion / React'),
      used('react-hook-form'),
      used('Zod'),
    ],
  },
];

/**
 * 히어로 티커가 흘리는 목록.
 *
 * 시트의 `core`에서 뽑지 않고 따로 적는다. 시트에서 굵게 보일 항목은 Git이나
 * ESLint처럼 늘 쓰는 도구까지 넓어졌는데, 티커는 "무엇으로 만드는 사람인가"를
 * 한 줄로 흘리는 자리라 그것들까지 실으면 요점이 묻힌다.
 */
export const TICKER_SKILL_NAMES = [
  'React',
  'Next.js',
  'TypeScript',
  'SCSS Modules',
  'Jotai',
  'TanStack Query',
  'Playwright',
  'Vitest',
  'next-intl',
];
