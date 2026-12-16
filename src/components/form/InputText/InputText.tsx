"use client";

import { useId } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps, useCharacterCounter } from "$form/FormItem/FormItem.utils";
import type { InputTextProps } from "./InputText.types";

export default function InputText({
  id,
  type = "text",
  iconStart,
  iconEnd,
  maxLength,
  blockOverMax,
  value,
  defaultValue,
  onChange,
  ...props
}: InputTextProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(props);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const { counter, describedBy, fieldProps } = useCharacterCounter({
    id: inputId,
    value,
    defaultValue,
    maxLength,
    blockOverMax,
    onChange,
  });

  return (
    <FormItem id={inputId} iconStart={iconStart} iconEnd={iconEnd} counter={counter} {...formItemProps}>
      <input
        className="ds-input-text"
        id={inputId}
        type={type}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-label={invisibleLabel ? label : undefined}
        aria-invalid={error && !disabled ? true : undefined}
        aria-describedby={describedBy}
        {...fieldProps}
        {...inputProps}
      />
    </FormItem>
  );
}
