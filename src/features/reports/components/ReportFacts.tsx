import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useCategories } from '@/features/categories/queries';
import { formatDateTime } from '@/shared/lib/datetime';
import { ReportVisibility, type MyReport } from '../types';

/** What, when and how visible: the report's facts as a short definition list. */
export function ReportFacts({ report }: { report: MyReport }) {
  const { t } = useTranslation();
  const categories = useCategories();
  const category = categories.data?.find((c) => c.id === report.categoryId);
  const subCategory = category?.children.find((c) => c.id === report.subCategoryId);

  const facts: [string, ReactNode][] = [
    [t('reports.category'), [category?.displayName, subCategory?.displayName].filter(Boolean).join(' · ')],
    [t('reports.observed'), formatDateTime(report.observedAt)],
    [
      t('reports.visibility'),
      report.visibility === ReportVisibility.Public
        ? t('reports.visibilityPublic')
        : t('reports.visibilityPrivate'),
    ],
    [t('reports.created'), formatDateTime(report.creationTime)],
  ];
  if (report.submittedAt) facts.push([t('reports.submittedAt'), formatDateTime(report.submittedAt)]);
  if (report.withdrawnAt) facts.push([t('reports.progress.withdrawn'), formatDateTime(report.withdrawnAt)]);

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
