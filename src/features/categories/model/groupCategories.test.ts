import { describe, expect, it } from 'vitest';
import type { Category } from '../types';
import { groupCategories } from './groupCategories';

const category = (slug: string, parentId: string | null, sortOrder: number): Category => ({
  id: slug,
  parentId,
  slug,
  displayName: slug,
  icon: null,
  isSensitive: false,
  sortOrder,
});

describe('groupCategories', () => {
  it('puts subcategories under their parent and keeps the API order', () => {
    const groups = groupCategories([
      category('transport', null, 10),
      category('roads', null, 20),
      category('bus-stop', 'transport', 20),
      category('delay', 'transport', 10),
      category('pothole', 'roads', 10),
    ]);

    expect(groups.map((g) => [g.slug, g.children.map((c) => c.slug)])).toEqual([
      ['transport', ['bus-stop', 'delay']],
      ['roads', ['pothole']],
    ]);
  });

  it('drops subcategories whose parent is not listed', () => {
    expect(groupCategories([category('orphan', 'missing', 10)])).toEqual([]);
  });
});
