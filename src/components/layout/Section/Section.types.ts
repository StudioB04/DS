import type { HTMLAttributes, JSX, ReactNode } from "react";
import type { Variant } from "$/types";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  as?: keyof JSX.IntrinsicElements;
  title: string;
  titleTag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  subtitle?: string;
  description?: string;
  variant?: Variant;
  headerSlot?: ReactNode;
  layout?: "simple" | "columns";
  children: ReactNode;
}
