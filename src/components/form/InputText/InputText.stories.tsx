import type { StoryObj } from "@storybook/react-vite";
import type { InputTextProps } from "./InputText.types";
import InputText from "./InputText";
import { LucideIconMap } from "$uikit";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const defaultArgs: InputTextProps = {
  ...formItemDefaultArgs,
  type: "text",
  iconEnd: undefined,
  maxLength: undefined,
  blockOverMax: false,
};

export default {
  title: "Components/form/InputText",
  component: InputText,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A single-line text field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nThe `id` is generated when omitted, and links the label and the message to the field. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the field is flagged `aria-invalid` and the error message is announced.\n\nAdd an icon at the start or at the end of the field with `iconStart` / `iconEnd`.\n\nSet `maxLength` to display a character counter on the right of the message line; it turns red when the text is longer than the limit. With `blockOverMax`, the edition is blocked at `maxLength` (native `maxlength` attribute) instead of letting the counter exceed it.\n\n`className` and `style` apply to the form item (the container); all other attributes go to the `<input>`.",
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    type: {
      control: "select",
      options: ["text", "email", "number", "search", "date", "datetime-local", "month", "time", "week", "url"],
      description: "The type of the input.",
    },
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
    maxLength: { control: "number", description: "The maximum number of characters. Displays a character counter." },
    blockOverMax: {
      control: "boolean",
      description: "Blocks the edition above `maxLength` instead of only flagging it.",
    },
  },
};

const stories = formItemStories(defaultArgs, "InputText");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithIconStart: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, iconStart: "mail" },
};

export const WithIconEnd: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, iconEnd: "search" },
};

export const WithMaxLength: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, maxLength: 40 },
};

export const BlockOverMax: StoryObj<InputTextProps> = {
  args: { ...defaultArgs, maxLength: 20, blockOverMax: true },
};
