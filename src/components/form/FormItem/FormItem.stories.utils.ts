import { createElement } from "react";
import type { FC } from "react";
import type { ArgTypes } from "@storybook/react-vite";
import type { IconProps } from "$uikit";
import type { FormItemFieldProps } from "./FormItem.types";

export const formItemDefaultArgs = {
  label: "Lorem Ipsum",
  labelHelper: "",
  tooltip: "",
  size: "md",
  iconStart: undefined,
  placeholder: "Lorem Ipsum dolor sit amet",
  invisibleLabel: false,
  helpMessage: "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
  error: false,
  errorMessage: "Magnam ipsam reprehenderit, in deleniti asperiores officia.",
  success: false,
  successMessage: "Laboriosam adipisci porro, doloribus quos itaque voluptatem.",
  disabled: false,
} satisfies FormItemFieldProps & { iconStart?: IconProps["src"]; placeholder: string };

export const formItemArgTypes = {
  label: { control: "text", description: "The text of the label." },
  labelHelper: { control: "text", description: "A secondary text displayed next to the label" },
  tooltip: { control: "text", description: "A tooltip help displayed next to the label" },
  size: { control: "inline-radio", options: ["sm", "md", "lg"], description: "The size of the input." },
  placeholder: { control: "text", description: "The placeholder of the input." },
  invisibleLabel: { control: "boolean", description: "Hides the label visually; it still names the field." },
  helpMessage: { control: "text", description: "The help message. Markdown is supported." },
  error: { control: "boolean", description: "Flags the field as invalid and shows `errorMessage`." },
  errorMessage: { control: "text", description: "The error message. Markdown is supported." },
  success: { control: "boolean", description: "Flags the field as valid and shows `successMessage`." },
  successMessage: { control: "text", description: "The success message. Markdown is supported." },
  disabled: { control: "boolean", description: "Disables the input." },
} satisfies ArgTypes;

export const formItemDecorators = [
  (Story: FC) =>
    createElement("div", { style: { inlineSize: "30rem", maxInlineSize: "100dvw" } }, createElement(Story)),
];

export function formItemStories<T extends FormItemFieldProps>(defaultArgs: T) {
  const story = (args: Partial<FormItemFieldProps> = {}) => ({ args: { ...defaultArgs, ...args } });

  return {
    Default: story(),
    Standalone: story({ invisibleLabel: true, helpMessage: undefined }),
    WithError: story({ error: true }),
    WithSuccess: story({ success: true }),
    Disabled: story({ disabled: true }),
    InvisibleLabel: story({ invisibleLabel: true }),
    WithLabelHelper: story({ labelHelper: "(optional)" }),
    WithTooltip: story({ tooltip: "Lorem ipsum **dolor** sit amet" }),
  };
}
