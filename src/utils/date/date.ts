import { capitalize } from "$utils";

/** The calendar day of a date, without any time or time zone. */
interface DateParts {
  year: number;
  month: number;
  day: number;
}

/** The part of a `Temporal.PlainDate` used here (TypeScript 5 ships no Temporal types). */
interface TemporalPlainDate {
  toLocaleString(locale: string, options?: Intl.DateTimeFormatOptions): string;
}

/** The part of the global `Temporal` object used here. */
interface TemporalApi {
  PlainDate: { from(parts: DateParts): TemporalPlainDate };
}

/** Intl options for a long date, e.g. "Tuesday, November 24, 2026". */
const LONG_DATE: Intl.DateTimeFormatOptions = { weekday: "long", day: "numeric", month: "long", year: "numeric" };

/**
 * Reads the calendar day of a date.
 * A date-only ISO string ("2026-11-24") is parsed as UTC, so it is read in UTC to keep it from moving back a day.
 * A `Date` is read in local time, as the person who built it sees it.
 * @param {string | Date} date A date written "YYYY-MM-DD", or a `Date`.
 * @returns {DateParts} The year, month (1-12) and day.
 * @throws {RangeError} When `date` is not a valid date.
 */
function toDateParts(date: string | Date): DateParts {
  const value = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(value.getTime())) {
    throw new RangeError(`Invalid date: ${String(date)}`);
  }

  return typeof date === "string"
    ? { year: value.getUTCFullYear(), month: value.getUTCMonth() + 1, day: value.getUTCDate() }
    : { year: value.getFullYear(), month: value.getMonth() + 1, day: value.getDate() };
}

/**
 * Formats a calendar day through the Temporal API.
 * @param {TemporalApi} temporal The global `Temporal` object.
 * @param {DateParts} parts The calendar day to format.
 * @param {string} locale The locale (BCP 47 tag) of the result.
 * @returns {string} The long date, not capitalized yet.
 */
function formatWithTemporal(temporal: TemporalApi, parts: DateParts, locale: string): string {
  return temporal.PlainDate.from(parts).toLocaleString(locale, LONG_DATE);
}

/**
 * Formats a calendar day through `Date`, for environments without the Temporal API.
 * The day is formatted in UTC, so the time zone cannot move it.
 * @param {DateParts} parts The calendar day to format.
 * @param {string} locale The locale (BCP 47 tag) of the result.
 * @returns {string} The long date, not capitalized yet.
 */
function formatWithDate(parts: DateParts, locale: string): string {
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return date.toLocaleDateString(locale, { ...LONG_DATE, timeZone: "UTC" });
}

/**
 * Long date in the requested locale, with a capital letter on every word ("Mardi 24 Novembre 2026").
 * A string must be written "YYYY-MM-DD" and is never shifted by the time zone; a `Date` is read in local time.
 * Uses the Temporal API when the browser or Node provides it, otherwise `Date`: the result is the same (both go
 * through `Intl`). An invalid `date` throws a `RangeError` in both cases.
 * @param {string | Date} date The date to format: a string written "YYYY-MM-DD" (e.g., "2026-11-24"), or a `Date`.
 * @param {string} [locale="en"] The locale (BCP 47 tag) of the result (e.g., "fr-FR").
 * @returns {string} The long date (e.g., "Mardi 24 Novembre 2026").
 * @throws {RangeError} When `date` is not a valid date.
 */
export function formatDate(date: string | Date, locale: string = "en"): string {
  const parts = toDateParts(date);
  const temporal = (globalThis as { Temporal?: TemporalApi }).Temporal;
  const text = temporal ? formatWithTemporal(temporal, parts, locale) : formatWithDate(parts, locale);
  return capitalize(text, locale);
}
