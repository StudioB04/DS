"use client";

import { useId } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import Markdown from "$uikit/Markdown/Markdown";
import type { InputRadioProps, InputRadioOption } from "./InputRadio.types";
import { Tooltip, Icon } from "$uikit";

import "./InputRadio.css";

export default function InputRadio({
  id,
  name,
  value: groupValue,
  defaultValue,
  radios,
  ...restProps
}: InputRadioProps) {
  const generatedId = useId();
  const radioId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;

  return (
    <FormItem
      id={radioId}
      group
      role="radiogroup"
      aria-labelledby={invisibleLabel ? undefined : `${radioId}-label`}
      aria-label={invisibleLabel ? label : undefined}
      aria-invalid={error && !disabled ? true : undefined}
      aria-describedby={`${radioId}-message`}
      {...formItemProps}
    >
      {radios.map(({ id, value, label, tooltip }: InputRadioOption) => (
        <label key={value} className="ds-input-radio">
          <input
            id={id ?? `${radioId}-${value}`}
            className="ds-input-radio__input"
            type="radio"
            name={name ?? radioId}
            value={value}
            checked={groupValue === undefined ? undefined : groupValue === value}
            defaultChecked={groupValue === undefined ? defaultValue === value : undefined}
            disabled={disabled}
            {...inputProps}
          />

          <Markdown inline className="ds-input-radio__label">
            {label}
          </Markdown>

          {tooltip && (
            <Tooltip
              className="ds-input-radio__tooltip"
              id={`${radioId}-${value}-tooltip`}
              title={tooltip}
              position="end"
            >
              <Icon src="info" className="ds-input-radio__tooltip__icon" />
            </Tooltip>
          )}
        </label>
      ))}
    </FormItem>
  );
}
