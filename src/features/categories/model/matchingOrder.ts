import type { CategoryMatching } from '../matching';

/** Categories in the given order, each followed by its own subcategories. */
export const inTreeOrder = (rows: CategoryMatching[]) =>
  rows
    .filter((row) => !row.parentId)
    .flatMap((parent) => [parent, ...rows.filter((row) => row.parentId === parent.id)]);
