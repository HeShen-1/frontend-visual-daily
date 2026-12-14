import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const STYLES_DIR = fileURLToPath(new URL('.', import.meta.url));
const SRC_DIR = path.resolve(STYLES_DIR, '..');
const ALLOWED_BREAKPOINTS = new Set([1200, 960, 720, 480]);

const EXPECTED_CASCADE_ORDER = [
  'tokens.css',
  'base.css',
  'topbar.css',
  'stage.css',
  'docs.css',
  'gallery.css',
  'overlays.css',
  'footer.css',
  'motion-a11y.css',
];

function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

function getStyleFiles(): string[] {
  return fs
    .readdirSync(STYLES_DIR)
    .filter((file) => file.endsWith('.css'))
    .sort();
}

describe('src/styles modular CSS architecture & breakpoint gate', () => {
  it('removes legacy monolith src/styles.css in favor of src/styles/index.css', () => {
    expect(fs.existsSync(path.join(SRC_DIR, 'styles.css'))).toBe(false);
    expect(fs.existsSync(path.join(STYLES_DIR, 'index.css'))).toBe(true);
  });

  it('imports all style modules in deterministic cascade order from index.css', () => {
    const indexCss = stripCssComments(fs.readFileSync(path.join(STYLES_DIR, 'index.css'), 'utf8'));
    const imported = [...indexCss.matchAll(/@import\s+['"]\.\/([^'"]+\.css)['"]\s*;/g)].map(
      (match) => match[1]
    );

    expect(imported).toEqual(EXPECTED_CASCADE_ORDER);

    for (const file of imported) {
      expect(
        fs.existsSync(path.join(STYLES_DIR, file)),
        `imported stylesheet src/styles/${file} must exist`
      ).toBe(true);
    }

    const diskModules = getStyleFiles().filter((file) => file !== 'index.css');
    expect(diskModules).toEqual([...EXPECTED_CASCADE_ORDER].sort());
  });

  it('restricts all @media max-width breakpoints across src/styles/*.css to {1200, 960, 720, 480}', () => {
    const files = getStyleFiles();
    const foundBreakpoints: Array<{ file: string; raw: string; px: number }> = [];
    const violations: string[] = [];

    for (const file of files) {
      const css = stripCssComments(fs.readFileSync(path.join(STYLES_DIR, file), 'utf8'));
      const mediaBlocks = [...css.matchAll(/@media\s*([^{]+)\{/g)];

      for (const match of mediaBlocks) {
        const condition = match[1].trim();
        const widthChecks = [...condition.matchAll(/(max|min)-width\s*:\s*([^)\s]+)/gi)];

        for (const w of widthChecks) {
          const kind = w[1].toLowerCase();
          const value = w[2].trim();
          const pxMatch = /^(\d+)px$/i.exec(value);

          if (kind !== 'max' || !pxMatch) {
            violations.push(`${file}: disallowed @media width query "@media ${condition}"`);
            continue;
          }

          const px = Number(pxMatch[1]);
          foundBreakpoints.push({ file, raw: condition, px });
          if (!ALLOWED_BREAKPOINTS.has(px)) {
            violations.push(
              `${file}: breakpoint ${px}px in "@media ${condition}" is not in allowed set {1200, 960, 720, 480}`
            );
          }
        }
      }
    }

    expect(violations).toEqual([]);
    expect(foundBreakpoints.length).toBeGreaterThan(0);

    const distinctFound = new Set(foundBreakpoints.map((b) => b.px));
    for (const bp of ALLOWED_BREAKPOINTS) {
      expect(
        distinctFound.has(bp),
        `expected standard breakpoint ${bp}px to be covered in src/styles/*.css`
      ).toBe(true);
    }
  });

  it('preserves global prefers-reduced-motion fallback in motion-a11y.css', () => {
    const motionCss = stripCssComments(
      fs.readFileSync(path.join(STYLES_DIR, 'motion-a11y.css'), 'utf8')
    );
    expect(motionCss).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/);
  });

  it('forbids Fraunces serif font and serif fallback tokens across src/styles/*.css and index.html', () => {
    const files = getStyleFiles();
    const violations: string[] = [];

    for (const file of files) {
      const css = stripCssComments(fs.readFileSync(path.join(STYLES_DIR, file), 'utf8'));
      if (/fraunces/i.test(css)) {
        violations.push(`${file}: contains disallowed Fraunces font reference`);
      }
      if (/--font-serif\b/i.test(css)) {
        violations.push(`${file}: contains disallowed --font-serif token`);
      }
      if (/\b(Songti SC|STSong|Georgia)\b/i.test(css)) {
        violations.push(`${file}: contains disallowed serif fallback font`);
      }
    }

    const indexHtml = fs.readFileSync(path.resolve(SRC_DIR, '..', 'index.html'), 'utf8');
    if (/fraunces/i.test(indexHtml)) {
      violations.push('index.html: contains disallowed Fraunces Google Fonts request');
    }

    expect(violations).toEqual([]);

    const tokensCss = stripCssComments(fs.readFileSync(path.join(STYLES_DIR, 'tokens.css'), 'utf8'));
    expect(tokensCss).toContain('--font-sans:');
    expect(tokensCss).toContain('--font-mono:');
    expect(tokensCss).toContain('Noto Sans SC');
    expect(tokensCss).toContain('PingFang SC');
    expect(indexHtml).toContain('Noto+Sans+SC');
    expect(indexHtml).toContain('Inter');
    expect(indexHtml).toContain('JetBrains+Mono');
  });
});
