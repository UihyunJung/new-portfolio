/**
 * 주력과 사용 경험을 가른다.
 *
 * `core`는 지금 업무에서 주로 쓰는 것이고, `used`는 이전 프로젝트에서 썼거나
 * 보조로 쓰는 것이다. 전부 같은 무게로 나열하면 "무엇을 잘하는가"라는 질문에
 * 답이 안 된다 — Recoil과 Jotai가 나란히 있으면 둘 다 현재형으로 읽힌다.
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
      used('Web Accessibility'),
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
      used('Git'),
      used('Docker'),
      used('Vercel'),
      used('Storybook'),
      used('Gulp'),
      used('ESLint'),
      used('Prettier'),
    ],
  },
  {
    key: 'libraries',
    skills: [
      core('next-intl'),
      used('WebSocket'),
      used('Motion / React'),
      used('react-hook-form'),
      used('Zod'),
    ],
  },
];

/** 히어로 티커가 흘리는 목록. 주력만, 시트에 적힌 순서대로. */
export const CORE_SKILL_NAMES = skillCategories.flatMap((category) =>
  category.skills
    .filter((skill) => skill.level === 'core')
    .map((skill) => skill.name),
);
