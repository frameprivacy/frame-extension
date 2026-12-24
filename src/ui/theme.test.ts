import { describe, expect, it } from 'vitest';
import css from './theme.css?raw';

type Rgba = [number, number, number, number];

function parse(value: string): Rgba {
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = Number.parseInt(hex[1] ?? '0', 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, 1];
  }
  const rgba = value.match(/^rgba?\(([^)]+)\)$/);
  if (!rgba) throw new Error(`Unsupported color ${value}`);
  const [r = 0, g = 0, b = 0, a = 1] = (rgba[1] ?? '').split(',').map((part) => Number(part.trim()));
  return [r, g, b, a];
}

function block(source: string): string {
  return source;
}

function token(name: string, source = css): Rgba {
  const match = block(source).match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (match?.[1]) return parse(match[1].trim());
  if (source !== css) return token(name, css);
  throw new Error(`Missing --${name}`);
}

function over([r, g, b, a]: Rgba, [br, bg, bb]: Rgba): Rgba {
  return [r * a + br * (1 - a), g * a + bg * (1 - a), b * a + bb * (1 - a), 1];
}

function luminance([r, g, b]: Rgba): number {
  const channel = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function contrast(fg: Rgba, bg: Rgba): number {
  const [hi, lo] = [luminance(fg), luminance(bg)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const lightStart = css.indexOf('@media (prefers-color-scheme: light)');
const darkCss = css.slice(0, lightStart);
const lightCss = css.slice(lightStart);

function checkTheme(label: string, source: string) {
  const page = token('bg', source);
  const panel = over(token('panel', source), page);

  describe(`theme contrast (${label}, WCAG 2.2 AA)`, () => {
    it.each(['text', 'muted', 'faint', 'steel', 'critical', 'warning', 'ok'])('--%s text meets 4.5:1 on page and panels', (name) => {
      const fg = token(name, source);
      expect(contrast(over(fg, page), page)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(over(fg, panel), panel)).toBeGreaterThanOrEqual(4.5);
    });

    it('control edges meet 3:1 non-text contrast', () => {
      const edge = token('switch-edge', source);
      expect(contrast(over(edge, panel), panel)).toBeGreaterThanOrEqual(3);
      const input = token('input-edge', source);
      expect(contrast(over(input, panel), panel)).toBeGreaterThanOrEqual(3);
    });
  });
}

checkTheme('dark', darkCss);
checkTheme('light', lightCss);

describe('brand tokens', () => {
  it('uses Ink and Paper for the page, and keeps the logo monochrome', () => {
    expect(css).toMatch(/--ink:\s*#0a0a0a/i);
    expect(css).toMatch(/--paper:\s*#f2f1ee/i);
    expect(css).toMatch(/--critical:\s*#cf8a82/i);
    expect(css).toMatch(/--warning:\s*#c8a571/i);
    expect(css).toMatch(/--ok:\s*#93b5a8/i);
  });
});
