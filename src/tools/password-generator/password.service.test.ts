// @vitest-environment node
import { webcrypto } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Group } from './password.service';
import { generatePassword, groups } from './password.service';

describe('password generator', () => {
  beforeAll(() => { vi.stubGlobal('crypto', webcrypto); });
  afterAll(() => { vi.unstubAllGlobals(); });

  it('covers all selected groups at minimum length', () => {
    const keys = Object.keys(groups) as Group[];
    for (let i = 0; i < 50; i++) {
      const password = generatePassword(8, keys, true, true);
      expect(password).toHaveLength(8);
      expect(new Set(password).size).toBe(8);
      expect(password).not.toMatch(/[iI1loO0]/);
      for (const key of keys) {
        expect([...password].some(char => groups[key].includes(char))).toBe(true);
      }
    }
  });

  it('allows the exact remaining capacity and repeated digits when enabled', () => {
    expect([...generatePassword(8, ['numbers'], true, true)].sort().join('')).toBe('23456789');
    expect(generatePassword(128, ['numbers'], false, false)).toMatch(/^\d{128}$/);
  });

  it('rejects impossible settings', () => {
    expect(generatePassword(20, [], false, false)).toBe('');
    for (const length of [7, 8.5, 9, 129]) {
      expect(generatePassword(length, ['numbers'], true, true)).toBe('');
    }
  });
});
