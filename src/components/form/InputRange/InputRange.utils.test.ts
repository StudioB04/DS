import { describe, expect, it } from "vitest";
import {
  clamp,
  constrainValues,
  countDecimals,
  formatValue,
  getDecimals,
  getDigits,
  getNearestThumb,
  getPercent,
  getPointerRatio,
  normalizeValues,
  parseNumber,
  snapToStep,
} from "./InputRange.utils";

const bounds = { min: 0, max: 100, step: 10 };
const constraints = { ...bounds, minGap: 0 };

describe("InputRange utils", () => {
  it("clamps a value between two limits", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });

  it("counts the decimals of a number", () => {
    expect(countDecimals(10)).toBe(0);
    expect(countDecimals(0.25)).toBe(2);
  });

  it("takes the decimals of the step and of the minimum", () => {
    expect(getDecimals(bounds)).toBe(0);
    expect(getDecimals({ min: 0, max: 1, step: 0.05 })).toBe(2);
    expect(getDecimals({ min: 0.5, max: 10, step: 1 })).toBe(1);
  });

  it("formats a value with a fixed number of decimals", () => {
    expect(formatValue(5, 0)).toBe("5");
    expect(formatValue(0.5, 2)).toBe("0.50");
  });

  it.each([
    ["42", 42],
    ["  7 ", 7],
    ["12,5", 12.5],
    ["-3", -3],
    ["0", 0],
  ])("parses %j as %d", (text, expected) => {
    expect(parseNumber(text)).toBe(expected);
  });

  it.each(["", "   ", "abc", "1e999", "Infinity"])("rejects %j", (text) => {
    expect(parseNumber(text)).toBeUndefined();
  });

  it("snaps a value to the nearest step", () => {
    expect(snapToStep(24, bounds)).toBe(20);
    expect(snapToStep(26, bounds)).toBe(30);
  });

  it("snaps a value up or down to a step", () => {
    expect(snapToStep(21, bounds, "ceil")).toBe(30);
    expect(snapToStep(29, bounds, "floor")).toBe(20);
  });

  it("keeps the steps relative to the minimum", () => {
    expect(snapToStep(7, { min: 5, max: 50, step: 10 })).toBe(5);
    expect(snapToStep(11, { min: 5, max: 50, step: 10 })).toBe(15);
  });

  it("does not suffer from floating point errors", () => {
    const decimal = { min: 0, max: 1, step: 0.1 };

    expect(snapToStep(0.3, decimal, "floor")).toBe(0.3);
    expect(snapToStep(0.3, decimal, "ceil")).toBe(0.3);
    expect(snapToStep(0.14, decimal)).toBe(0.1);
  });

  it("keeps a snapped value between the minimum and the maximum", () => {
    expect(snapToStep(-40, bounds)).toBe(0);
    expect(snapToStep(400, bounds)).toBe(100);
    expect(snapToStep(95, { min: 0, max: 98, step: 10 })).toBe(90);
  });

  it("converts a value to a percentage of the range", () => {
    expect(getPercent(25, { min: 0, max: 100, step: 1 })).toBe(25);
    expect(getPercent(150, { min: 100, max: 200, step: 1 })).toBe(50);
    expect(getPercent(5, { min: 5, max: 5, step: 1 })).toBe(0);
  });

  describe("constrainValues", () => {
    it("changes the only value of a single range", () => {
      expect(constrainValues([40], 0, 73, constraints)).toEqual([70]);
      expect(constrainValues([40], 0, 500, constraints)).toEqual([100]);
      expect(constrainValues([40], 0, -500, constraints)).toEqual([0]);
    });

    it("stops the lower value on the upper one", () => {
      expect(constrainValues([20, 60], 0, 40, constraints)).toEqual([40, 60]);
      expect(constrainValues([20, 60], 0, 90, constraints)).toEqual([60, 60]);
    });

    it("stops the upper value on the lower one", () => {
      expect(constrainValues([20, 60], 1, 80, constraints)).toEqual([20, 80]);
      expect(constrainValues([20, 60], 1, 0, constraints)).toEqual([20, 20]);
    });

    it("keeps the minimum gap between the two values", () => {
      const gap = { ...constraints, minGap: 30 };

      expect(constrainValues([20, 60], 0, 90, gap)).toEqual([30, 60]);
      expect(constrainValues([20, 60], 1, 0, gap)).toEqual([20, 50]);
    });

    it("rounds the limits given by the gap to the step", () => {
      const gap = { ...constraints, minGap: 25 };

      expect(constrainValues([20, 60], 0, 90, gap)).toEqual([30, 60]);
      expect(constrainValues([20, 60], 1, 0, gap)).toEqual([20, 50]);
    });
  });

  describe("normalizeValues", () => {
    it("starts a single range in the middle", () => {
      expect(normalizeValues(undefined, false, constraints)).toEqual([50]);
    });

    it("starts a dual range between a quarter and three quarters", () => {
      expect(normalizeValues(undefined, true, constraints)).toEqual([30, 80]);
    });

    it("snaps and limits a given value", () => {
      expect(normalizeValues(43, false, constraints)).toEqual([40]);
      expect(normalizeValues(250, false, constraints)).toEqual([100]);
    });

    it("snaps and limits a given pair", () => {
      expect(normalizeValues([13, 87], true, constraints)).toEqual([10, 90]);
      expect(normalizeValues([-10, 500], true, constraints)).toEqual([0, 100]);
    });

    it("puts a crossed pair back in order", () => {
      expect(normalizeValues([80, 20], true, constraints)).toEqual([20, 20]);
    });

    it("keeps the minimum gap of a pair", () => {
      expect(normalizeValues([50, 50], true, { ...constraints, minGap: 20 })).toEqual([30, 50]);
    });
  });

  it("gives the text box room for three digits at least", () => {
    expect(getDigits(bounds)).toBe(3);
    expect(getDigits({ min: 0, max: 5000, step: 1 })).toBe(4);
    expect(getDigits({ min: -1000, max: 10, step: 1 })).toBe(5);
    expect(getDigits({ min: 0, max: 1, step: 0.05 })).toBe(4);
  });

  describe("getPointerRatio", () => {
    it("gives the ratio of the pointer along the track, without the thumb size", () => {
      expect(getPointerRatio(210, 100, 220, 20, false)).toBe(0.5);
      expect(getPointerRatio(110, 100, 220, 20, false)).toBe(0);
      expect(getPointerRatio(310, 100, 220, 20, false)).toBe(1);
    });

    it("limits the ratio to the track", () => {
      expect(getPointerRatio(0, 100, 220, 20, false)).toBe(0);
      expect(getPointerRatio(1000, 100, 220, 20, false)).toBe(1);
    });

    it("inverts the ratio in a right-to-left track", () => {
      expect(getPointerRatio(160, 100, 220, 20, true)).toBe(0.75);
    });

    it("does not divide by zero on a track as narrow as the thumb", () => {
      expect(getPointerRatio(100, 100, 20, 20, false)).toBe(0);
    });
  });

  describe("getNearestThumb", () => {
    it("always picks the only thumb of a single range", () => {
      expect(getNearestThumb([40], 90)).toBe(0);
    });

    it("picks the closest thumb of a dual range", () => {
      expect(getNearestThumb([20, 80], 30)).toBe(0);
      expect(getNearestThumb([20, 80], 70)).toBe(1);
    });

    it("picks the upper thumb in the middle of the two", () => {
      expect(getNearestThumb([20, 80], 50)).toBe(1);
    });

    it("picks the thumb that can move when both are at the same place", () => {
      expect(getNearestThumb([50, 50], 10)).toBe(0);
      expect(getNearestThumb([50, 50], 90)).toBe(1);
      expect(getNearestThumb([50, 50], 50)).toBe(1);
    });
  });
});
