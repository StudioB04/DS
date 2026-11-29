import { afterEach, describe, expect, it, vi } from "vitest";

import { formatDate } from "./date";

describe("date util", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("without Temporal", () => {
    it("should format an ISO date with a capital on every word", () => {
      vi.stubGlobal("Temporal", undefined);
      expect(formatDate("2026-11-24", "fr-FR")).toBe("Mardi 24 Novembre 2026");
      expect(formatDate("2026-11-24", "en-US")).toBe("Tuesday, November 24, 2026");
      expect(formatDate("2026-01-05", "es-ES")).toBe("Lunes, 5 De Enero De 2026");
    });

    it("should format a Date as its local calendar day", () => {
      vi.stubGlobal("Temporal", undefined);
      expect(formatDate(new Date(2026, 10, 24, 23, 30), "fr-FR")).toBe("Mardi 24 Novembre 2026");
      expect(formatDate(new Date(2026, 10, 24, 0, 30), "fr-FR")).toBe("Mardi 24 Novembre 2026");
    });

    it("should default to English when no locale is given", () => {
      vi.stubGlobal("Temporal", undefined);
      expect(formatDate("2026-11-24")).toBe("Tuesday, November 24, 2026");
    });

    it("should throw on an invalid string or an invalid Date", () => {
      vi.stubGlobal("Temporal", undefined);
      expect(() => formatDate("nope", "fr-FR")).toThrow(RangeError);
      expect(() => formatDate(new Date("nope"), "fr-FR")).toThrow(RangeError);
    });
  });

  describe("with Temporal", () => {
    it("should format the calendar day through Temporal.PlainDate", () => {
      const from = vi.fn(({ year, month, day }: { year: number; month: number; day: number }) => ({
        toLocaleString: (locale: string, options?: Intl.DateTimeFormatOptions) =>
          `${year}-${month}-${day} ${locale} ${options?.weekday ?? ""}`,
      }));
      vi.stubGlobal("Temporal", { PlainDate: { from } });
      expect(formatDate("2026-11-24", "fr-FR")).toBe("2026-11-24 Fr-FR Long");
      expect(from).toHaveBeenCalledWith({ year: 2026, month: 11, day: 24 });

      formatDate(new Date(2026, 0, 5, 23, 30), "fr-FR");
      expect(from).toHaveBeenLastCalledWith({ year: 2026, month: 1, day: 5 });
    });

    it("should throw on an invalid date before calling Temporal", () => {
      const from = vi.fn();
      vi.stubGlobal("Temporal", { PlainDate: { from } });
      expect(() => formatDate("nope", "fr-FR")).toThrow(RangeError);
      expect(from).not.toHaveBeenCalled();
    });
  });
});
