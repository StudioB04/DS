import type { HTMLAttributes, ReactNode } from "react";

type TooltipPosition = "top" | "bottom" | "start" | "end" | "top-start" | "top-end" | "bottom-start" | "bottom-end";

export interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "content"> {
  title: string;
  content?: ReactNode;
  position?: TooltipPosition;
  clickToOpen?: boolean;
  children?: ReactNode;
}
