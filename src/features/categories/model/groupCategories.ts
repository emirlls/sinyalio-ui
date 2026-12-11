import type { Category, CategoryGroup } from '../types';

/** Top-level categories with their subcategories, both in the order the API listed them. */
export const groupCategories = (categories: Category[]): CategoryGroup[] =>
  categories
    .filter((c) => c.parentId === null)
    .map((parent) => ({ ...parent, children: categories.filter((c) => c.parentId === parent.id) }));
