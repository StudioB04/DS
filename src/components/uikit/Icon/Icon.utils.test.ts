import { describe, expect, it } from "vitest";
import { LucideIconMap } from "./Icon.types";
import { IconDataUri } from "./Icon.utils";

function decode(uri: string) {
  const prefix = 'url("data:image/svg+xml,';
  expect(uri.startsWith(prefix)).toBe(true);
  expect(uri.endsWith('")')).toBe(true);

  return decodeURIComponent(uri.slice(prefix.length, -2));
}

describe("IconDataUri", () => {
  it("returns a quoted CSS url() holding an SVG data URI", () => {
    const uri = IconDataUri("chevron-down");

    expect(decode(uri)).toMatch(/^<svg [^>]*viewBox="0 0 24 24"[^>]*>.*<\/svg>$/);
  });

  it("encodes the characters that would break a CSS url()", () => {
    const uri = IconDataUri("chevron-down");
    const payload = uri.slice('url("data:image/svg+xml,'.length, -2);

    expect(payload).not.toMatch(/[<>"'# ]/);
  });

  it("draws the nodes of the icon with their attributes", () => {
    expect(decode(IconDataUri("chevron-down"))).toContain('<path d="m6 9 6 6 6-6"/>');
  });

  it("draws every node of an icon made of several shapes", () => {
    const svg = decode(IconDataUri("circle-check"));

    expect(svg).toContain("<circle");
    expect(svg).toContain("<path");
  });

  it("produces a valid SVG document for every Lucide icon", () => {
    const parser = new DOMParser();

    for (const name of LucideIconMap) {
      const document = parser.parseFromString(decode(IconDataUri(name)), "image/svg+xml");

      expect(document.querySelector("parsererror"), name).toBeNull();
    }
  });
});
