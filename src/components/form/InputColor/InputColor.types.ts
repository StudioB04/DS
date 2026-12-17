import type { CustomColorType } from "$form/FormItem/FormItem.types";
import type { IconProps } from "$uikit";

export type InputColorFormat = "hex" | "rgb" | "hsl" | "oklch";

export interface InputColorProps extends CustomColorType {
  format?: InputColorFormat;
  iconEnd?: IconProps["src"];
  pickerLabel?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
}
