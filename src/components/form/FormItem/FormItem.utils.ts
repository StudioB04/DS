import { useState } from "react";
import type { ChangeEvent, ChangeEventHandler } from "react";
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

interface CharacterCounterOptions<T extends HTMLInputElement | HTMLTextAreaElement> {
  id: string;
  value?: string | number | readonly string[];
  defaultValue?: string | number | readonly string[];
  maxLength?: number;
  blockOverMax?: boolean;
  onChange?: ChangeEventHandler<T>;
}

export function useCharacterCounter<T extends HTMLInputElement | HTMLTextAreaElement>({
  id,
  value,
  defaultValue,
  maxLength,
  blockOverMax,
  onChange,
}: CharacterCounterOptions<T>) {
  const [uncontrolledLength, setUncontrolledLength] = useState(String(defaultValue ?? "").length);
  const length = value === undefined ? uncontrolledLength : String(value).length;
  const max = maxLength !== undefined && maxLength > 0 ? maxLength : undefined;

  const handleChange = (event: ChangeEvent<T>) => {
    setUncontrolledLength(event.target.value.length);
    onChange?.(event);
  };

  return {
    counter: max === undefined ? undefined : { length, max },
    describedBy: max === undefined ? `${id}-message` : `${id}-message ${id}-counter`,
    fieldProps: { maxLength: blockOverMax ? max : undefined, onChange: handleChange },
  };
}
