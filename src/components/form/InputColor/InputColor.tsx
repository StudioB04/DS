"use client";

import { useId, useState } from "react";
import type { ChangeEvent, CSSProperties, KeyboardEvent } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import type { InputColorProps } from "./InputColor.types";
import { BLACK, formatColor, parseColor, toHex } from "./InputColor.utils";
import type { Rgb } from "./InputColor.utils";

import "./InputColor.css";

interface KnownColor {
  text: string;
  color: Rgb;
}

export default function InputColor({
  id,
  size = "md",
  format = "hex",
  value,
  defaultValue,
  onChange,
  iconEnd,
  pickerLabel = "Choose a color",
  ...restProps
}: InputColorProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const [innerText, setInnerText] = useState(defaultValue);
  const [known, setKnown] = useState<KnownColor | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const text = value ?? innerText ?? "";
  const color = known?.text === text ? known.color : (parseColor(text) ?? BLACK);
  const displayed = formatColor(color, format);
  const describedBy = `${inputId}-message`;
  const invalid = error && !disabled;

  const commit = (next: Rgb) => {
    const nextText = formatColor(next, format);

    if (nextText === displayed) return;

    setKnown({ text: nextText, color: next });
    if (value === undefined) setInnerText(nextText);
    onChange?.(nextText);
  };

  const commitText = (typed: string) => {
    const typedColor = parseColor(typed);

    if (typedColor) commit(typedColor);
    setDraft(null);
  };

  const handlePickerChange = (event: ChangeEvent<HTMLInputElement>) => {
    commit(parseColor(event.target.value) as Rgb);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitText(event.currentTarget.value);
    } else if (event.key === "Escape") {
      setDraft(null);
    }
  };

  return (
    <FormItem id={inputId} iconEnd={iconEnd} {...formItemProps} size={size}>
      <div className="ds-input-color" style={{ "--ds-input-color-value": formatColor(color, "rgb") } as CSSProperties}>
        <span className="ds-input-color__swatch">
          <input
            className="ds-input-color__picker"
            type="color"
            value={toHex(color)}
            disabled={disabled}
            aria-label={`${label}, ${pickerLabel}`}
            aria-invalid={invalid ? true : undefined}
            aria-describedby={describedBy}
            onChange={handlePickerChange}
          />
        </span>

        <input
          className="ds-input-color__text"
          id={inputId}
          type="text"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          value={draft ?? displayed}
          disabled={disabled}
          aria-label={invisibleLabel ? label : undefined}
          aria-invalid={invalid ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={() => draft !== null && commitText(draft)}
          onKeyDown={handleKeyDown}
          {...inputProps}
        />
      </div>
    </FormItem>
  );
}
