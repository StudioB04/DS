import type { CustomRadioType } from "$form/FormItem/FormItem.types";

export interface InputRadioOption {
  id?: string;
  label: string;
  value: string;
  tooltip?: string;
}

export interface InputRadioProps extends CustomRadioType {
  radios: InputRadioOption[];
}
