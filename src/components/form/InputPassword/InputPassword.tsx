"use client";

import { useId, useState } from "react";
import FormItem from "$form/FormItem/FormItem";
import { splitFormItemProps } from "$form/FormItem/FormItem.utils";
import type { InputPasswordProps } from "./InputPassword.types";
import Icon from "$uikit/Icon/Icon";

import "./InputPassword.css";

export default function InputPassword({
  id,
  iconStart,
  showPasswordAriaLabel = "Show password",
  hidePasswordAriaLabel = "Hide password",
  ...props
}: InputPasswordProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [formItemProps, inputProps] = splitFormItemProps(props);
  const { label, invisibleLabel, error, disabled } = formItemProps;
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <FormItem id={inputId} iconStart={iconStart} {...formItemProps}>
      <input
        className="ds-input-password"
        id={inputId}
        type={passwordVisible ? "text" : "password"}
        disabled={disabled}
        aria-label={invisibleLabel ? label : undefined}
        aria-invalid={error && !disabled ? true : undefined}
        aria-describedby={`${inputId}-message`}
        {...inputProps}
      />

      <button
        type="button"
        className="ds-input-password__button"
        onClick={() => setPasswordVisible(!passwordVisible)}
        disabled={disabled}
        title={passwordVisible ? hidePasswordAriaLabel : showPasswordAriaLabel}
        aria-label={passwordVisible ? hidePasswordAriaLabel : showPasswordAriaLabel}
      >
        <Icon className="ds-input-password__button__icon" src={passwordVisible ? "eye-off" : "eye"} />
      </button>
    </FormItem>
  );
}
