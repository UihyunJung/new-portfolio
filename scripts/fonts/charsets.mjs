// 서브셋 생성과 검사가 함께 쓰는 문자 집합.

// KS X 1001 완성형 한글 2,350자. EUC-KR의 0xB0A1–0xC8FE(25행 × 94자)가 정확히
// 그 집합이라, 표를 들고 다니는 대신 디코더로 만든다.
export function ksx1001Hangul() {
  const decoder = new TextDecoder('euc-kr');
  const out = [];
  for (let row = 0xb0; row <= 0xc8; row++)
    for (let cell = 0xa1; cell <= 0xfe; cell++)
      out.push(decoder.decode(Uint8Array.of(row, cell)));
  if (out.length !== 2350)
    throw new Error(`KS X 1001 한글이 2,350자가 아니다: ${out.length}`);
  return out;
}

export function basicLatin() {
  const out = [];
  for (let code = 0x20; code <= 0x7e; code++)
    out.push(String.fromCodePoint(code));
  return out;
}

// 문자 목록 → `U+20-7E,U+B7,U+AC00-AC01` 꼴. 이어지는 값은 구간으로 묶는다.
export function unicodeRange(chars) {
  const points = [...new Set(chars.map((char) => char.codePointAt(0)))].sort(
    (a, b) => a - b,
  );
  const hex = (n) => n.toString(16).toUpperCase();
  const parts = [];
  for (let i = 0; i < points.length; i++) {
    const start = points[i];
    while (points[i + 1] === points[i] + 1) i++;
    parts.push(
      start === points[i]
        ? `U+${hex(start)}`
        : `U+${hex(start)}-${hex(points[i])}`,
    );
  }
  return parts.join(',');
}
