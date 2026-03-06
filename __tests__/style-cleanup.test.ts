import { describe, expect, it } from '@jest/globals';
import * as fs from 'fs';
import * as path from 'path';

describe('style-cleanup: no .lines overlay CSS remains', () => {
  const cssText = fs.readFileSync(
    path.resolve(__dirname, '../src/style.ts'),
    'utf-8',
  );

  it('should not contain .lines CSS selector', () => {
    // Match .lines as a CSS selector (not as part of other words like "guidelines")
    expect(cssText).not.toMatch(/\.lines[\s{,.:]/);
  });

  it('should not contain --lines-svg CSS variables', () => {
    expect(cssText).not.toContain('--lines-svg-not-flat-line-height');
    expect(cssText).not.toContain('--lines-svg-not-flat-line-top');
    expect(cssText).not.toContain('--lines-svg-flat-width');
    expect(cssText).not.toContain('--lines-svg-not-flat-width');
  });

  it('should have flex-shrink: 0 on circle-container', () => {
    expect(cssText).toContain('flex-shrink: 0');
  });

  it('should use dynamic --row-max-width', () => {
    expect(cssText).toContain('--row-max-width');
  });
});
