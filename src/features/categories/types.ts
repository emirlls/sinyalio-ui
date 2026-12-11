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

/** A category as administrators keep it: both names, and hidden ones too (CategoryAdminDto). */
export interface CategoryAdmin {
  id: string;
  parentId: string | null;
  slug: string;
  name: string;
  nameEn: string | null;
  icon: string;
  isSensitive: boolean;
  sortOrder: number;
  isActive: boolean;
}

export interface CategoryText {
  name: string;
  nameEn: string | null;
  icon: string;
  isSensitive: boolean;
}

export interface CreateCategory extends CategoryText {
  /** The top-level category a subcategory goes under; null for a new top-level one. */
  parentId: string | null;
}

export interface UpdateCategory extends CategoryText {
  sortOrder: number;
}

/** The API's limits (CategoryConstants). */
export const CategoryLimits = { nameMax: 64 } as const;
