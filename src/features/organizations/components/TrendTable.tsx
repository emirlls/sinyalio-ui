import { useTranslation } from 'react-i18next';
import { useCategories } from '@/features/categories/queries';
import { formatDayMonth } from '@/shared/lib/datetime';
import { busiestCell, cellShade } from '../model/insightCell';
import type { OrganizationTrend } from '../types';
import { InsightValue } from './InsightValue';

/** New signals per category and week (product spec §12.2), shaded by how busy each week was. */
export function TrendTable({ trend, minGroupSize }: { trend: OrganizationTrend; minGroupSize: number }) {
  const { t } = useTranslation();
  const categories = useCategories();
  const max = busiestCell(trend.series.map((s) => s.cells));
  const nameOf = (id: string) => categories.data?.find((c) => c.id === id)?.displayName ?? '';

  if (trend.series.length === 0) {
    return <p className="text-sm text-muted">{t('organization.trend.empty')}</p>;
  }

  return (
    <div className="scrollbar-thin overflow-x-auto">
      <table className="w-full min-w-max border-separate border-spacing-1 text-sm">
        <caption className="sr-only">{t('organization.trend.title')}</caption>
        <thead>
          <tr>
            <th scope="col" className="text-left font-medium text-muted">
              {t('organization.trend.category')}
            </th>
            {trend.weeks.map((week) => (
              <th key={week} scope="col" className="text-center text-xs font-normal text-subtle tabular-nums">
                {formatDayMonth(week)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {trend.series.map((series) => (
            <tr key={series.categoryId}>
              <th scope="row" className="pr-2 text-left font-medium whitespace-nowrap">
                {nameOf(series.categoryId)}
              </th>
              {series.cells.map((cell, index) => (
                <td
                  key={trend.weeks[index]}
                  className="h-9 min-w-9 rounded-md text-center tabular-nums"
                  style={{
                    backgroundColor: `color-mix(in oklab, var(--color-primary) ${Math.round(cellShade(cell, max) * 70)}%, var(--color-surface-2))`,
                  }}
                >
                  <InsightValue cell={cell} minGroupSize={minGroupSize} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
