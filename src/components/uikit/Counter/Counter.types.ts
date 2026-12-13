import type { HTMLAttributes } from "react";

export interface CounterProps extends HTMLAttributes<HTMLSpanElement> {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  locale?: string;
}
