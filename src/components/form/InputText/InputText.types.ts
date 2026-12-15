import type { HTMLInputTypeAttribute } from "react";
import type { CustomInputType } from "$form/FormItem/FormItem.types";

export interface InputTextProps extends CustomInputType {
  type?: Extract<
    HTMLInputTypeAttribute,
    "date" | "datetime-local" | "email" | "month" | "number" | "search" | "text" | "time" | "week"
  >;
}
