import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { CounterProps } from "./Counter.types";

import "./Counter.css";

export default function Counter({ value, prefix, suffix, decimals, locale, className, ...restProps }: CounterProps) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(valueRef.current as HTMLSpanElement);

    return () => observer.disconnect();
  }, []);

  const options = { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
  const numberLocale = locale ?? (globalThis.document?.documentElement.lang || undefined);

  const parts = new Intl.NumberFormat(numberLocale, options).formatToParts(value);
  const text = parts.map((part) => part.value).join("");
  const digits = new Intl.NumberFormat("en-US", { ...options, useGrouping: false }).format(value).replace(/\D/g, "");

  let digitIndex = 0;
  const cells = parts
    .flatMap(({ type, value: chunk }) =>
      Array.from(chunk, (char) => {
        if (type !== "integer" && type !== "fraction") return { char };

        const digit = Number(digits[digitIndex]);
        const rank = digits.length - 1 - digitIndex;
        digitIndex += 1;

        return { char, digit: digit < 5 ? digit + 10 : digit, rank };
      }),
    )
    .map((cell, index, all) => ({ ...cell, key: all.length - index }));

  return (
    <span className={clsx("ds-counter", visible && "ds-counter--visible", className)} {...restProps}>
      {prefix && <span className="ds-counter__prefix">{prefix}</span>}
      <span ref={valueRef} className="ds-counter__value">
        <span className="ds-counter__text">{text}</span>
        <span className="ds-counter__cells" aria-hidden="true">
          {cells.map(({ char, digit, rank, key }) =>
            digit === undefined ? (
              <span key={key} className="ds-counter__char" data-char={char} />
            ) : (
              <span
                key={key}
                className="ds-counter__digit"
                style={{ "--ds-counter-digit": digit, "--ds-counter-rank": rank } as CSSProperties}
              />
            ),
          )}
        </span>
      </span>
      {suffix && <span className="ds-counter__suffix">{suffix}</span>}
    </span>
  );
}
