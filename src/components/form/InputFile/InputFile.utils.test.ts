import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatFileSize, isSameFile, matchesAccept, setInputFiles } from "./InputFile.utils";

const file = (name: string, type = "") => new File(["content"], name, { type });

const format = (unit: string, value: number) =>
  new Intl.NumberFormat(undefined, { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: 1 }).format(
    value,
  );

describe("InputFile utils", () => {
  describe("formatFileSize", () => {
    it.each([
      [0, "byte", 0],
      [999, "byte", 999],
      [1000, "kilobyte", 1],
      [1500, "kilobyte", 1.5],
      [999_999, "kilobyte", 1000],
      [1_000_000, "megabyte", 1],
      [4_840_000, "megabyte", 4.8],
      [1_000_000_000, "gigabyte", 1],
      [2_500_000_000_000, "gigabyte", 2500],
    ])("formats %i bytes", (bytes, unit, value) => {
      expect(formatFileSize(bytes)).toBe(format(unit, value));
    });
  });

  describe("matchesAccept", () => {
    it.each([undefined, "", " , "])("accepts every file when accept is %j", (accept) => {
      expect(matchesAccept(file("a.bin"), accept)).toBe(true);
    });

    it("matches the extensions, ignoring the case", () => {
      expect(matchesAccept(file("REPORT.PDF"), ".pdf")).toBe(true);
      expect(matchesAccept(file("report.pdf"), ".PDF,.png")).toBe(true);
      expect(matchesAccept(file("report.docx"), ".pdf,.png")).toBe(false);
    });

    it("matches the mime type wildcards", () => {
      expect(matchesAccept(file("a.png", "image/png"), "image/*")).toBe(true);
      expect(matchesAccept(file("a.pdf", "application/pdf"), "image/*")).toBe(false);
    });

    it("matches the exact mime types, ignoring spaces around the tokens", () => {
      expect(matchesAccept(file("a.pdf", "application/pdf"), "image/png, application/pdf")).toBe(true);
      expect(matchesAccept(file("a.txt", "text/plain"), "application/pdf")).toBe(false);
    });
  });

  describe("isSameFile", () => {
    it("compares the name, the size and the last modification date", () => {
      const first = new File(["abc"], "a.txt", { lastModified: 1 });

      expect(isSameFile(first, new File(["abc"], "a.txt", { lastModified: 1 }))).toBe(true);
      expect(isSameFile(first, new File(["abc"], "b.txt", { lastModified: 1 }))).toBe(false);
      expect(isSameFile(first, new File(["abcd"], "a.txt", { lastModified: 1 }))).toBe(false);
      expect(isSameFile(first, new File(["abc"], "a.txt", { lastModified: 2 }))).toBe(false);
    });
  });

  describe("setInputFiles", () => {
    beforeEach(() => {
      vi.stubGlobal(
        "DataTransfer",
        class {
          list: File[] = [];
          items = { add: (item: File) => this.list.push(item) };
          get files() {
            return this.list;
          }
        },
      );
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });

    it("replaces the files of the input", () => {
      const input = {} as HTMLInputElement;
      const files = [file("a.txt"), file("b.txt")];

      setInputFiles(input, files);

      expect(input.files).toEqual(files);
    });

    it.each([null, undefined])("does nothing without input (%s)", (input) => {
      expect(() => setInputFiles(input, [file("a.txt")])).not.toThrow();
    });
  });
});
