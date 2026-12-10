import { EyeOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Tooltip } from '@/shared/ui/Tooltip';
import type { InsightCell } from '../types';

/** A number, or a marked gap where too few people stand behind it to show one (product spec §13.4). */
export function InsightValue({ cell, minGroupSize }: { cell: InsightCell; minGroupSize: number }) {
  const { t } = useTranslation();
  if (!cell.suppressed) return <>{cell.signalCount}</>;
  const label = t('organization.suppressed', { count: minGroupSize });
  return (
    <Tooltip content={label}>
      <span className="inline-flex items-center gap-1 text-subtle" aria-label={label}>
        <EyeOff className="size-[0.8em]" aria-hidden="true" />—
      </span>
    </Tooltip>
  );
}
