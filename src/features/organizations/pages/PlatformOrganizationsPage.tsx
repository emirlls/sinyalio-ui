import { zodResolver } from '@hookform/resolvers/zod';
import { Building2, Plus } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { Field, Input, Select } from '@/shared/ui/Form';
import { ListCard, ListRow, RowTile } from '@/shared/ui/ListCard';
import { PageLoader } from '@/shared/ui/Spinner';
import { EmptyState, ErrorState, PageHeader } from '@/shared/ui/States';
import { kindKey } from '../model/labels';
import { useAllOrganizations, useCreateOrganization } from '../queries';
import { OrganizationKind } from '../types';

/** Server limits (OrganizationConstants). */
const NAME_MIN = 2;
const NAME_MAX = 128;

/** Platform administration: the organizations using the panel, and creating one with its first owner. */
export default function PlatformOrganizationsPage() {
  const { t } = useTranslation();
  useDocumentTitle(t('platform.title'));
  const organizations = useAllOrganizations();

  return (
    <>
      <PageHeader icon={<Building2 />} title={t('platform.title')} description={t('platform.text')} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {organizations.isPending ? (
          <PageLoader />
        ) : organizations.isError ? (
          <ErrorState error={organizations.error} onRetry={() => organizations.refetch()} />
        ) : organizations.data.length === 0 ? (
          <EmptyState
            icon={<Building2 />}
            title={t('platform.emptyTitle')}
            description={t('platform.emptyText')}
          />
        ) : (
          <ListCard className="self-start">
            {organizations.data.map((o) => (
              <ListRow key={o.id}>
                <RowTile>
                  <Building2 />
                </RowTile>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{o.name}</p>
                  <p className="text-sm text-muted">{t(`organization.kind.${kindKey(o.kind)}`)}</p>
                </div>
              </ListRow>
            ))}
          </ListCard>
        )}
        <CreateOrganizationCard />
      </div>
    </>
  );
}

function CreateOrganizationCard() {
  const { t } = useTranslation();
  const create = useCreateOrganization();
  const schema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .trim()
          .min(NAME_MIN, t('validation.minLength', { count: NAME_MIN }))
          .max(NAME_MAX, t('validation.maxLength', { count: NAME_MAX })),
        kind: z.string(),
        ownerEmail: z.string().trim().min(1, t('validation.required')).email(t('validation.email')),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', kind: String(OrganizationKind.Municipality), ownerEmail: '' },
  });

  return (
    <Card className="self-start">
      <CardHeader icon={<Plus />} title={t('platform.createTitle')} description={t('platform.createText')} />
      <CardContent>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit(({ name, kind, ownerEmail }) =>
            create.mutate(
              { name, kind: Number(kind) as OrganizationKind, ownerEmail },
              {
                onSuccess: () => {
                  toast.success(t('platform.created'));
                  reset();
                },
              },
            ),
          )}
        >
          <Field label={t('platform.name')} error={errors.name?.message}>
            <Input autoComplete="off" {...register('name')} />
          </Field>
          <Field label={t('platform.kind')}>
            <Select {...register('kind')}>
              {Object.values(OrganizationKind).map((kind) => (
                <option key={kind} value={kind}>
                  {t(`organization.kind.${kindKey(kind)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Field
            label={t('platform.ownerEmail')}
            hint={t('platform.ownerEmailHint')}
            error={errors.ownerEmail?.message}
          >
            <Input type="email" autoComplete="off" {...register('ownerEmail')} />
          </Field>
          <Button type="submit" disabled={create.isPending}>
            <Plus /> {t('platform.create')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
