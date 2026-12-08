import fs from 'node:fs';
import path from 'node:path';

/**
 * 로케일별 이력서 파일. `public/resume/` 아래에 이 이름으로 둔다.
 *
 * 이름이 곧 내려받은 사람의 폴더에 남는 파일명이다. 받는 쪽에서 누구의 무슨
 * 문서인지 이름만으로 알 수 있게 적는다.
 */
const FILES: Record<string, string> = {
  ko: '정의현_이력서.pdf',
  en: 'uihyun-jung_resume.pdf',
};

export interface Resume {
  /** 링크 주소. 한글 파일명은 퍼센트 인코딩한다. */
  href: string;
  /** `download` 속성에 넣을 저장 파일명. */
  filename: string;
}

/**
 * 이 로케일의 이력서 PDF. 파일이 없으면 undefined.
 *
 * 서버에서만 부른다(페이지가 빌드 때 한 번). 파일이 실제로 있는지 보고
 * 내주므로, PDF를 `public/resume/`에 넣거나 빼는 것만으로 버튼이 나타나고
 * 사라진다 — 없는 파일로 가는 버튼이 배포될 일이 없다.
 *
 * PDF는 직접 만든 파일을 그대로 넣는다. 저장소 안에서 생성하지 않는다.
 */
export function getResume(locale: string): Resume | undefined {
  const filename = FILES[locale];
  if (!filename) return undefined;
  const file = path.join(process.cwd(), 'public', 'resume', filename);
  if (!fs.existsSync(file)) return undefined;
  return { href: `/resume/${encodeURIComponent(filename)}`, filename };
}
