import type { HTMLAttributes, JSX, ReactNode } from "react";
import type { Variant } from "$/types";

export interface PriceCardProps extends Omit<HTMLAttributes<HTMLElement>, "content"> {
  as?: keyof JSX.IntrinsicElements;
  title: string;
  titleTag?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  subtitle?: string;
  description?: string;
  price: number;
  currency?: string;
  priceDetails?: string;
  children?: ReactNode;
  headerSlot?: ReactNode;
  footer?: ReactNode;
  variant?: Variant;
  featured?: boolean;
}
