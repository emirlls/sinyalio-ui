import { useTranslation } from 'react-i18next';
import { useCategories } from '@/features/categories/queries';
import { Field, Select } from '@/shared/ui/Form';

export interface CategoryChoice {
  categoryId: string;
  subCategoryId: string;
}

/** A category and an optional subcategory; changing the category clears the subcategory. */
export function CategoryFields({
  value,
  onChange,
}: {
  value: CategoryChoice;
  onChange: (value: CategoryChoice) => void;
}) {
  const { t } = useTranslation();
  const categories = useCategories();
  const category = categories.data?.find((c) => c.id === value.categoryId);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t('moderation.approveCategory')}>
        <Select
          value={value.categoryId}
          onChange={(event) => onChange({ categoryId: event.target.value, subCategoryId: '' })}
        >
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.displayName}
            </option>
          ))}
        </Select>
      </Field>
      {!!category?.children.length && (
        <Field label={t('reports.subCategory')}>
          <Select
            value={value.subCategoryId}
            onChange={(event) => onChange({ ...value, subCategoryId: event.target.value })}
          >
            <option value="">{t('reports.anySubCategory')}</option>
            {category.children.map((c) => (
              <option key={c.id} value={c.id}>
                {c.displayName}
              </option>
            ))}
          </Select>
        </Field>
      )}
    </div>
  );
}
