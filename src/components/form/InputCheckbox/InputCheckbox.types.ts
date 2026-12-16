import type { CustomCheckboxType } from "$form/FormItem/FormItem.types";

export interface InputCheckboxOption {
  id?: string;
  label: string;
  value: string;
  tooltip?: string;
  disabled?: boolean;
  indeterminate?: boolean;
}

export interface InputCheckboxProps extends CustomCheckboxType {
  checkboxes: InputCheckboxOption[];
}
