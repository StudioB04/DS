import type { CustomInputType } from "$form/FormItem/FormItem.types";
import type { IconProps } from "$uikit";

export interface InputPasswordProps extends CustomInputType {
  iconStart?: IconProps["src"];
  showPasswordAriaLabel?: string;
  hidePasswordAriaLabel?: string;
}
