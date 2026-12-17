export interface RangeBounds {
  min: number;
  max: number;
  step: number;
}

export interface RangeConstraints extends RangeBounds {
  minGap: number;
}

type SnapMode = "round" | "ceil" | "floor";

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const countDecimals = (value: number) => (String(value).split(".")[1] ?? "").length;

export const getDecimals = ({ min, step }: RangeBounds) => Math.max(countDecimals(step), countDecimals(min));

export const formatValue = (value: number, decimals: number) => value.toFixed(decimals);

export const parseNumber = (text: string) => {
  const trimmed = text.trim();
  const parsed = trimmed === "" ? Number.NaN : Number(trimmed.replace(",", "."));

  return Number.isFinite(parsed) ? parsed : undefined;
};

const toSteps = (distance: number, step: number) => Number((distance / step).toPrecision(12));

export function snapToStep(value: number, bounds: RangeBounds, mode: SnapMode = "round") {
  const { min, max, step } = bounds;
  const steps = clamp(Math[mode](toSteps(value - min, step)), 0, Math.floor(toSteps(max - min, step)));

  return Number((min + steps * step).toFixed(getDecimals(bounds)));
}

export const getPercent = (value: number, { min, max }: RangeBounds) =>
  ((value - min) / Math.max(max - min, Number.EPSILON)) * 100;

export function constrainValues(values: number[], index: number, raw: number, constraints: RangeConstraints) {
  const { min, max, minGap } = constraints;
  const lower = index === 1 ? snapToStep(values[0] + minGap, constraints, "ceil") : min;
  const upper = index === 0 && values.length === 2 ? snapToStep(values[1] - minGap, constraints, "floor") : max;
  const next = clamp(snapToStep(raw, constraints), lower, upper);

  return values.map((value, valueIndex) => (valueIndex === index ? next : value));
}

export function normalizeValues(input: number | number[] | undefined, dual: boolean, constraints: RangeConstraints) {
  const { min, max } = constraints;
  const span = max - min;
  let raw: number[];

  if (input === undefined) raw = dual ? [min + span / 4, min + (span * 3) / 4] : [min + span / 2];
  else raw = Array.isArray(input) ? input : [input];

  const snapped = raw.map((value) => snapToStep(value, constraints));

  return snapped.reduce((values, value, index) => constrainValues(values, index, value, constraints), snapped);
}

export function getDigits(bounds: RangeBounds) {
  const decimals = getDecimals(bounds);

  return Math.max(3, formatValue(bounds.min, decimals).length, formatValue(bounds.max, decimals).length);
}

export function getPointerRatio(clientX: number, left: number, width: number, thumbSize: number, rtl: boolean) {
  const ratio = clamp((clientX - left - thumbSize / 2) / Math.max(width - thumbSize, 1), 0, 1);

  return rtl ? 1 - ratio : ratio;
}

export function getNearestThumb(values: number[], value: number) {
  if (values.length === 1) return 0;

  const lowDistance = Math.abs(value - values[0]);
  const highDistance = Math.abs(value - values[1]);

  return lowDistance < highDistance || (lowDistance === highDistance && value < values[0]) ? 0 : 1;
}
