import type { HTMLAttributes } from "react";
import type { Variant } from "$/types";

export interface CounterProps extends HTMLAttributes<HTMLSpanElement> {
  value: number;
  prefix?: string;
  suffix?: string;
  variant?: Variant;
}
