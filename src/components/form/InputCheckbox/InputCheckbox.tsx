"use client";

import { useId } from "react";
import type { CSSProperties } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import Icon from "$uikit/Icon/Icon";
import { IconDataUri } from "$uikit/Icon/Icon.utils";
import Markdown from "$uikit/Markdown/Markdown";
import Tooltip from "$uikit/Tooltip/Tooltip";
import type { InputCheckboxProps, InputCheckboxOption } from "./InputCheckbox.types";

import "./InputCheckbox.css";

const iconStyle = {
  "--ds-input-checkbox-check": IconDataUri("check"),
  "--ds-input-checkbox-minus": IconDataUri("minus"),
} as CSSProperties;

export default function InputCheckbox({
  id,
  name,
  value: groupValue,
  defaultValue,
  checkboxes,
  ...restProps
}: InputCheckboxProps) {
  const generatedId = useId();
  const checkboxId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(restProps);
  const { label, invisibleLabel, error, disabled } = formItemProps;

  return (
    <FormItem
      id={checkboxId}
      group
      role="group"
      aria-labelledby={invisibleLabel ? undefined : `${checkboxId}-label`}
      aria-label={invisibleLabel ? label : undefined}
      aria-describedby={`${checkboxId}-message`}
      {...formItemProps}
    >
      {checkboxes.map(({ id, value, label, tooltip, disabled: optionDisabled, indeterminate }: InputCheckboxOption) => (
        <label key={value} className="ds-input-checkbox">
          <input
            ref={(element) => {
              if (element) element.indeterminate = Boolean(indeterminate);
            }}
            id={id ?? `${checkboxId}-${value}`}
            className="ds-input-checkbox__input"
            style={iconStyle}
            type="checkbox"
            name={name ?? checkboxId}
            value={value}
            checked={groupValue === undefined ? undefined : groupValue.includes(value)}
            defaultChecked={groupValue === undefined ? defaultValue?.includes(value) : undefined}
            disabled={Boolean(disabled) || optionDisabled}
            aria-invalid={error && !disabled ? true : undefined}
            {...inputProps}
          />

          <Markdown inline className="ds-input-checkbox__label">
            {label}
          </Markdown>

          {tooltip && (
            <Tooltip
              className="ds-input-checkbox__tooltip"
              id={`${checkboxId}-${value}-tooltip`}
              title={tooltip}
              position="end"
            >
              <Icon src="info" className="ds-input-checkbox__tooltip__icon" />
            </Tooltip>
          )}
        </label>
      ))}
    </FormItem>
  );
}
