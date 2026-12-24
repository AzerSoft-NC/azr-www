import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SiteNavItems } from './nav.config';

const layoutsDir = resolve(__dirname, '../layouts');

describe('SiteNavItems', () => {
  it('links every menu entry to a site page', () => {
    expect(SiteNavItems.map(({ label, href }) => [label, href])).toEqual([
      ['Accueil', '/'],
      ['Compétences', '/skills/'],
      ['Offres', '/offers/'],
      ['Portfolio', '/projects/'],
      ['Blog', '/blog/'],
      ['À propos', '/about/'],
      ['Contact', '/contact/'],
    ]);
  });

  it('does not use in-page anchors', () => {
    for (const item of SiteNavItems) {
      expect(item.href).not.toContain('#');
    }
  });
});

describe('layouts', () => {
  it('render the shared header only from BaseLayout', () => {
    const layoutFiles = readdirSync(layoutsDir).filter((name) => name.endsWith('.astro'));
    const layoutsWithHeader = layoutFiles.filter((name) =>
      readFileSync(resolve(layoutsDir, name), 'utf8').includes('<Header')
    );

    expect(layoutsWithHeader).toEqual(['BaseLayout.astro']);
  });

  it('do not define a landing-only menu', () => {
    const navConfig = readFileSync(resolve(__dirname, 'nav.config.ts'), 'utf8');
    expect(navConfig).not.toContain('LandingNavItems');
    expect(navConfig).not.toContain('PageNavItems');
  });
});
