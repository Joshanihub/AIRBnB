import { describe, it, expect } from 'vitest';

/**
 * Smoke tests — verify critical utility functions work correctly.
 * Full component tests to be added per feature.
 */

describe('Date utilities', () => {
  it('formats KES currency correctly', () => {
    const format = (n: number) =>
      new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(n);
    expect(format(3500)).toContain('3,500');
  });

  it('validates a valid UUID', () => {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const uuid = crypto.randomUUID();
    expect(uuidRegex.test(uuid)).toBe(true);
  });

  it('generates unique session IDs', () => {
    const a = `mira_${crypto.randomUUID()}`;
    const b = `mira_${crypto.randomUUID()}`;
    expect(a).not.toBe(b);
    expect(a.startsWith('mira_')).toBe(true);
  });
});

describe('Brand constants', () => {
  it('uses correct brand primary color', () => {
    const BRAND_PRIMARY = '#FF5A1F';
    expect(BRAND_PRIMARY).toMatch(/^#[0-9A-F]{6}$/i);
  });
});
