import { describe, it, expect } from 'vitest';
import { filterColumn } from '../src/lib/filter-column';

describe('filterColumn', () => {
  it('returns undefined for empty filter value', () => {
    expect(filterColumn({ column: 'name', value: '' })).toBeUndefined();
    expect(filterColumn({ column: 'name', value: '~' })).toBeUndefined();
  });

  it('handles selectable eq operator', () => {
    expect(filterColumn({ column: 'status', value: 'active~eq', isSelectable: true })).toEqual({
      status: { in: ['active'] },
    });
  });

  it('handles selectable notEq operator', () => {
    expect(filterColumn({ column: 'status', value: 'active~notEq', isSelectable: true })).toEqual({
      NOT: { status: { in: ['active'] } },
    });
  });

  it('handles selectable isNull', () => {
    expect(filterColumn({ column: 'status', value: 'null~isNull', isSelectable: true })).toEqual({
      status: null,
    });
  });

  it('handles selectable isNotNull', () => {
    expect(filterColumn({ column: 'status', value: 'null~isNotNull', isSelectable: true })).toEqual({
      NOT: { status: null },
    });
  });

  it('handles ilike operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~ilike' })).toEqual({
      name: { contains: 'ali', mode: 'insensitive' },
    });
  });

  it('handles notIlike operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~notIlike' })).toEqual({
      NOT: { name: { contains: 'ali', mode: 'insensitive' } },
    });
  });

  it('handles startsWith operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~startsWith' })).toEqual({
      name: { startsWith: 'ali', mode: 'insensitive' },
    });
  });

  it('handles endsWith operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~endsWith' })).toEqual({
      name: { endsWith: 'ali', mode: 'insensitive' },
    });
  });

  it('handles eq operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~eq' })).toEqual({
      name: 'ali',
    });
  });

  it('handles notEq operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~notEq' })).toEqual({
      NOT: { name: 'ali' },
    });
  });

  it('handles isNull operator', () => {
    expect(filterColumn({ column: 'name', value: 'null~isNull' })).toEqual({
      name: null,
    });
  });

  it('handles isNotNull operator', () => {
    expect(filterColumn({ column: 'name', value: 'null~isNotNull' })).toEqual({
      NOT: { name: null },
    });
  });

  it('defaults to contains for unknown operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali~unknown' })).toEqual({
      name: { contains: 'ali', mode: 'insensitive' },
    });
  });

  it('defaults to contains when no operator', () => {
    expect(filterColumn({ column: 'name', value: 'ali' })).toEqual({
      name: { contains: 'ali', mode: 'insensitive' },
    });
  });
});
