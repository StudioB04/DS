import { describe, expect, it } from "vitest";
import { BLACK, formatColor, parseColor, toHex } from "./InputColor.utils";

const BRAND = { r: 190, g: 18, b: 60 };

describe("InputColor utils", () => {
  describe("parseColor", () => {
    it.each([
      ["#be123c", BRAND],
      ["be123c", BRAND],
      ["#BE123C", BRAND],
      ["  #be123c  ", BRAND],
      ["#c0f", { r: 204, g: 0, b: 255 }],
      ["c0f", { r: 204, g: 0, b: 255 }],
    ])("reads the hex color %s", (text, expected) => {
      expect(parseColor(text)).toEqual(expected);
    });

    it.each([
      ["rgb(190 18 60)", BRAND],
      ["rgb(190, 18, 60)", BRAND],
      ["RGB(190 18 60)", BRAND],
      ["rgb(74.5% 7% 23.5%)", BRAND],
      ["rgb(300 -20 60.4)", { r: 255, g: 0, b: 60 }],
    ])("reads the rgb color %s", (text, expected) => {
      expect(parseColor(text)).toEqual(expected);
    });

    it.each([
      ["hsl(345 83% 41%)", { r: 191, g: 18, b: 61 }],
      ["hsl(345deg, 83%, 41%)", { r: 191, g: 18, b: 61 }],
      ["hsl(0 100% 50%)", { r: 255, g: 0, b: 0 }],
      ["hsl(120 100 25)", { r: 0, g: 128, b: 0 }],
      ["hsl(-120 100% 50%)", { r: 0, g: 0, b: 255 }],
      ["hsl(480 100% 50%)", { r: 0, g: 255, b: 0 }],
      ["hsl(0 0% 100%)", { r: 255, g: 255, b: 255 }],
      ["hsl(0 150% 150%)", { r: 255, g: 255, b: 255 }],
    ])("reads the hsl color %s", (text, expected) => {
      expect(parseColor(text)).toEqual(expected);
    });

    it.each([
      ["oklch(0.514 0.198 17)", BRAND],
      ["oklch(51.4% 0.198 17deg)", BRAND],
      ["oklch(51.4% 49.5% 17)", BRAND],
      ["oklch(1 0 0)", { r: 255, g: 255, b: 255 }],
      ["oklch(0 0 0)", BLACK],
    ])("reads the oklch color %s", (text, expected) => {
      const color = parseColor(text);

      expect(color).toBeDefined();
      expect(Math.abs((color?.r ?? 0) - expected.r)).toBeLessThanOrEqual(2);
      expect(Math.abs((color?.g ?? 0) - expected.g)).toBeLessThanOrEqual(2);
      expect(Math.abs((color?.b ?? 0) - expected.b)).toBeLessThanOrEqual(2);
    });

    it("keeps the colors out of the sRGB gamut in the range", () => {
      const color = parseColor("oklch(0.7 0.4 150)");

      expect(color).toBeDefined();
      for (const channel of [color?.r, color?.g, color?.b]) {
        expect(channel).toBeGreaterThanOrEqual(0);
        expect(channel).toBeLessThanOrEqual(255);
      }
    });

    it.each([
      ["color(srgb 0.745 0.07 0.235)", BRAND],
      ["color(srgb 74.5% 7% 23.5%)", BRAND],
      ["color(srgb 1 1 1)", { r: 255, g: 255, b: 255 }],
    ])("reads the color() color %s", (text, expected) => {
      expect(parseColor(text)).toEqual(expected);
    });

    it.each([
      ["#be123c80", BRAND],
      ["#c0f8", { r: 204, g: 0, b: 255 }],
      ["rgb(190 18 60 / 0.5)", BRAND],
      ["rgba(190, 18, 60, 0.5)", BRAND],
      ["hsl(345 83% 41% / 50%)", { r: 191, g: 18, b: 61 }],
      ["color(srgb 0.745 0.07 0.235 / 0.5)", BRAND],
    ])("ignores the alpha of %s", (text, expected) => {
      expect(parseColor(text)).toEqual(expected);
    });

    it.each([
      "",
      "   ",
      "red",
      "#12",
      "#12345",
      "#1234567",
      "#ggg",
      "rgb(1 2)",
      "rgb(1 2 3 4 5)",
      "rgb(1 2 x)",
      "rgb(1 2 3",
      "rgb 1 2 3",
      "hex(1 2 3)",
      "color(display-p3 1 0 0)",
      "color(srgb 1 0)",
    ])("rejects %j", (text) => {
      expect(parseColor(text)).toBeUndefined();
    });
  });

  describe("toHex", () => {
    it("writes six lowercase digits", () => {
      expect(toHex(BRAND)).toBe("#be123c");
      expect(toHex(BLACK)).toBe("#000000");
      expect(toHex({ r: 255, g: 255, b: 255 })).toBe("#ffffff");
    });
  });

  describe("formatColor", () => {
    it("writes every format", () => {
      expect(formatColor(BRAND, "hex")).toBe("#be123c");
      expect(formatColor(BRAND, "rgb")).toBe("rgb(190 18 60)");
      expect(formatColor(BRAND, "hsl")).toBe("hsl(345 83% 41%)");
      expect(formatColor(BRAND, "oklch")).toBe("oklch(0.514 0.198 17)");
    });

    it("gives no hue to the greys", () => {
      const grey = { r: 128, g: 128, b: 128 };

      expect(formatColor(grey, "hsl")).toBe("hsl(0 0% 50%)");
      expect(formatColor(grey, "oklch")).toBe("oklch(0.6 0 0)");
      expect(formatColor(BLACK, "oklch")).toBe("oklch(0 0 0)");
      expect(formatColor({ r: 255, g: 255, b: 255 }, "oklch")).toBe("oklch(1 0 0)");
    });

    it("finds the hue of every dominant channel", () => {
      expect(formatColor({ r: 255, g: 0, b: 0 }, "hsl")).toBe("hsl(0 100% 50%)");
      expect(formatColor({ r: 255, g: 0, b: 128 }, "hsl")).toBe("hsl(330 100% 50%)");
      expect(formatColor({ r: 0, g: 255, b: 0 }, "hsl")).toBe("hsl(120 100% 50%)");
      expect(formatColor({ r: 0, g: 0, b: 255 }, "hsl")).toBe("hsl(240 100% 50%)");
    });
  });

  describe("round trips", () => {
    it.each([BRAND, { r: 12, g: 200, b: 99 }, { r: 255, g: 255, b: 255 }, { r: 34, g: 121, b: 78 }])(
      "keeps %j through hex and rgb",
      (color) => {
        expect(parseColor(formatColor(color, "hex"))).toEqual(color);
        expect(parseColor(formatColor(color, "rgb"))).toEqual(color);
      },
    );

    it.each([BRAND, { r: 12, g: 200, b: 99 }, { r: 120, g: 120, b: 255 }, { r: 34, g: 121, b: 78 }])(
      "stays close to %j through hsl and oklch",
      (color) => {
        for (const format of ["hsl", "oklch"] as const) {
          const back = parseColor(formatColor(color, format));

          expect(Math.abs((back?.r ?? 0) - color.r)).toBeLessThanOrEqual(3);
          expect(Math.abs((back?.g ?? 0) - color.g)).toBeLessThanOrEqual(3);
          expect(Math.abs((back?.b ?? 0) - color.b)).toBeLessThanOrEqual(3);
        }
      },
    );
  });
});
