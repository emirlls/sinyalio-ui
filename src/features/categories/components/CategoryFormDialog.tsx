import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { cn } from '@/shared/lib/cn';
import { Button } from '@/shared/ui/Button';
import { Checkbox } from '@/shared/ui/Checkbox';
import { Dialog, DialogContent } from '@/shared/ui/Dialog';
import { Field, Input } from '@/shared/ui/Form';
import { categoryAdminApi } from '../api';
import { CATEGORY_ICONS } from '../model/categoryIcons';
import { useCategoryMutation } from '../queries';
import { CategoryLimits, type CategoryAdmin, type CreateCategory, type UpdateCategory } from '../types';

/** What the dialog is for: a new category (under `parent`, or top-level), or changing `category`. */
export type CategoryDialogMode =
  { kind: 'create'; parent: CategoryAdmin | null } | { kind: 'edit'; category: CategoryAdmin };

const FORM_ID = 'category-form';

export function CategoryFormDialog({
  mode,
  onClose,
}: {
  mode: CategoryDialogMode | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const title =
    mode?.kind === 'edit'
      ? t('categoryAdmin.editTitle')
      : mode?.parent
        ? t('categoryAdmin.createSubTitle', { parent: mode.parent.name })
        : t('categoryAdmin.createTitle');

  return (
    <Dialog open={mode !== null} onOpenChange={(open) => !open && onClose()}>
      {mode && (
        <DialogContent
          title={title}
          closeLabel={t('common.close')}
          footer={
            <>
              <Button variant="secondary" onClick={onClose}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" form={FORM_ID}>
                {t('common.saveChanges')}
              </Button>
            </>
          }
        >
          <CategoryForm key={mode.kind === 'edit' ? mode.category.id : 'new'} mode={mode} onDone={onClose} />
        </DialogContent>
      )}
    </Dialog>
  );
}

function CategoryForm({ mode, onDone }: { mode: CategoryDialogMode; onDone: () => void }) {
  const { t } = useTranslation();
  const editing = mode.kind === 'edit' ? mode.category : null;
  const create = useCategoryMutation((body: CreateCategory) => categoryAdminApi.create(body));
  const update = useCategoryMutation((body: UpdateCategory) =>
    categoryAdminApi.update(editing?.id ?? '', body),
  );

  const schema = useMemo(() => {
    const name = z
      .string()
      .trim()
      .max(CategoryLimits.nameMax, t('validation.maxLength', { count: CategoryLimits.nameMax }));
    return z.object({
      name: name.min(1, t('validation.required')),
      nameEn: name,
      icon: z.string().min(1, t('validation.required')),
      isSensitive: z.boolean(),
      sortOrder: z.number().int().min(0),
    });
  }, [t]);
  type Values = z.infer<typeof schema>;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: editing?.name ?? '',
      nameEn: editing?.nameEn ?? '',
      icon: editing?.icon ?? (mode.kind === 'create' ? (mode.parent?.icon ?? 'circle-dot') : 'circle-dot'),
      isSensitive: editing?.isSensitive ?? (mode.kind === 'create' && (mode.parent?.isSensitive ?? false)),
      sortOrder: editing?.sortOrder ?? 0,
    },
  });

  const done = (message: string) => () => {
    toast.success(message);
    onDone();
  };

  const submit = handleSubmit(({ nameEn, sortOrder, ...values }) => {
    const text = { ...values, nameEn: nameEn || null };
    if (editing) {
      update.mutate({ ...text, sortOrder }, { onSuccess: done(t('categoryAdmin.saved')) });
    } else {
      const parentId = mode.kind === 'create' ? (mode.parent?.id ?? null) : null;
      create.mutate({ ...text, parentId }, { onSuccess: done(t('categoryAdmin.created')) });
    }
  });

  return (
    <form id={FORM_ID} noValidate className="space-y-4" onSubmit={submit}>
      <Field label={t('categoryAdmin.name')} error={errors.name?.message}>
        <Input maxLength={CategoryLimits.nameMax} autoFocus {...register('name')} />
      </Field>
      <Field
        label={t('categoryAdmin.nameEn')}
        hint={t('categoryAdmin.nameEnHint')}
        error={errors.nameEn?.message}
        optional
        optionalLabel={t('common.optional')}
      >
        <Input maxLength={CategoryLimits.nameMax} lang="en" {...register('nameEn')} />
      </Field>
      <Controller
        control={control}
        name="icon"
        render={({ field }) => (
          <Field label={t('categoryAdmin.icon')} error={errors.icon?.message}>
            <div role="radiogroup" aria-label={t('categoryAdmin.icon')} className="flex flex-wrap gap-1.5">
              {Object.entries(CATEGORY_ICONS).map(([name, Icon]) => (
                <button
                  key={name}
                  type="button"
                  role="radio"
                  aria-checked={field.value === name}
                  aria-label={name}
                  title={name}
                  onClick={() => field.onChange(name)}
                  className={cn(
                    'grid size-9 place-items-center rounded-lg border transition',
                    field.value === name
                      ? 'border-primary bg-primary-soft text-primary'
                      : 'border-border text-muted hover:text-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          </Field>
        )}
      />
      <Controller
        control={control}
        name="isSensitive"
        render={({ field }) => (
          <Checkbox
            checked={field.value}
            onCheckedChange={field.onChange}
            label={t('categoryAdmin.sensitive')}
            description={t('categoryAdmin.sensitiveText')}
          />
        )}
      />
      {editing && (
        <Field
          label={t('categoryAdmin.sortOrder')}
          hint={t('categoryAdmin.sortOrderHint')}
          error={errors.sortOrder?.message}
        >
          <Input
            type="number"
            min={0}
            inputMode="numeric"
            {...register('sortOrder', { valueAsNumber: true })}
          />
        </Field>
      )}
    </form>
  );
}
