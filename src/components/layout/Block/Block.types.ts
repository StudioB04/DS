import type { HTMLAttributes, JSX, ReactNode } from "react";
import type { Size, Variant } from "$/types";
import type { IconProps } from "$uikit";

export interface BlockProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  variant?: Variant;
  size?: Size;
  title?: string;
  titleTag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  description?: string;
  icon?: IconProps["src"];
  headerSlot?: ReactNode;
  footer?: ReactNode;
}
