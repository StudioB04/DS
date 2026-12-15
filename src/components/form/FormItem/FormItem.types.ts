import type { Size } from "$/types";
import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
import type { IconProps } from "$uikit";

export interface FormItemFieldProps {
  size?: Size;
  label: string;
  invisibleLabel?: boolean;
  helpMessage?: string;
  error?: boolean;
  errorMessage?: string;
  success?: boolean;
  successMessage?: string;
  disabled?: boolean;
  iconStart?: IconProps["src"];
  iconEnd?: IconProps["src"];
}

export interface FormItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "children">, FormItemFieldProps {
  id: string;
  children: ReactNode;
}

export type CustomInputType = Omit<InputHTMLAttributes<HTMLInputElement>, "children" | "type" | "size" | "disabled"> &
  FormItemFieldProps;
