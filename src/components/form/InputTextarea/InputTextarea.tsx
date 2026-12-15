"use client";

import { useId, useState } from "react";
import type { ChangeEvent } from "react";
import clsx from "clsx";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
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

  const [uncontrolledLength, setUncontrolledLength] = useState(String(defaultValue ?? "").length);
  const length = value === undefined ? uncontrolledLength : String(value).length;
  const limit = maxLength !== undefined && maxLength > 0 ? maxLength : undefined;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setUncontrolledLength(event.target.value.length);
    onChange?.(event);
  };

  return (
    <FormItem id={textareaId} {...formItemProps}>
      <textarea
        className="ds-input-textarea"
        id={textareaId}
        rows={Math.max(rows, 1)}
        maxLength={blockOverMax ? limit : undefined}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        disabled={disabled}
        aria-label={invisibleLabel ? label : undefined}
        aria-invalid={error && !disabled ? true : undefined}
        aria-describedby={limit ? `${textareaId}-message ${textareaId}-counter` : `${textareaId}-message`}
        {...textareaProps}
      />

      {limit && (
        <span
          id={`${textareaId}-counter`}
          className={clsx("ds-input-textarea__counter", length > limit && "ds-input-textarea__counter--exceeded")}
        >
          {`${length} / ${limit}`}
        </span>
      )}
    </FormItem>
  );
}
