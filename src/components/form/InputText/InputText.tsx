"use client";

import { useId } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import type { InputTextProps } from "./InputText.types";

export default function InputText({ id, type = "text", iconStart, iconEnd, ...props }: InputTextProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(props);
  const { label, invisibleLabel, error, disabled } = formItemProps;

  return (
    <FormItem id={inputId} iconStart={iconStart} iconEnd={iconEnd} {...formItemProps}>
      <input
        className="ds-input-text"
        id={inputId}
        type={type}
        disabled={disabled}
        aria-label={invisibleLabel ? label : undefined}
        aria-invalid={error && !disabled ? true : undefined}
        aria-describedby={`${inputId}-message`}
        {...inputProps}
      />
    </FormItem>
  );
}
