import type { FC } from "react";
import type { StoryObj } from "@storybook/react-vite";
import type { InputTextProps } from "./InputText.types";
import InputText from "./InputText";
import { LucideIconMap } from "$uikit/types";

const defaultArgs: InputTextProps = {
  label: "Lorem Ipsum",
  type: "text",
  size: "md",
  iconStart: undefined,
  iconEnd: undefined,
  placeholder: "Lorem Ipsum dolor sit amet",
  invisibleLabel: false,
  helpMessage: "Lorem ipsum dolor sit amet consectetur adipisicing elit.",
  error: false,
  errorMessage: "Magnam ipsam reprehenderit, in deleniti asperiores officia.",
  success: false,
  successMessage: "Laboriosam adipisci porro, doloribus quos itaque voluptatem.",
  disabled: false,
};

export default {
  title: "Components/form/InputText",
  component: InputText,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A single-line text field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nThe `id` is generated when omitted, and links the label and the message to the field. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the field is flagged `aria-invalid` and the error message is announced.\n\nAdd an icon at the start or at the end of the field with `iconStart` / `iconEnd`.\n\n`className` and `style` apply to the form item (the container); all other attributes go to the `<input>`.",
      },
    },
  },
  decorators: [
    (Story: FC) => (
      <div style={{ inlineSize: "30rem", maxInlineSize: "100dvw" }}>
        <Story />
      </div>
    ),
  ],
  argTypes: {
    label: { control: "text", description: "The text of the label." },
    type: {
      control: "select",
      options: ["text", "email", "number", "search", "date", "datetime-local", "month", "time", "week"],
      description: "The type of the input.",
    },
    size: { control: "inline-radio", options: ["sm", "md", "lg"], description: "The size of the input." },
    iconStart: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon to display at the start of the input.",
    },
    iconEnd: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon to display at the end of the input.",
    },
    placeholder: { control: "text", description: "The placeholder of the input." },
    invisibleLabel: { control: "boolean", description: "Hides the label visually; it still names the field." },
    helpMessage: { control: "text", description: "The help message. Markdown is supported." },
    error: { control: "boolean", description: "Flags the field as invalid and shows `errorMessage`." },
    errorMessage: { control: "text", description: "The error message. Markdown is supported." },
    success: { control: "boolean", description: "Flags the field as valid and shows `successMessage`." },
    successMessage: { control: "text", description: "The success message. Markdown is supported." },
    disabled: { control: "boolean", description: "Disables the input." },
  },
};

export const Default: StoryObj<InputTextProps> = {
  args: { ...defaultArgs },
};

export const WithError: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, defaultValue: "name@example", error: true },
};

export const WithSuccess: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, defaultValue: "name@example.com", success: true },
};

export const Disabled: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, disabled: true },
};

export const InvisibleLabel: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, invisibleLabel: true },
};

export const WithIconStart: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, iconStart: "mail" },
};

export const WithIconEnd: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, iconEnd: "search" },
};
