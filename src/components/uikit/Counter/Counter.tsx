import clsx from "clsx";
import type { CounterProps } from "./Counter.types";

import "./Counter.css";

export default function Counter({ value, prefix, suffix, variant = "neutral", className, ...restProps }: CounterProps) {
  return (
    <span className={clsx("ds-counter", `ds-counter--variant-${variant}`, className)} {...restProps}>
      {prefix && <span className="ds-counter__prefix">{prefix}</span>}
      <span className="ds-counter__value">{new Intl.NumberFormat().format(value)}</span>
      {suffix && <span className="ds-counter__suffix">{suffix}</span>}
    </span>
  );
}
