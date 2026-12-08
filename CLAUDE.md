# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

디자인 시스템의 결정과 제약은 **[DESIGN.md](./DESIGN.md)** 에 있다. 색·모션·
타이포를 건드리기 전에 먼저 읽을 것.

## Commands

```bash
npm run dev        # 개발 서버 (localhost:3000)
npm run build      # 프로덕션 빌드 + 타입 체크
npm run lint       # ESLint
npm run start      # 프로덕션 서버
npm run typecheck  # tsc --noEmit
npm run test:e2e   # Playwright 스모크 테스트 (먼저 npm run build)
npm run fonts:subset  # Wanted Sans 서브셋 다시 굽기 (문구를 고친 뒤)
npm run fonts:check   # 사이트의 모든 글자가 서브셋에 있는지 검사
npm run verify     # 위의 검사 전부: lint → typecheck → fonts:check → build → test:e2e
```

테스트는 Playwright 스모크 테스트(`e2e/smoke.spec.ts`) 하나뿐이고, Chromium과
WebKit(iPhone) 두 엔진에서 돈다. **프로덕션 빌드를 상대로 돈다** —
`npm run build`를 먼저 돌릴 것. 유닛 테스트 프레임워크는 없다.

테스트에는 **눈으로 안 보이고 조용히 깨지는 것만** 둔다(hreflang, 미들웨어
리다이렉트, 폰트 전송량, 좁은 화면의 가로 넘침, 어떤 엔진에서만 나는 런타임
오류). 화면을 열면 보이는 것과 네이티브 요소의 키보드 동작은 넣지 않는다 —
디자인을 고칠 때마다 테스트가 먼저 깨지면 안 돌리게 된다.

검증은 변경 크기에 맞춘다. 문구만 고쳤으면 `fonts:subset`과 `fonts:check`,
스타일 한 곳이면 lint·typecheck 정도로 충분하고, 전체(`verify`)는 `main`에
올리기 전에 한 번이다.

패키지 매니저는 npm 하나만 쓴다 — 락파일이 둘이면 의존성 트리가 갈린다.

## Branches & Deploy

- `main` → nooroong.com (Vercel Production)
- `dev` → dev.nooroong.com (Vercel Preview, 브랜치 도메인). **스테이징.**
- 작업은 `feat/*`에서 하고 `dev`에 먼저 병합해 실기기(특히 iPhone)로 확인한
  뒤 `main`에 병합한다. 개발 서버는 CSS를 최소화하지 않아 프로덕션 빌드에서만
  나는 문제(스크롤 타임라인 지속시간이 `0s`로 굳는 것 같은)를 못 잡고, Chrome
  DevTools의 모바일 에뮬레이션은 WebKit이 아니다. 실제로 그 조합으로 히어로가
  iPhone에서만 깨진 적이 있다.
- 큰 병합 전에는 `backup/pre-<무엇>-merge-<날짜>` 태그를 main에 찍어 둔다.
- **`main`으로 push하면 pre-push 훅이 `npm run verify`를 돌리고, 실패하면
  push를 막는다**(`.githooks/pre-push`, 약 2분). `main`은 push가 곧 운영
  배포라 push 뒤에 도는 검사로는 막을 수 없다. `dev`와 작업 브랜치는 그냥
  통과한다. 훅은 `npm install`이 켠다(`prepare`가 `core.hooksPath`를 맞춘다).
  GitHub Actions는 쓰지 않는다 — PR 없이 로컬에서 병합하는 흐름이라 돌 일이
  없었다
- 테스트의 WebKit은 실기기의 Safari와 같지 않다. iPhone 확인을 대신하지 않는다

## Architecture

**Next.js 16 App Router** 기반 SPA 포트폴리오. 단일 페이지(`app/[locale]/page.tsx`)에 모든 섹션을 조합.

### i18n (next-intl)

- 지원 언어: `ko`(기본), `en` — `i18n/routing.ts`에서 설정
- **URL**: 한국어는 `/`, 영어는 `/en`(`localePrefix: 'as-needed'`). 브라우저
  언어 감지는 꺼져 있어 `/`는 누구에게나 한국어다. 두 페이지는 빌드 때
  정적으로 생성된다(`generateStaticParams` + `setRequestLocale`)
- hreflang·canonical·og:locale·JSON-LD는 `app/[locale]/layout.tsx`가, sitemap은
  `app/sitemap.ts`가 로케일별로 낸다
- 메시지 파일: `messages/ko.json`, `messages/en.json`
- 미들웨어: `proxy.ts` (next-intl `createMiddleware`). matcher의 정규식을
  고치면 `/ko`가 `/`로 리다이렉트되는지 확인할 것(e2e에 테스트가 있다)
- 네비게이션: `i18n/navigation.ts`의 `Link`, `useRouter`, `usePathname` 사용 (next/link 직접 사용 금지)
- **언어 전환만은 일반 `<a>`로 문서를 다시 받는다**(`LocaleSwitcher`). 클라이언트
  이동이면 `<html>`을 그리는 `[locale]` 레이아웃이 브라우저에서 새로 마운트되어
  next-themes의 `<script>`를 클라이언트에서 렌더링하고 React가 오류를 낸다.
  개발 모드에서만 보이므로 `node scripts/check-locale-switch.mjs`로 확인한다
- 컴포넌트에서 `useTranslations()` 훅으로 번역 접근
- **문구를 추가하면 두 파일 모두에 넣는다.** 키 개수가 어긋나면 런타임에
  키 이름이 그대로 노출된다
- **문구를 고친 뒤에는 `npm run fonts:subset`을 돌린다.** 한글 폰트가 사이트에
  쓰인 글자만 담고 있어서, 새 글자가 생기면 그 글자 하나 때문에 250KB짜리
  나머지 서브셋을 받게 된다

### 테마

`next-themes`로 라이트/다크 전환. `data-theme` 속성 기반. 색상은
`@tokens/_colors.scss`의 CSS 커스텀 프로퍼티로 정의.

`disableTransitionOnChange`는 **끈 채로 둔다.** 이 옵션은
`*{transition:none!important}`를 주입하고 강제 리스타일을 돌려서, 테마를
바꾸는 컨트롤 자신의 모션까지 죽인다. 자세한 이유는 `ThemeProvider.tsx` 주석에.

### 컴포넌트 구조 (Atomic Design)

- `@atoms/` — HeroCanvas, ScrollToTop, SectionHeading, SectionWrapper,
  SplitText, StatValue
- `@molecules/` — DecisionTable, ExperienceCard, LobbyArchitecture, ProjectCard,
  ProjectShots, PublishingLedger
- `@organisms/` — Hero / About / Skills / Experience / Projects / Contact 섹션
- `@layout/` — Header, Footer, ThemeProvider, ThemeToggle, LocaleSwitcher

`ScrollToTop`은 네모 버튼이 아니라 **누룽이**(도트 고양이)다. 맨 위에서
자고, 스크롤하면 깨고, 바닥에서 손을 흔든다. 규칙은 DESIGN.md의 "마스코트"에
있다. 깨는 지점(400px)이 `ScrollToTop.tsx`의 `WAKE`와 `.module.scss`의
`$wake` 두 곳에 있으니 같이 고칠 것.

`ErrorPage.module.scss`는 짝이 되는 tsx가 없다. `app/[locale]/error.tsx`와
`not-found.tsx`가 함께 쓴다.

### SCSS 아키텍처

- **토큰**: `@tokens/` — `_colors`, `_typography`, `_spacing`, `_motion`,
  `_breakpoints`
- **유틸리티**: `@utilities/_mixins.scss`
  - 반응형: `sm` `md` `lg` `xl` `wide` `hover-fine`
  - 레이아웃: `shell` `band`
  - 목소리: `label`(라틴 토큰) `label-prose`(한글 문장) `display`
    `section-heading` `tnum`
  - 접근성: `focus-ring` `visually-hidden` `tap-target` `affordance`
    `control-states`
  - 모션: `reduced-motion` `supports-scroll-timeline`, 그리고 스크롤 구동
    믹스인들(`reveal-on-scroll` `line-rise` `rule-draw-on-scroll`
    `rail-draw-on-scroll` `document-progress`)
- **전역**: `@global/_reset.scss`
- 컴포넌트별 `.module.scss` (CSS Modules)
- `next.config.ts`에서 `app/assets/styles`를 SCSS include path로 설정 →
  `@use '@tokens/colors'` 형태로 직접 import 가능

**키프레임은 모듈마다 내보내야 한다.** CSS Modules가 이름을 해싱하므로
`@include reveal-keyframes` 같은 믹스인을 그 모듈 최상위에서 한 번 호출해야
`animation-name`이 해석된다.

### 애니메이션

전부 CSS다. 규칙과 층은 [DESIGN.md](./DESIGN.md)에 있다. 코드를 건드릴 때
반드시 지킬 두 가지만 여기 옮겨 둔다.

1. **숨김 상태를 기본 규칙에 쓰지 않는다.** 기본 규칙이 정지 상태이고
   키프레임이 _숨김에서_ 출발한다
2. **JS로 콘텐츠를 숨기지 않는다.** 라이브러리의 `initial` 상태는 서버 HTML에
   기록되므로, 페이드인 진입은 하이드레이션 전까지(실패하면 영구히) 콘텐츠를
   안 보이게 만든다

유일한 JS 스크롤 모션은 히어로의 `HeroCanvas`(`useScrollProgress` +
`app/lib/ribbon.ts`)다. 스크롤 진행률·시간·커서로 그리는 rAF 루프가 있지만
히어로가 화면에 있을 때만 돌고, 페이지 로드가 끝나 브라우저가 한가해진 뒤에
시작하며, 좁은 화면에서는 선을 덜 그린다. 이 셋을 되돌리면 휴대폰에서 메인
스레드가 막힌다.

히어로는 한 화면이다. 500svh 동안 네 장면을 넘기던 핀 스테이지는 걷어냈고
(이유는 `HeroSection.module.scss` 머리말에), 그 장면의 문장들은 About의 세
열로 옮겼다.

### 데이터

정적 데이터는 `app/lib/data/`에 TypeScript 인터페이스와 함께 정의 —
`skills.ts`, `projects.ts`, `publishing.ts`, `experience.ts`,
`socialLinks.ts`.

프로젝트는 `results`(셀 수 있는 결과)와 `highlights`(구현)를 가른다. 화면에서
RESULTS가 항상 HIGHLIGHTS 위에 온다. 수치가 없는 성과에는 `value`를 두지
않는다 — 숫자처럼 보이는 것을 지어 세우지 않는다.

그 밖에 `app/lib/resume.ts`(이력서 PDF가 있는 로케일에만 링크를 낸다),
`app/lib/og.tsx`(로케일별 공유 이미지)가 있다. 이력서는 직접 만든 PDF를
`public/resume/`에 그대로 넣는다 — 국문 `정의현_이력서.pdf`, 영문
`uihyun-jung_resume.pdf`. 저장소 안에서 생성하지 않는다. 사이트 문구를 고치면
이력서의 같은 문구도 맞춰 다시 넣을 것.

번역이 필요한 문자열은 데이터 파일이 아니라 메시지 파일에 둔다. 데이터
파일은 키와 번역하지 않는 값(기간, 이미지 크기, 기술 이름)만 갖는다.

### 훅

`useActiveSection`(스크롤 위치 → 활성 섹션), `useMagnetic`(자석 CTA),
`usePointerField`(커서 스포트라이트), `useScrollProgress`(히어로가 스크롤포트를
빠져나간 정도 → 캔버스). 뒤의 셋은 React 상태를 쓰지 않아 리렌더를 일으키지 않는다.

### 이미지

`public/images/projects/`에 `<id>.jpg`(1000px)와 `<id>-thumb.jpg`(320px) 두
크기로 둔다. `next/image`에 넘길 고유 크기는 `projects.ts`의 `ProjectShot`에
적는다 — 로드 중 레이아웃이 밀리지 않게.

`public/images/nooroong.png`는 누룽이의 스프라이트 시트다(16칸 × 2줄, 한 칸
90×108, 칸의 뜻은 `ScrollToTop.module.scss` 머리말에). 이력서처럼 저장소
밖에서 만든 파일을 그대로 넣은 것이라 저장소 안에서 다시 만들 수 없다.
`next/image`를 거치지 않고 CSS 배경으로 쓴다 — 리샘플링되면 도트가 뭉개진다.

## Conventions

- **ESLint 9 Flat Config** (`eslint.config.mjs`) + Prettier (semi, singleQuote, printWidth 80)
- **locale-aware 네비게이션**: `next/link` 대신 `@i18n/navigation`의 `Link` 사용
- **아이콘**: `lucide-react` 사용 (react-icons 금지 — 번들 크기)
- **장식용 아이콘**: `aria-hidden="true"` 필수
- **className 조합**: `clsx` 사용
- **폰트**: Wanted Sans 가변폰트(`next/font/local`) + Space Grotesk ·
  JetBrains Mono(`next/font/google`). Wanted Sans는 서브셋 두 파일이다 —
  사이트 글자만 담아 preload하는 site와 KS X 1001의 나머지인 rest.
  `app/fonts/wantedSans.generated.ts`는 생성 파일이라 직접 고치지 않는다
- **주석은 한국어로 쓴다.** 코드가 이미 말하는 것은 적지 않고, 왜 그렇게
  했는지와 되돌리면 안 되는 이유를 적는다
