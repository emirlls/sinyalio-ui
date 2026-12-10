import { zodResolver } from '@hookform/resolvers/zod';
import { UserMinus, UserPlus, Users } from 'lucide-react';
import { useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { OrganizationMemberPermissions } from '@/shared/domain/permissions';
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle';
import { Button } from '@/shared/ui/Button';
import { Card, CardContent, CardHeader } from '@/shared/ui/Card';
import { useConfirm } from '@/shared/ui/ConfirmDialog';
import { Field, Input, Select } from '@/shared/ui/Form';
import { ListCard, ListRow, RowTile } from '@/shared/ui/ListCard';
import { PageLoader } from '@/shared/ui/Spinner';
import { ErrorState } from '@/shared/ui/States';
import { roleKey } from '../model/labels';
import { grantableRoles } from '../model/roles';
import { useOrganizationContext } from '../organizationContext';
import { useAddMember, useChangeMemberRole, useOrganizationMembers, useRemoveMember } from '../queries';
import { OrganizationRole, type OrganizationMember } from '../types';

/** Product spec §4.2: who works in the organization and with which role. */
export default function OrganizationMembersPage() {
  const { t } = useTranslation();
  const { organization, permissions } = useOrganizationContext();
  useDocumentTitle(t('organization.tabs.members'));
  const members = useOrganizationMembers(organization.id);
  const canManage = permissions.has(OrganizationMemberPermissions.Manage);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      {members.isPending ? (
        <PageLoader />
      ) : members.isError ? (
        <ErrorState error={members.error} onRetry={() => members.refetch()} />
      ) : (
        <ListCard className="self-start">
          {members.data.map((member) => (
            <MemberRow key={member.id} member={member} canManage={canManage} />
          ))}
        </ListCard>
      )}
      {canManage && <AddMemberCard />}
    </div>
  );
}

function MemberRow({ member, canManage }: { member: OrganizationMember; canManage: boolean }) {
  const { t } = useTranslation();
  const confirm = useConfirm();
  const { organization } = useOrganizationContext();
  const changeRole = useChangeMemberRole(organization.id);
  const remove = useRemoveMember(organization.id);
  const roles = grantableRoles(organization.role);
  // Only an owner may change an owner; for others the row stays read-only.
  const editable =
    canManage && (member.role !== OrganizationRole.Owner || organization.role === OrganizationRole.Owner);
  const name = member.fullName ?? member.userName;

  const onRemove = async () => {
    if (
      await confirm({
        title: t('organization.members.removeTitle', { name }),
        tone: 'danger',
        confirmLabel: t('organization.members.remove'),
      })
    ) {
      remove.mutate(member.id, { onSuccess: () => toast.success(t('organization.members.removed')) });
    }
  };

  return (
    <ListRow>
      <RowTile>{name.slice(0, 2).toLocaleUpperCase()}</RowTile>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{name}</p>
        <p className="truncate text-sm text-muted">{member.email}</p>
      </div>
      {editable ? (
        <>
          <Select
            aria-label={t('organization.members.role')}
            value={member.role}
            disabled={changeRole.isPending}
            onChange={(e) =>
              changeRole.mutate(
                { id: member.id, role: Number(e.target.value) as OrganizationRole },
                { onSuccess: () => toast.success(t('organization.members.roleChanged')) },
              )
            }
            className="w-36"
          >
            {roles.map((role) => (
              <option key={role} value={role}>
                {t(`organization.role.${roleKey(role)}`)}
              </option>
            ))}
          </Select>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={t('organization.members.remove')}
            disabled={remove.isPending}
            onClick={onRemove}
          >
            <UserMinus />
          </Button>
        </>
      ) : (
        <span className="text-sm text-muted">{t(`organization.role.${roleKey(member.role)}`)}</span>
      )}
    </ListRow>
  );
}

function AddMemberCard() {
  const { t } = useTranslation();
  const { organization } = useOrganizationContext();
  const add = useAddMember(organization.id);
  const roles = grantableRoles(organization.role);
  const schema = useMemo(
    () =>
      z.object({
        email: z.string().trim().min(1, t('validation.required')).email(t('validation.email')),
        role: z.string(),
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
    defaultValues: { email: '', role: String(OrganizationRole.Viewer) },
  });

  return (
    <Card className="self-start">
      <CardHeader
        icon={<UserPlus />}
        title={t('organization.members.addTitle')}
        description={t('organization.members.addText')}
      />
      <CardContent>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit(({ email, role }) =>
            add.mutate(
              { email, role: Number(role) as OrganizationRole },
              {
                onSuccess: () => {
                  toast.success(t('organization.members.added'));
                  reset();
                },
              },
            ),
          )}
        >
          <Field label={t('organization.members.email')} error={errors.email?.message}>
            <Input type="email" autoComplete="off" {...register('email')} />
          </Field>
          <Field label={t('organization.members.role')}>
            <Select {...register('role')}>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {t(`organization.role.${roleKey(role)}`)}
                </option>
              ))}
            </Select>
          </Field>
          <Button type="submit" disabled={add.isPending}>
            <Users /> {t('organization.members.add')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
