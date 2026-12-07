/**
 * Contact 아래에 거는 블로그 글.
 *
 * 블로그의 RSS를 읽어 최신 글을 자동으로 걸지 않는다. 블로그에는 개발과
 * 무관한 글(후기, 시사)이 섞여 있어, 자동이면 그날 쓴 글이 그대로 채용
 * 담당자 앞에 놓인다. 여기 적은 글만 나간다.
 *
 * 제목은 번역하지 않는다 — 글이 한국어로 쓰여 있어서, 영어판에서도 원제
 * 그대로 `lang="ko"`를 붙여 보여 준다.
 */
export interface WritingLink {
  href: string;
  title: string;
}

export const writing: WritingLink[] = [
  {
    href: 'https://noopdaa.com/posts/stock-average-down-calculator',
    title: '주식 물타기 계산, 이제 1초 만에 — Stock Average Down Calculator',
  },
  {
    href: 'https://noopdaa.com/posts/openclaw-ai-assistant-security',
    title: 'OpenClaw: AI 개인 비서의 새로운 패러다임과 그 이면의 보안 이슈',
  },
  {
    href: 'https://noopdaa.com/posts/moltbook-ai-agent-social-network',
    title: 'Moltbook: AI 에이전트들만의 소셜 네트워크, 그리고 그들이 만든 종교',
  },
];
