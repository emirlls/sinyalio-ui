import {
  Accessibility,
  Bus,
  CircleDot,
  Construction,
  Droplets,
  Lamp,
  type LucideIcon,
  Trash2,
  Volume2,
  Wifi,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge } from '@/shared/ui/Badge';
import { Card } from '@/shared/ui/Card';
import { ErrorState, Skeleton } from '@/shared/ui/States';
import { useCategories } from '../queries';

/** Icons the API may name (CategoryDataSeedContributor); others fall back to a dot. */
const ICONS: Record<string, LucideIcon> = {
  accessibility: Accessibility,
  bus: Bus,
  construction: Construction,
  droplets: Droplets,
  lamp: Lamp,
  'trash-2': Trash2,
  'volume-2': Volume2,
  wifi: Wifi,
};

/** The problem categories with their subcategories, as people can report them. */
export function CategoryGrid() {
  const { t } = useTranslation();
  const categories = useCategories();

  if (categories.isPending) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    );
  }

  if (categories.isError) {
    return <ErrorState error={categories.error} onRetry={() => void categories.refetch()} />;
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {categories.data.map((group) => {
        const Icon = (group.icon && ICONS[group.icon]) || CircleDot;
        return (
          <li key={group.id}>
            <Card className="h-full p-4">
              <div className="flex items-start gap-3">
                <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
                  <Icon className="size-4.5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-semibold break-words">{group.displayName}</h3>
                  {group.isSensitive && <Badge className="mt-1">{t('categories.sensitive')}</Badge>}
                </div>
              </div>
              {group.children.length > 0 && (
                <p className="mt-3 text-sm text-muted">
                  {group.children.map((c) => c.displayName).join(' · ')}
                </p>
              )}
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
