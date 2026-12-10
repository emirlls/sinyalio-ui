import type { TFunction } from 'i18next';
import { z } from 'zod';
import { ReportLimits, ReportVisibility } from './types';

/** The API allows a little clock difference between the phone and the server. */
const CLOCK_SKEW_MS = 5 * 60_000;
const DAY_MS = 24 * 60 * 60_000;

const trimmedLength = (t: TFunction, min: number, max: number) =>
  z
    .string()
    .refine((value) => value.trim().length >= min, t('validation.minLength', { count: min }))
    .refine((value) => value.trim().length <= max, t('validation.maxLength', { count: max }));

/** The report form; mirrors ReportSaveDtoValidator and the time rules of ReportManager. */
export const reportFormSchema = (t: TFunction) =>
  z.object({
    title: trimmedLength(t, ReportLimits.titleMin, ReportLimits.titleMax),
    description: trimmedLength(t, ReportLimits.descriptionMin, ReportLimits.descriptionMax),
    categoryId: z.string().min(1, t('reports.validation.category')),
    subCategoryId: z.string(),
    /** <input type="datetime-local"> value, in the browser's time zone. */
    observedAt: z.string().refine(
      (value) => {
        const time = new Date(value).getTime();
        if (!value || Number.isNaN(time)) return false;
        const now = Date.now();
        return time <= now + CLOCK_SKEW_MS && time >= now - ReportLimits.maxObservedAgeDays * DAY_MS;
      },
      t('reports.validation.observedAt', { days: ReportLimits.maxObservedAgeDays }),
    ),
    visibility: z.enum(ReportVisibility),
    location: z
      .object({ latitude: z.number(), longitude: z.number() })
      .nullable()
      .refine((value) => value !== null, t('reports.validation.location')),
  });

export type ReportFormValues = z.input<ReturnType<typeof reportFormSchema>>;
