/** Small calendar math on local dates. Times are ignored and always set to midnight. */
export const day = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
export const addDays = (date: Date, count: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
export const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
export const monthStart = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1);

/** Moves by whole months and stays in the month: Jan 31 plus one is the last day of February. */
export const addMonths = (date: Date, count: number) => {
  const last = new Date(date.getFullYear(), date.getMonth() + count + 1, 0).getDate();
  return new Date(date.getFullYear(), date.getMonth() + count, Math.min(date.getDate(), last));
};
export const weekStart = (date: Date, startsOn: number) => addDays(date, -((date.getDay() - startsOn + 7) % 7));

/** Six full weeks, so the grid keeps its height from month to month. */
export const monthGrid = (month: Date, startsOn: number) => {
  const first = weekStart(monthStart(month), startsOn);
  return Array.from({ length: 6 }, (_, week) => Array.from({ length: 7 }, (_, i) => addDays(first, week * 7 + i)));
};
export const isoDay = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

/** Node and browsers disagree on the thin spaces Intl puts in ranges and times, which breaks hydration. */
export const plainSpaces = (text: string) => text.replace(/[\u2009\u202f\u00a0]/g, " ");
