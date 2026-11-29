import type { HTMLAttributes, JSX } from "react";
import type { Size } from "$/types";

export interface MasonryProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  columnWidth?: string;
  gap?: Size | "none";
}
