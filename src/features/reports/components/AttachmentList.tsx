import { ImagePlus, X } from 'lucide-react';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/shared/ui/Button';
import { Skeleton } from '@/shared/ui/States';
import {
  ownerPhotos,
  useAddAttachment,
  useAttachmentUrl,
  useDeleteAttachment,
  type PhotoSource,
} from '../queries';
import { ACCEPTED_IMAGE_TYPES, ReportLimits, type MyReport } from '../types';

const MEGABYTE = 1024 * 1024;

interface AttachmentListProps {
  report: MyReport;
  editable: boolean;
  source?: PhotoSource;
}

/** The report's photos; on a draft the owner adds and removes them. */
export function AttachmentList({ report, editable, source = ownerPhotos }: AttachmentListProps) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const add = useAddAttachment(report.id);
  const remove = useDeleteAttachment(report.id);
  const canAdd = editable && report.attachments.length < ReportLimits.maxAttachments;

  const upload = (file: File | undefined) => {
    if (!file) return;
    if (file.size > ReportLimits.maxAttachmentMegabytes * MEGABYTE) {
      toast.error(t('reports.photoTooLarge', { megabytes: ReportLimits.maxAttachmentMegabytes }));
      return;
    }
    add.mutate(file);
  };

  return (
    <div className="space-y-3">
      {report.attachments.length === 0 && !editable && (
        <p className="text-sm text-muted">{t('reports.noPhotos')}</p>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {report.attachments.map((attachment, index) => (
          <li
            key={attachment.id}
            className="relative aspect-square overflow-hidden rounded-xl border border-border bg-surface-2"
          >
            <AttachmentImage
              reportId={report.id}
              attachmentId={attachment.id}
              source={source}
              alt={t('reports.photoAlt', { index: index + 1 })}
            />
            {editable && (
              <Button
                type="button"
                size="icon-sm"
                variant="secondary"
                className="absolute top-2 right-2 shadow-card"
                aria-label={t('reports.removePhoto')}
                disabled={remove.isPending}
                onClick={() => remove.mutate(attachment.id)}
              >
                <X />
              </Button>
            )}
          </li>
        ))}
        {canAdd && (
          <li>
            <button
              type="button"
              className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong text-sm text-muted transition hover:border-primary hover:text-primary disabled:opacity-60"
              disabled={add.isPending}
              onClick={() => input.current?.click()}
            >
              <ImagePlus className="size-6" />
              {add.isPending ? t('reports.uploading') : t('reports.addPhoto')}
            </button>
            <input
              ref={input}
              type="file"
              accept={ACCEPTED_IMAGE_TYPES}
              className="hidden"
              onChange={(event) => {
                upload(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </li>
        )}
      </ul>
      {editable && (
        <p className="text-xs text-muted">
          {t('reports.photosHint', {
            max: ReportLimits.maxAttachments,
            megabytes: ReportLimits.maxAttachmentMegabytes,
          })}
        </p>
      )}
    </div>
  );
}

function AttachmentImage({
  reportId,
  attachmentId,
  alt,
  source,
}: {
  reportId: string;
  attachmentId: string;
  alt: string;
  source: PhotoSource;
}) {
  const { url } = useAttachmentUrl(reportId, attachmentId, source);
  if (!url) return <Skeleton className="size-full rounded-none" />;
  return <img src={url} alt={alt} className="size-full object-cover" />;
}
