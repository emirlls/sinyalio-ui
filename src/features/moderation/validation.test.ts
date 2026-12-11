import { describe, expect, it } from 'vitest';
import { ModerationReason } from '@/features/reports/types';
import { decisionSchema } from './validation';

const t = (key: string) => key;
const paths = (kind: 'reject' | 'requestEdit' | 'unpublish', reason: ModerationReason, note: string) => {
  const result = decisionSchema(t as never, kind).safeParse({ reason, note });
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('decisionSchema', () => {
  it('lets a rejection go without a note unless the reason is "other"', () => {
    expect(paths('reject', ModerationReason.Spam, '')).toEqual([]);
    expect(paths('reject', ModerationReason.Other, '   ')).toEqual(['note']);
  });

  it('always needs a note when asking for changes', () => {
    expect(paths('requestEdit', ModerationReason.InsufficientDetail, '')).toEqual(['note']);
    expect(paths('requestEdit', ModerationReason.InsufficientDetail, 'Hangi sokak?')).toEqual([]);
  });

  it('keeps notes within 1000 characters', () => {
    expect(paths('reject', ModerationReason.Spam, 'x'.repeat(1001))).toEqual(['note']);
  });

  it('treats unpublishing like a rejection', () => {
    expect(paths('unpublish', ModerationReason.PersonalData, '')).toEqual([]);
    expect(paths('unpublish', ModerationReason.Other, '')).toEqual(['note']);
  });
});
