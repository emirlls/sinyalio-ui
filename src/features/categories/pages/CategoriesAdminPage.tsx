import { Eye, EyeOff, PenLine, Plus, Shapes } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { cn } from '@/shared/lib/cn';
import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { Card } from '@/shared/ui/Card';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState, PageHeader } from '@/shared/ui/States';
import { categoryAdminApi } from '../api';
import { CategoryFormDialog, type CategoryDialogMode } from '../components/CategoryFormDialog';
import { CategoryIcon } from '../components/CategoryIcon';
import { useAdminCategories, useCategoryMutation } from '../queries';
import type { CategoryAdmin } from '../types';

/** Administrators keep the list of problems people can report: add, rename, reorder, hide. */
export default function CategoriesAdminPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('categoryAdmin.title'));
  const categories = useAdminCategories();
  const [dialog, setDialog] = useState<CategoryDialogMode | null>(null);

  return (
    <>
      <PageHeader
        icon={<Shapes />}
        title={t('categoryAdmin.title')}
        description={t('categoryAdmin.text')}
        actions={
          <Button onClick={() => setDialog({ kind: 'create', parent: null })}>
            <Plus /> {t('categoryAdmin.add')}
          </Button>
        }
      />
      {categories.isPending ? (
        <PageLoader />
      ) : categories.isError ? (
        <ErrorState error={categories.error} onRetry={() => categories.refetch()} />
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {categories.data
            .filter((c) => c.parentId === null)
            .map((group) => (
              <li key={group.id}>
                <Card className="h-full p-2">
                  <CategoryRow category={group} onEdit={setDialog} />
                  <ul className="ml-11 border-l border-border pl-2">
                    {categories.data
                      .filter((c) => c.parentId === group.id)
                      .map((child) => (
                        <li key={child.id}>
                          <CategoryRow category={child} parentHidden={!group.isActive} onEdit={setDialog} />
                        </li>
                      ))}
                  </ul>
                  <div className="ml-11 px-2 pb-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDialog({ kind: 'create', parent: group })}
                    >
                      <Plus /> {t('categoryAdmin.addSub')}
                    </Button>
                  </div>
                </Card>
              </li>
            ))}
        </ul>
      )}
      <CategoryFormDialog mode={dialog} onClose={() => setDialog(null)} />
    </>
  );
}

function CategoryRow({
  category,
  parentHidden = false,
  onEdit,
}: {
  category: CategoryAdmin;
  parentHidden?: boolean;
  onEdit: (mode: CategoryDialogMode) => void;
}) {
  const { t } = useTranslation();
  const setActive = useCategoryMutation((isActive: boolean) =>
    categoryAdminApi.setActive(category.id, isActive),
  );
  const toggle = () =>
    setActive.mutate(!category.isActive, {
      onSuccess: () =>
        toast.success(t(category.isActive ? 'categoryAdmin.hiddenDone' : 'categoryAdmin.shownDone')),
    });

  return (
    <div className="flex items-center gap-3 rounded-xl px-2 py-2">
      <div
        className={cn(
          'grid size-8 shrink-0 place-items-center rounded-lg',
          category.isActive ? 'bg-primary-soft text-primary' : 'bg-surface-2 text-subtle',
        )}
      >
        <CategoryIcon name={category.icon} className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cn('font-medium break-words', !category.isActive && 'text-muted line-through')}>
            {category.name}
          </span>
          {category.isSensitive && <Badge>{t('categories.sensitive')}</Badge>}
          {!category.isActive && <Badge tone="danger">{t('categoryAdmin.hidden')}</Badge>}
          {category.isActive && parentHidden && <Badge>{t('categoryAdmin.hiddenByParent')}</Badge>}
        </div>
        {category.nameEn && <p className="truncate text-xs text-subtle">{category.nameEn}</p>}
      </div>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${t('common.edit')}: ${category.name}`}
        title={t('common.edit')}
        onClick={() => onEdit({ kind: 'edit', category })}
      >
        <PenLine />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={`${t(category.isActive ? 'categoryAdmin.hide' : 'categoryAdmin.show')}: ${category.name}`}
        title={t(category.isActive ? 'categoryAdmin.hide' : 'categoryAdmin.show')}
        loading={setActive.isPending}
        onClick={toggle}
      >
        {category.isActive ? <EyeOff /> : <Eye />}
      </Button>
    </div>
  );
}
