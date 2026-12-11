import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Save, TriangleAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { AreaPicker } from '@/features/areas/components/AreaPicker';
import { usePreferredCity } from '@/features/areas/model/preferredCity';
import { useAreaResolution } from '@/features/areas/queries';
import { AreaType, type Area } from '@/features/areas/types';
import { useCategories } from '@/features/categories/queries';
import { fromDateTimeLocalInput, toDateTimeLocalInput } from '@/shared/lib/datetime';
import { LocationPicker, type MapFocus } from '@/shared/map/LocationPicker';
import { AREA_ZOOM } from '@/shared/map/mapStyle';
import { Button } from '@/shared/ui/Button';
import { Field, Input, Select, Textarea } from '@/shared/ui/Form';
import { Segmented } from '@/shared/ui/Segmented';
import type { StartPoint } from '../model/startPoint';
import { ReportVisibility, type MyReport, type ReportSave } from '../types';
import { reportFormSchema, type ReportFormValues } from '../validation';

interface ReportFormProps {
  /** The draft being edited; a new report starts empty. */
  report?: MyReport;
  /** Where a new report's map starts, e.g. from "Report a problem here". */
  start?: StartPoint | null;
  pending: boolean;
  onSave: (values: ReportSave) => void;
}

const zoomFor = (type: Area['type']) =>
  type === AreaType.Neighborhood
    ? AREA_ZOOM.neighborhood
    : type === AreaType.District
      ? AREA_ZOOM.district
      : AREA_ZOOM.city;

/** What the problem is, when it was seen, and where (a pin on the map; the area search only moves the map). */
export function ReportForm({ report, start, pending, onSave }: ReportFormProps) {
  const { t } = useTranslation();
  const categories = useCategories();
  const [city] = usePreferredCity();
  const [area, setArea] = useState<Area | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(() =>
    start ? { ...start, zoom: AREA_ZOOM.neighborhood } : null,
  );
  const schema = useMemo(() => reportFormSchema(t), [t]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: report?.title ?? '',
      description: report?.description ?? '',
      categoryId: report?.categoryId ?? '',
      subCategoryId: report?.subCategoryId ?? '',
      observedAt: toDateTimeLocalInput(report?.observedAt ?? new Date()),
      visibility: report?.visibility ?? ReportVisibility.Public,
      location: report ? { latitude: report.latitude, longitude: report.longitude } : null,
    },
  });

  const [categoryId, subCategoryId, location] = useWatch({
    control,
    name: ['categoryId', 'subCategoryId', 'location'],
  });
  const category = categories.data?.find((c) => c.id === categoryId);
  const subCategory = category?.children.find((c) => c.id === subCategoryId);
  const sensitive = !!category?.isSensitive || !!subCategory?.isSensitive;
  const resolution = useAreaResolution(location);
  const place =
    resolution.data && (resolution.data.neighborhood ?? resolution.data.district ?? resolution.data.city);

  const chooseArea = (next: Area | null) => {
    setArea(next);
    if (next?.latitude != null && next.longitude != null) {
      setFocus({ latitude: next.latitude, longitude: next.longitude, zoom: zoomFor(next.type) });
    }
  };

  const save = (values: ReportFormValues) =>
    onSave({
      title: values.title.trim(),
      description: values.description.trim(),
      categoryId: values.categoryId,
      subCategoryId: values.subCategoryId || null,
      observedAt: fromDateTimeLocalInput(values.observedAt)!,
      visibility: values.visibility,
      latitude: values.location!.latitude,
      longitude: values.location!.longitude,
    });

  return (
    <form
      className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
      noValidate
      onSubmit={handleSubmit(save)}
    >
      <div className="space-y-4">
        <Field label={t('reports.title')} hint={t('reports.titleHint')} error={errors.title?.message}>
          <Input autoFocus={!report} maxLength={120} {...register('title')} />
        </Field>
        <Field
          label={t('reports.description')}
          hint={t('reports.descriptionHint')}
          error={errors.description?.message}
        >
          <Textarea rows={5} maxLength={2000} {...register('description')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('reports.category')} error={errors.categoryId?.message}>
            <Select
              {...register('categoryId', { onChange: () => setValue('subCategoryId', '') })}
              disabled={categories.isPending}
            >
              <option value="">{t('reports.chooseCategory')}</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName}
                </option>
              ))}
            </Select>
          </Field>
          {category && category.children.length > 0 && (
            <Field label={t('reports.subCategory')}>
              <Select {...register('subCategoryId')}>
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
        {sensitive && <p className="text-sm text-muted">{t('reports.sensitiveHint')}</p>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t('reports.observedAt')} error={errors.observedAt?.message}>
            <Input type="datetime-local" max={toDateTimeLocalInput(new Date())} {...register('observedAt')} />
          </Field>
          <Field label={t('reports.visibility')} hint={t('reports.visibilityHint')}>
            <Controller
              control={control}
              name="visibility"
              render={({ field }) => (
                <Segmented
                  ariaLabel={t('reports.visibility')}
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { value: ReportVisibility.Public, label: t('reports.visibilityPublic') },
                    { value: ReportVisibility.Private, label: t('reports.visibilityPrivate') },
                  ]}
                />
              )}
            />
          </Field>
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <h3 className="text-sm font-medium">{t('reports.findArea')}</h3>
          <AreaPicker value={area} onChange={chooseArea} initialCityId={city?.id ?? null} />
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-medium">{t('reports.location')}</h3>
          <Controller
            control={control}
            name="location"
            render={({ field }) => (
              <LocationPicker
                value={field.value}
                onChange={field.onChange}
                focus={focus}
                invalid={!!errors.location}
              />
            )}
          />
          {errors.location?.message && <p className="text-sm text-danger">{errors.location.message}</p>}
          {location && resolution.isSuccess && (
            <p
              className={
                place
                  ? 'flex items-start gap-1.5 text-sm text-muted'
                  : 'flex items-start gap-1.5 text-sm text-warning'
              }
            >
              {place ? (
                <MapPin className="mt-0.5 size-4 shrink-0" />
              ) : (
                <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              )}
              {place ? t('reports.placeIn', { path: place.displayPath }) : t('reports.outsideArea')}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end xl:col-span-2">
        <Button type="submit" size="lg" loading={pending}>
          {!pending && <Save />}
          {pending ? t('reports.saving') : t('reports.saveDraft')}
        </Button>
      </div>
    </form>
  );
}
