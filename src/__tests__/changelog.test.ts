import { describe, expect, it } from 'vitest';
import packageJson from '../../package.json';
import { CHANGELOG } from '../data/changelog';

describe('CHANGELOG 整合性', () => {
  it('CHANGELOG が空でなく、先頭エントリの version が package.json と一致する', () => {
    expect(CHANGELOG.length).toBeGreaterThan(0);
    expect(CHANGELOG[0].version).toBe(packageJson.version);
  });

  it('全エントリのバージョン形式・日付形式・必須項目が正しく、重複がない', () => {
    const seen = new Set<string>();
    for (const entry of CHANGELOG) {
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.title.trim().length).toBeGreaterThan(0);
      expect(entry.changes.length).toBeGreaterThan(0);
      expect(seen.has(entry.version)).toBe(false);
      seen.add(entry.version);
    }
  });
});
