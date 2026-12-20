import type { HTMLAttributes } from "react";
import type { Variant } from "$/types";
import type { IconProps } from "$uikit/Icon/Icon.types";

export interface TimelineStep {
  title: string;
  description?: string;
  icon?: IconProps["src"];
}

export interface TimelineProps extends HTMLAttributes<HTMLDivElement> {
  steps: TimelineStep[];
  variant?: Variant;
  orientation?: "auto" | "horizontal" | "vertical";
}
