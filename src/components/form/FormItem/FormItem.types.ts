import type { Size } from "$/types";
import type {
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import type { IconProps } from "$uikit";

export interface FormItemFieldProps {
  size?: Size;
  label: string;
  labelHelper?: string;
  tooltip?: string;
  invisibleLabel?: boolean;
  helpMessage?: string;
  error?: boolean;
  errorMessage?: string;
  success?: boolean;
  successMessage?: string;
  disabled?: boolean;
}

export interface FormItemCounter {
  length: number;
  max: number;
}

export interface FormItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "children">, FormItemFieldProps {
  id: string;
  iconStart?: IconProps["src"];
  iconEnd?: IconProps["src"];
  counter?: FormItemCounter;
  group?: boolean;
  children: ReactNode;
}

export type CustomInputType = Omit<InputHTMLAttributes<HTMLInputElement>, "children" | "type" | "size" | "disabled"> &
  FormItemFieldProps;

export type CustomRadioType = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "size" | "disabled" | "checked" | "defaultChecked" | "value" | "defaultValue" | "placeholder"
> &
  FormItemFieldProps & { value?: string; defaultValue?: string };

export type CustomCheckboxType = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "children"
  | "type"
  | "size"
  | "disabled"
  | "checked"
  | "defaultChecked"
  | "value"
  | "defaultValue"
  | "placeholder"
  | "required"
> &
  FormItemFieldProps & { value?: string[]; defaultValue?: string[] };

export type CustomFileType = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "type" | "size" | "disabled" | "checked" | "defaultChecked" | "value" | "defaultValue" | "onChange"
> &
  Omit<FormItemFieldProps, "size">;

export type CustomColorType = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "children"
  | "type"
  | "size"
  | "disabled"
  | "checked"
  | "defaultChecked"
  | "value"
  | "defaultValue"
  | "onChange"
  | "min"
  | "max"
  | "step"
  | "placeholder"
> &
  FormItemFieldProps;

export type CustomRangeType = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "children"
  | "type"
  | "size"
  | "disabled"
  | "checked"
  | "defaultChecked"
  | "value"
  | "defaultValue"
  | "onChange"
  | "min"
  | "max"
  | "step"
  | "placeholder"
> &
  FormItemFieldProps;

export type CustomTextareaType = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "children" | "disabled"> &
  FormItemFieldProps;

export type CustomSelectType = Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  "children" | "disabled" | "multiple" | "size"
> &
  FormItemFieldProps;
