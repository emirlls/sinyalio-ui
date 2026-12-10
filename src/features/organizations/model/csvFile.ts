const twoDigits = (value: number) => String(value).padStart(2, '0');

/** Named after the person's local day, e.g. `sinyalio-sinyaller-2026-12-11.csv`. */
export const signalsCsvName = (now: Date) =>
  `sinyalio-sinyaller-${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}.csv`;

/** Excel reads a CSV as UTF-8 (Turkish letters intact) only when it starts with a byte order mark. */
const BYTE_ORDER_MARK = String.fromCharCode(0xfeff);

export const withByteOrderMark = (csv: string) =>
  csv.startsWith(BYTE_ORDER_MARK) ? csv : `${BYTE_ORDER_MARK}${csv}`;

/** Saves CSV text as a file through a temporary link. */
export const downloadCsv = (fileName: string, csv: string) => {
  const url = URL.createObjectURL(new Blob([withByteOrderMark(csv)], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
};
