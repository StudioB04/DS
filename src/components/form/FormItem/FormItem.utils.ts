import type { FormItemFieldProps, FormItemProps } from "./FormItem.types";

const formItemKeys = [
  "size",
  "label",
  "labelHelper",
  "tooltip",
  "invisibleLabel",
  "helpMessage",
  "error",
  "errorMessage",
  "success",
  "successMessage",
  "disabled",
  "className",
  "style",
] as const satisfies readonly (keyof FormItemFieldProps | "className" | "style")[];

type FormItemKey = (typeof formItemKeys)[number];

const formItemKeySet = new Set<PropertyKey>(formItemKeys);

export function splitFormItemProps<T extends FormItemFieldProps & Pick<FormItemProps, "className" | "style">>(
  props: T,
) {
  const formItemProps: Partial<T> = {};
  const fieldProps: Partial<T> = {};

  for (const key of Object.keys(props) as (keyof T)[]) {
    (formItemKeySet.has(key) ? formItemProps : fieldProps)[key] = props[key];
  }

  return [formItemProps as Pick<T, FormItemKey>, fieldProps as Omit<T, FormItemKey>] as const;
}
