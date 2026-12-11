const twoDigits = (value: number) => String(value).padStart(2, '0');

/** The downloaded copy is named after the person's local day, e.g. `sinyalio-verilerim-2026-12-11.json`. */
export const exportFileName = (now: Date) =>
  `sinyalio-verilerim-${now.getFullYear()}-${twoDigits(now.getMonth() + 1)}-${twoDigits(now.getDate())}.json`;

/** Saves data as a JSON file through a temporary link. */
export const downloadJson = (fileName: string, data: unknown) => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: fileName });
  link.click();
  URL.revokeObjectURL(url);
};
