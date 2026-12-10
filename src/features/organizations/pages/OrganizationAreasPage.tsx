import { MapPinned, MapPinPlus, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { AreaPicker } from '@/features/areas/components/AreaPicker';
import type { Area } from '@/features/areas/types';
import { OrganizationAreaPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { ListCard, ListRow, RowTile } from '@/shared/ui/ListCard';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState } from '@/shared/ui/States';
import { useOrganizationContext } from '../organizationContext';
import { useAddArea, useOrganizationAreas, useRemoveArea } from '../queries';

/** Product spec §4.3: the organization sees only its own areas, with everything inside them. */
export default function OrganizationAreasPage() {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const { organization, permissions } = useOrganizationContext();
  useDocumentTitle(t('organization.tabs.areas'));
  const areas = useOrganizationAreas(organization.id);
  const remove = useRemoveArea(organization.id);
  const canManage = permissions.has(OrganizationAreaPermissions.Manage);

  const onRemove = async (id: string, path: string) => {
    if (
      await confirm({
        title: t('organization.areas.removeTitle', { area: path }),
        tone: 'danger',
        confirmLabel: t('organization.areas.remove'),
      })
    ) {
      remove.mutate(id, { onSuccess: () => toast.success(t('organization.areas.removed')) });
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      {areas.isPending ? (
        <PageLoader />
      ) : areas.isError ? (
        <ErrorState error={areas.error} onRetry={() => areas.refetch()} />
      ) : areas.data.length === 0 ? (
        <EmptyState
          icon={<MapPinned />}
          title={t('organization.noScopeTitle')}
          description={t('organization.noScopeText')}
        />
      ) : (
        <ListCard className="self-start">
          {areas.data.map((area) => (
            <ListRow key={area.id}>
              <RowTile>
                <MapPinned />
              </RowTile>
              <span className="min-w-0 flex-1 break-words">{area.displayPath}</span>
              {canManage && (
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t('organization.areas.remove')}
                  disabled={remove.isPending}
                  onClick={() => onRemove(area.id, area.displayPath)}
                >
                  <X />
                </Button>
              )}
            </ListRow>
          ))}
        </ListCard>
      )}
      {canManage && <AddAreaCard />}
    </div>
  );
}

function AddAreaCard() {
  const { t } = useTranslation();
  const { organization } = useOrganizationContext();
  const add = useAddArea(organization.id);
  const [area, setArea] = useState<Area | null>(null);

  return (
    <Card className="self-start">
      <CardHeader
        icon={<MapPinPlus />}
        title={t('organization.areas.addTitle')}
        description={t('organization.areas.addText')}
      />
      <CardContent className="space-y-4">
        <AreaPicker value={area} onChange={setArea} />
        <Button
          disabled={!area || add.isPending}
          onClick={() =>
            area &&
            add.mutate(area.id, {
              onSuccess: () => {
                toast.success(t('organization.areas.added'));
                setArea(null);
              },
            })
          }
        >
          <MapPinPlus /> {t('organization.areas.add')}
        </Button>
      </CardContent>
    </Card>
  );
}
