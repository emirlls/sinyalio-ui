import { createElement } from 'react';
import { categoryIcon } from '../model/categoryIcons';

/** A category's icon by its lucide name, decorative. */
export function CategoryIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  return createElement(categoryIcon(name), { className, 'aria-hidden': true });
}
