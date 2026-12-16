import type { HTMLInputTypeAttribute } from "react";
import type { CustomInputType } from "$form/FormItem/FormItem.types";
import type { IconProps } from "$uikit";

export interface InputTextProps extends CustomInputType {
  type?: Extract<
    HTMLInputTypeAttribute,
    "date" | "datetime-local" | "email" | "month" | "number" | "search" | "text" | "time" | "week" | "url"
  >;
  iconStart?: IconProps["src"];
  iconEnd?: IconProps["src"];
  blockOverMax?: boolean;
}
