import { describe, expect, it } from 'vitest';
import { LESSONS } from '../lessons';
import { highlightLine } from './highlight';

function classes(line: string, lang: 'ts' | 'python' | 'go') {
  return highlightLine(line, lang)
    .filter((token) => token.cls !== 'plain')
    .map((token) => `${token.cls}:${token.text}`);
}

describe('highlightLine', () => {
  it('キーワード・型・関数呼び出しを分類する', () => {
    expect(classes('const value = Math.max(a, b);', 'ts')).toEqual([
      'kw:const',
      'builtin:Math',
      'fn:max',
    ]);
  });

  it('文字列の中の // をコメントとして扱わない', () => {
    const tokens = highlightLine("const url = 'https://example.com'; // 注記", 'ts');
    expect(tokens.some((token) => token.cls === 'str' && token.text.includes('//'))).toBe(true);
    expect(tokens.some((token) => token.cls === 'com' && token.text.startsWith('//'))).toBe(true);
  });

  it('Python の # コメントを認識し、文字列の中の # は無視する', () => {
    expect(classes('x = "#"  # note', 'python')).toEqual(['str:"#"', 'com:# note']);
  });

  it('Go の func と関数名を分類する', () => {
    expect(classes('func main() {', 'go')).toEqual(['kw:func', 'fn:main']);
  });

  it('数値を色分けし、識別子の一部は数値にしない', () => {
    expect(classes('let n = 42; let x2 = 0x1f;', 'ts')).toEqual([
      'kw:let',
      'num:42',
      'kw:let',
      'num:0x1f',
    ]);
  });

  it('全教材の全行で、トークンの文字列が元の行と一致する', () => {
    for (const lesson of LESSONS) {
      for (const lang of ['ts', 'python', 'go'] as const) {
        for (const line of lesson.code[lang].split('\n')) {
          const joined = highlightLine(line, lang)
            .map((token) => token.text)
            .join('');
          expect(joined, `${lesson.id} (${lang}): ${line}`).toBe(line);
        }
      }
    }
  });
});
