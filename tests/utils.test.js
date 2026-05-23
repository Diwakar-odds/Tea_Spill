import { describe, it, expect } from 'vitest';
import { Utils } from '../js/utils.js';

describe('Utils.js logic testing', () => {
  it('should generate a valid fluid unique ID', () => {
    const id = Utils.uid();
    expect(id).toBeDefined();
    expect(typeof id).toBe('string');
    expect(id.startsWith('s')).toBe(true);
    expect(id.length).toBeGreaterThan(10);
  });

  it('should randomly generate an alias object correctly', () => {
    const alias = Utils.randomAlias();
    expect(alias).toHaveProperty('name');
    expect(alias).toHaveProperty('emoji');
    expect(typeof alias.name).toBe('string');
    expect(typeof alias.emoji).toBe('string');
  });

  it('should escape HTML to prevent XSS safely', () => {
    // Note: requires DOM environment (happy-dom), which we will configure in vitest.config.js
    const maliciousString = '<script>alert("hacked")</script>';
    const safeString = Utils.escapeHtml(maliciousString);
    
    expect(safeString).not.toContain('<script>');
    expect(safeString).toContain('&lt;script&gt;');
  });
});
