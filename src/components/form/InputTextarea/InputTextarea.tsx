"use client";

import { useId } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps, useCharacterCounter } from "$form/FormItem/FormItem.utils";
import type { InputTextareaProps } from "./InputTextarea.types";

import "./InputTextarea.css";

export default function InputTextarea({
  id,
  rows = 4,
  maxLength,
  blockOverMax,
  value,
  defaultValue,
  onChange,
  ...restProps
}: InputTextareaProps) {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  const [formItemProps, textareaProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const { counter, describedBy, fieldProps } = useCharacterCounter({
    id: textareaId,
    value,
    defaultValue,
    maxLength,
    blockOverMax,
    onChange,
  });

  return (
    <FormItem id={textareaId} counter={counter} {...formItemProps}>
      <textarea
        className="ds-input-textarea"
        id={textareaId}
        rows={Math.max(rows, 1)}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        aria-label={invisibleLabel ? label : undefined}
        aria-invalid={error && !disabled ? true : undefined}
        aria-describedby={describedBy}
        {...fieldProps}
        {...textareaProps}
      />
    </FormItem>
  );
}
