"use client";

import clsx from "clsx";
import Icon from "$uikit/Icon/Icon";
import Markdown from "$uikit/Markdown/Markdown";
import Tooltip from "$uikit/Tooltip/Tooltip";
import type { FormItemProps } from "./FormItem.types";

import "./FormItem.css";

export default function FormItem({
  id,
  size = "md",
  label,
  labelHelper,
  tooltip,
  invisibleLabel,
  helpMessage,
  error,
  errorMessage,
  success,
  successMessage,
  disabled,
  className,
  iconStart,
  iconEnd,
  counter,
  children,
  ...restProps
}: FormItemProps) {
  let status: "default" | "error" | "success" = "default";

  if (!disabled) {
    if (error) status = "error";
    else if (success) status = "success";
  }

  return (
    <div
      className={clsx(
        "ds-form-item",
        `ds-form-item--size-${size}`,
        disabled && "ds-form-item--disabled",
        status === "error" && "ds-form-item--error",
        status === "success" && "ds-form-item--success",
        className,
      )}
      {...restProps}
    >
      {!invisibleLabel && (
        <label htmlFor={id} className="ds-form-item__label">
          <Markdown inline>{label}</Markdown>

          {labelHelper && (
            <Markdown inline className="ds-form-item__label__helper">
              {labelHelper}
            </Markdown>
          )}

          {tooltip && (
            <Tooltip className="ds-form-item__label__tooltip" title={tooltip} position="top">
              <Icon src="info" className="ds-form-item__label__tooltip__icon" />
            </Tooltip>
          )}
        </label>
      )}

      <div className="ds-form-item__inner">
        {iconStart && <Icon src={iconStart} className="ds-form-item__inner__icon ds-form-item__inner__icon--start" />}
        <div className="ds-form-item__inner__field">{children}</div>
        {iconEnd && <Icon src={iconEnd} className="ds-form-item__inner__icon ds-form-item__inner__icon--end" />}
      </div>

      <div className="ds-form-item__footer">
        {helpMessage && status === "default" && (
          <div id={`${id}-message`} className="ds-form-item__message ds-form-item__message--help">
            <Markdown inline>{helpMessage}</Markdown>
          </div>
        )}

        {errorMessage && status === "error" && (
          <div id={`${id}-message`} role="alert" className="ds-form-item__message ds-form-item__message--error">
            <Icon src="circle-exclamation-point" className="ds-form-item__message__icon" />
            <Markdown inline>{errorMessage}</Markdown>
          </div>
        )}

        {successMessage && status === "success" && (
          <div id={`${id}-message`} className="ds-form-item__message ds-form-item__message--success">
            <Icon src="circle-check" className="ds-form-item__message__icon" />
            <Markdown inline>{successMessage}</Markdown>
          </div>
        )}

        {counter && (
          <span
            id={`${id}-counter`}
            className={clsx("ds-form-item__counter", counter.length > counter.max && "ds-form-item__counter--exceeded")}
          >
            {`${counter.length}/${counter.max}`}
          </span>
        )}
      </div>
    </div>
  );
}
