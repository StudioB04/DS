import type { InputColorFormat } from "./InputColor.types";

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Token {
  value: number;
  percent: boolean;
}

type Triplet = [number, number, number];

export const BLACK: Rgb = { r: 0, g: 0, b: 0 };

const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/;
const FUNCTION = /^(rgba?|hsla?|oklch|color)\(([^)]*)\)$/;
const TOKEN = /^([+-]?(?:\d+\.?\d*|\.\d+))(%|deg)?$/;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number, decimals = 0) => Number(value.toFixed(decimals));
const hex2 = (value: number) => value.toString(16).padStart(2, "0");
const isToken = (token: Token | undefined): token is Token => token !== undefined;

function parseToken(text: string): Token | undefined {
  const match = TOKEN.exec(text);

  return match ? { value: Number(match[1]), percent: match[2] === "%" } : undefined;
}

const channel = ({ value, percent }: Token, scale: number) => (percent ? (value / 100) * scale : value);

function parseHex(digits: string): Rgb {
  const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join("") : digits;
  const [r, g, b] = [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16));

  return { r, g, b };
}

function srgbToLinear(value: number) {
  const unit = value / 255;

  return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(value: number) {
  const unit = clamp(value, 0, 1);

  return (unit <= 0.0031308 ? unit * 12.92 : 1.055 * unit ** (1 / 2.4) - 0.055) * 255;
}

function hslToRgb(hue: number, saturation: number, lightness: number): Triplet {
  const h = ((hue % 360) + 360) % 360;
  const s = clamp(saturation, 0, 1);
  const l = clamp(lightness, 0, 1);
  const amount = s * Math.min(l, 1 - l);
  const convert = (offset: number) => {
    const k = (offset + h / 30) % 12;

    return (l - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255;
  };

  return [convert(0), convert(8), convert(4)];
}

function rgbToHsl({ r, g, b }: Rgb): Triplet {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue);
  const delta = max - Math.min(red, green, blue);
  const lightness = max - delta / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;

  if (delta !== 0) {
    if (max === red) hue = ((green - blue) / delta) % 6;
    else if (max === green) hue = (blue - red) / delta + 2;
    else hue = (red - green) / delta + 4;
  }

  return [(hue * 60 + 360) % 360, saturation, lightness];
}

function oklchToRgb(lightness: number, chroma: number, hue: number): Triplet {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    linearToSrgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    linearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    linearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
  ];
}

function rgbToOklch({ r, g, b }: Rgb): Triplet {
  const [red, green, blue] = [srgbToLinear(r), srgbToLinear(g), srgbToLinear(b)];
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const b2 = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, b2);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    chroma,
    chroma < 0.0005 ? 0 : ((Math.atan2(b2, a) * 180) / Math.PI + 360) % 360,
  ];
}

export function parseColor(text: string): Rgb | undefined {
  const source = text.trim().toLowerCase();
  const hex = HEX.exec(source);

  if (hex) return parseHex(hex[1]);

  const match = FUNCTION.exec(source);

  if (!match) return undefined;

  const name = match[1].slice(0, 3);
  const words = match[2].split(/[\s,/]+/).filter(Boolean);
  const isSrgb = name === "col";

  if (isSrgb && words.shift() !== "srgb") return undefined;

  const tokens = words.map(parseToken);

  if (!tokens.every(isToken) || tokens.length < 3 || tokens.length > 4) return undefined;

  const [first, second, third] = tokens;
  let rgb: Triplet;

  if (name === "rgb") rgb = [channel(first, 255), channel(second, 255), channel(third, 255)];
  else if (isSrgb) rgb = [channel(first, 1) * 255, channel(second, 1) * 255, channel(third, 1) * 255];
  else if (name === "hsl") rgb = hslToRgb(first.value, second.value / 100, third.value / 100);
  else rgb = oklchToRgb(channel(first, 1), channel(second, 0.4), third.value);

  const [r, g, b] = rgb.map((value) => clamp(Math.round(value), 0, 255));

  return { r, g, b };
}

export function toHex({ r, g, b }: Rgb) {
  return `#${hex2(r)}${hex2(g)}${hex2(b)}`;
}

export function formatColor(color: Rgb, format: InputColorFormat) {
  if (format === "rgb") return `rgb(${color.r} ${color.g} ${color.b})`;

  if (format === "hsl") {
    const [h, s, l] = rgbToHsl(color);

    return `hsl(${round(h)} ${round(s * 100)}% ${round(l * 100)}%)`;
  }

  if (format === "oklch") {
    const [l, c, h] = rgbToOklch(color);

    return `oklch(${round(l, 3)} ${round(c, 3)} ${round(h)})`;
  }

  return toHex(color);
}
