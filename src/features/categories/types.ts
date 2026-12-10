export interface Category {
  id: string;
  parentId: string | null;
  slug: string;
  /** Name in the request language. */
  displayName: string;
  /** Lucide icon name chosen by the API, e.g. "bus"; children have none. */
  icon: string | null;
  /** Reports here show only their neighbourhood publicly (noise, health…). */
  isSensitive: boolean;
  sortOrder: number;
}

/** A top-level category with its subcategories. */
export interface CategoryGroup extends Category {
  children: Category[];
}
