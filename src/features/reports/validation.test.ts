import { describe, expect, it } from 'vitest';
import { reportFormSchema, type ReportFormValues } from './validation';

const t = (key: string) => key;
const schema = reportFormSchema(t as never);
const hoursAgo = (hours: number) => {
  const date = new Date(Date.now() - hours * 3_600_000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

const valid: ReportFormValues = {
  title: 'Sokak lambası yanmıyor',
  description: 'Üç gündür akşamları sokak karanlık.',
  categoryId: '3f2504e0-4f89-41d3-9a0c-0305e82c3301',
  subCategoryId: '',
  observedAt: hoursAgo(2),
  visibility: 0,
  location: { latitude: 39.7767, longitude: 30.5206 },
};

const errorsOf = (values: ReportFormValues) => {
  const result = schema.safeParse(values);
  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'));
};

describe('reportFormSchema', () => {
  it('accepts a complete report', () => {
    expect(errorsOf(valid)).toEqual([]);
  });

  it('measures title and description without surrounding spaces', () => {
    expect(errorsOf({ ...valid, title: '  abc   ' })).toEqual(['title']);
    expect(errorsOf({ ...valid, description: '   short    ' })).toEqual(['description']);
    expect(errorsOf({ ...valid, title: 'x'.repeat(121) })).toEqual(['title']);
    expect(errorsOf({ ...valid, description: 'x'.repeat(2001) })).toEqual(['description']);
  });

  it('needs a category and a place on the map', () => {
    expect(errorsOf({ ...valid, categoryId: '' })).toEqual(['categoryId']);
    expect(errorsOf({ ...valid, location: null })).toEqual(['location']);
  });

  it('refuses a time in the future or older than 90 days', () => {
    expect(errorsOf({ ...valid, observedAt: hoursAgo(-2) })).toEqual(['observedAt']);
    expect(errorsOf({ ...valid, observedAt: hoursAgo(91 * 24) })).toEqual(['observedAt']);
    expect(errorsOf({ ...valid, observedAt: '' })).toEqual(['observedAt']);
  });
});
