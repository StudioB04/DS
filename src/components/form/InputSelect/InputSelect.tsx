"use client";

import { useId } from "react";
import type { CSSProperties } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import { IconDataUri } from "$uikit/Icon/Icon.utils";
import type { InputSelectProps } from "./InputSelect.types";

import "./InputSelect.css";

export default function InputSelect({
  id,
  placeholder,
  iconStart,
  value,
  defaultValue,
  children,
  ...restProps
}: InputSelectProps) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const [formItemProps, selectProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const initialValue = defaultValue ?? (placeholder ? "" : undefined);

  return (
    <FormItem id={selectId} iconStart={iconStart} {...formItemProps}>
      <select
        className="ds-input-select"
        style={
          {
            "--ds-input-select-chevron": IconDataUri("chevron-down"),
            "--ds-input-select-check": IconDataUri("check"),
          } as CSSProperties
        }
        id={selectId}
        value={value}
        defaultValue={value === undefined ? initialValue : undefined}
        disabled={disabled}
        aria-label={invisibleLabel ? label : undefined}
        aria-invalid={error && !disabled ? true : undefined}
        aria-describedby={`${selectId}-message`}
        {...selectProps}
      >
        {placeholder && (
          <option value="" disabled hidden className="ds-input-select__placeholder">
            {placeholder}
          </option>
        )}

        {children}
      </select>
    </FormItem>
  );
}
