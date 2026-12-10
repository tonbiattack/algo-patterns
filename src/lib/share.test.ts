import { describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  decodeInput,
  encodeInput,
  parseShare,
  shareContents,
  SHARE_MAX_INPUT,
  SHARE_VERSION,
} from './share';

describe('共有 URL（#39）', () => {
  it('入力のラウンドトリップ（日本語・記号を含む）', () => {
    const value = '[3,2,4]\n6\n文字 #?&';
    expect(decodeInput(encodeInput(value))).toBe(value);
  });

  it('base64url は URL を壊す文字を含まない', () => {
    const encoded = encodeInput('~~~???あああ');
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('壊れた入力は null を返す', () => {
    expect(decodeInput('***')).toBeNull();
    expect(decodeInput(encodeInput('a'))).toBe('a');
  });

  it('版が違うリンクは復元せず、理由を返す', () => {
    const parsed = parseShare(`v=${SHARE_VERSION + 1}&i=${encodeInput('[1]')}&s=2`, 10);
    expect(parsed.state).toBeUndefined();
    expect(parsed.ignored[0]).toContain('古い形式');
  });

  it('再生位置はトレースの範囲に丸める', () => {
    const parsed = parseShare(`v=1&i=${encodeInput('[1]')}&s=99&l=python`, 3);
    expect(parsed.state?.step).toBe(2);
    expect(parsed.state?.lang).toBe('python');
  });

  it('壊れた入力・長すぎる入力は既定に戻す', () => {
    const broken = parseShare('v=1&i=***&s=1', 5);
    expect(broken.state?.input).toBe('');
    expect(broken.ignored[0]).toContain('壊れて');

    const long = 'x'.repeat(SHARE_MAX_INPUT + 10);
    const oversize = parseShare(`v=1&i=${encodeInput(long)}&s=1`, 5);
    expect(oversize.state?.input).toBe('');
    expect(oversize.ignored[0]).toContain('長すぎる');
  });

  it('共有 URL はハッシュルートに必要なパラメータを載せる', () => {
    const url = buildShareUrl('https://example.com/algo-patterns/', 'two-sum', {
      input: '[2,7,11,15]\n9',
      step: 3,
      lang: 'go',
    });
    expect(url).toContain('https://example.com/algo-patterns/#/lessons/two-sum?');
    expect(url).toContain('v=1');
    expect(url).toContain('s=3');
    expect(url).toContain('l=go');
    expect(url).toContain('i=');
  });

  it('含まれるデータの説明に学習履歴を含めない', () => {
    const lines = shareContents({ input: '[1,2,3]', step: 1, lang: 'ts' }, 5);
    expect(lines.join(' ')).toContain('STEP 2 / 5');
    expect(lines.join(' ')).toContain('TypeScript');
    expect(lines.join(' ')).toContain('学習履歴・個人情報は含みません');
  });
});
