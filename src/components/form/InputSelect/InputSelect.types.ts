import type { ReactNode } from "react";
import type { CustomSelectType } from "$form/FormItem/FormItem.types";
import type { IconProps } from "$uikit";

export interface InputSelectProps extends CustomSelectType {
  children: ReactNode;
  placeholder?: string;
  iconStart?: IconProps["src"];
}
