import fs from 'node:fs';
import path from 'node:path';

/**
 * 이 로케일의 이력서 PDF 경로. 파일이 없으면 undefined.
 *
 * 서버에서만 부른다(페이지가 빌드 때 한 번). 파일이 실제로 있는지 보고
 * 경로를 내주므로, PDF를 `public/resume/`에 넣거나 빼는 것만으로 버튼이
 * 나타나고 사라진다 — 없는 파일로 가는 버튼이 배포될 일이 없다.
 */
export function getResumeHref(locale: string): string | undefined {
  const href = `/resume/uihyun-jung-${locale}.pdf`;
  const file = path.join(process.cwd(), 'public', href);
  return fs.existsSync(file) ? href : undefined;
}
