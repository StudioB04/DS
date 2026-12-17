"use client";

import clsx from "clsx";
import { useId, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent, PointerEvent } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import Tooltip from "$uikit/Tooltip/Tooltip";
import type { InputRangeProps, RangeBoxProps } from "./InputRange.types";
import {
  constrainValues,
  formatValue,
  getDecimals,
  getDigits,
  getNearestThumb,
  getPercent,
  getPointerRatio,
  normalizeValues,
  parseNumber,
} from "./InputRange.utils";

import "./InputRange.css";

const THUMB_KEYS = ["min", "max"];

function RangeBox({ value, step, decimals, label, disabled, invalid, describedBy, onCommit }: RangeBoxProps) {
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (text: string) => {
    const parsed = parseNumber(text);

    if (parsed !== undefined) onCommit(parsed);
    setDraft(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit(event.currentTarget.value);
    } else if (event.key === "Escape") {
      setDraft(null);
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      onCommit((parseNumber(event.currentTarget.value) ?? value) + (event.key === "ArrowUp" ? step : -step));
      setDraft(null);
    }
  };

  return (
    <input
      className="ds-input-range__box"
      type="text"
      inputMode={decimals > 0 ? "decimal" : "numeric"}
      autoComplete="off"
      value={draft ?? formatValue(value, decimals)}
      disabled={disabled}
      aria-label={label}
      aria-invalid={invalid ? true : undefined}
      aria-describedby={describedBy}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={() => draft !== null && commit(draft)}
      onKeyDown={handleKeyDown}
    />
  );
}

export default function InputRange({
  id,
  size = "md",
  min = 0,
  max = 100,
  step = 1,
  dual,
  value,
  defaultValue,
  onChange,
  minGap = 0,
  minLabel = "Minimum",
  maxLabel = "Maximum",
  showInput = true,
  showBounds,
  ...restProps
}: InputRangeProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const [innerValue, setInnerValue] = useState<number | number[] | undefined>(defaultValue);
  const [dragging, setDragging] = useState<number | null>(null);
  const [pointerFocus, setPointerFocus] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const grabOffset = useRef(0);
  const constraints = { min, max, step, minGap: dual ? minGap : 0 };
  const values = normalizeValues(value ?? innerValue, Boolean(dual), constraints);
  const decimals = getDecimals(constraints);
  const describedBy = `${inputId}-message`;
  const invalid = error && !disabled;
  const names = dual ? [`${label}, ${minLabel}`, `${label}, ${maxLabel}`] : [label];
  const percents = values.map((thumbValue) => getPercent(thumbValue, constraints));

  const commit = (index: number, raw: number) => {
    const next = constrainValues(values, index, raw, constraints);

    if (next[index] === values[index]) return;
    if (value === undefined) setInnerValue(next);
    (onChange as ((next: number | [number, number]) => void) | undefined)?.(dual ? [next[0], next[1]] : next[0]);
  };

  const getValueAt = (clientX: number) => {
    const track = trackRef.current as HTMLDivElement;
    const { left, width } = track.getBoundingClientRect();
    const thumbSize = (track.querySelector("[data-thumb]") as HTMLElement).getBoundingClientRect().width;
    const rtl = getComputedStyle(track).direction === "rtl";

    return min + getPointerRatio(clientX, left, width, thumbSize, rtl) * (max - min);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;

    const pressed = (event.target as HTMLElement).closest<HTMLElement>("[data-thumb]");
    const pointerValue = getValueAt(event.clientX);
    const index = pressed ? Number(pressed.dataset.thumb) : getNearestThumb(values, pointerValue);
    const thumb = event.currentTarget.querySelector<HTMLElement>(`[data-thumb="${index}"]`) as HTMLElement;

    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    (thumb.querySelector("input") as HTMLInputElement).focus();
    setDragging(index);
    setPointerFocus(true);

    if (pressed) {
      const { left, width } = pressed.getBoundingClientRect();

      grabOffset.current = event.clientX - (left + width / 2);
    } else {
      grabOffset.current = 0;
      commit(index, pointerValue);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragging !== null) commit(dragging, getValueAt(event.clientX - grabOffset.current));
  };

  const thumbs = values.map((thumbValue, index) => {
    const thumbProps = {
      className: clsx(
        "ds-input-range__thumb",
        dragging === index && "ds-input-range__thumb--dragging",
        dual && index === 0 && thumbValue === max && "ds-input-range__thumb--raised",
      ),
      style: { "--ds-input-range-percent": percents[index] } as CSSProperties,
      "data-thumb": index,
    };

    const content = (
      <>
        <input
          className="ds-input-range__input"
          id={index === 0 ? inputId : `${inputId}-max`}
          type="range"
          min={min}
          max={max}
          step={step}
          value={thumbValue}
          disabled={disabled}
          aria-label={dual || invisibleLabel ? names[index] : undefined}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => commit(index, Number(event.target.value))}
          {...inputProps}
        />
        <span className="ds-input-range__knob" />
      </>
    );

    return showInput ? (
      <span key={THUMB_KEYS[index]} {...thumbProps}>
        {content}
      </span>
    ) : (
      <Tooltip key={THUMB_KEYS[index]} {...thumbProps} title={formatValue(thumbValue, decimals)} position="top">
        {content}
      </Tooltip>
    );
  });

  const boxes = values.map((boxValue, index) => (
    <RangeBox
      key={THUMB_KEYS[index]}
      value={boxValue}
      step={step}
      decimals={decimals}
      label={names[index]}
      disabled={disabled}
      invalid={invalid}
      describedBy={describedBy}
      onCommit={(next) => commit(index, next)}
    />
  ));

  return (
    <FormItem id={inputId} {...formItemProps} size={size}>
      <div
        className={clsx(
          "ds-input-range",
          `ds-input-range--size-${size}`,
          dual ? "ds-input-range--dual" : "ds-input-range--single",
          showInput && "ds-input-range--input",
          dragging !== null && "ds-input-range--dragging",
          pointerFocus && "ds-input-range--pointer",
        )}
        style={{ "--ds-input-range-digits": getDigits(constraints) } as CSSProperties}
        onKeyDown={() => setPointerFocus(false)}
        onBlur={() => setPointerFocus(false)}
      >
        {showInput && dual && boxes[0]}

        <div className="ds-input-range__body">
          <div
            ref={trackRef}
            className="ds-input-range__track"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onLostPointerCapture={() => setDragging(null)}
          >
            <span className="ds-input-range__rail" />
            <span
              className="ds-input-range__fill"
              style={
                {
                  "--ds-input-range-from": dual ? percents[0] : 0,
                  "--ds-input-range-to": percents[dual ? 1 : 0],
                } as CSSProperties
              }
            />
            {thumbs}
          </div>

          {showBounds && (
            <div className="ds-input-range__bounds" aria-hidden="true">
              <span>{formatValue(min, decimals)}</span>
              <span>{formatValue(max, decimals)}</span>
            </div>
          )}
        </div>

        {showInput && boxes[dual ? 1 : 0]}
      </div>
    </FormItem>
  );
}
