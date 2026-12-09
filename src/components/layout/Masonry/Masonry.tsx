"use client";

import clsx from "clsx";
import type { CSSProperties, ElementType } from "react";
import type { MasonryProps } from "./Masonry.types";
import { masonryPolyfill } from "./polyfill";

import "./Masonry.css";

export default function Masonry({
  as = "section",
  columnWidth = "12rem",
  gap = "md",
  className,
  style,
  children,
  ...restProps
}: MasonryProps) {
  const Element = as as ElementType;

  return (
    <Element
      ref={masonryPolyfill}
      className={clsx("ds-masonry", `ds-masonry--gap-${gap}`, className)}
      style={{ "--ds-masonry-column-width": columnWidth, ...style } as CSSProperties}
      {...restProps}
    >
      {children}
    </Element>
  );
}
