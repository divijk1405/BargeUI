import { describe, it, expect } from 'vitest';
import { cn } from './cn';

describe('cn', () => {
  it('joins truthy string values with a single space', () => {
    expect(cn('a', 'b', 'c')).toBe('a b c');
  });

  it('drops falsey values (false, null, undefined, empty string, 0)', () => {
    expect(cn('a', false, null, undefined, '', 0, 'b')).toBe('a b');
  });

  it('supports conditional expressions', () => {
    const isActive = true;
    const isDisabled = false;
    expect(cn('base', isActive && 'active', isDisabled && 'disabled')).toBe('base active');
  });

  it('flattens nested arrays', () => {
    expect(cn(['a', ['b', false, 'c']], 'd')).toBe('a b c d');
  });

  it('stringifies numbers', () => {
    expect(cn('a', 42)).toBe('a 42');
  });

  it('returns an empty string when nothing is truthy', () => {
    expect(cn(false, null, undefined, '')).toBe('');
  });
});
