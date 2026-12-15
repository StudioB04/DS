import type { StoryObj } from "@storybook/react-vite";
import type { InputTextareaProps } from "./InputTextarea.types";
import InputTextarea from "./InputTextarea";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const { iconStart: _iconStart, ...textareaDefaultArgs } = formItemDefaultArgs;

const defaultArgs: InputTextareaProps = { ...textareaDefaultArgs, rows: 4, maxLength: undefined, blockOverMax: false };

export default {
  title: "Components/form/InputTextarea",
  component: InputTextarea,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A multi-line text field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nThe field is resizable vertically and shows `rows` lines (4 by default; with `rows={1}` it is as tall as an `InputText`). There is no icon: the field is meant for free text.\n\nSet `maxLength` to display a character counter next to the message; it turns red when the text is longer than the limit. With `blockOverMax`, the edition is blocked at `maxLength` (native `maxlength` attribute) instead of letting the counter exceed it.\n\nThe `id` is generated when omitted, and links the label and the message to the field. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the field is flagged `aria-invalid` and the error message is announced.\n\n`className` and `style` apply to the form item (the container); all other attributes go to the `<textarea>`.",
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    rows: { control: "number", description: "The number of visible lines of text." },
    maxLength: { control: "number", description: "The maximum number of characters. Displays a character counter." },
    blockOverMax: {
      control: "boolean",
      description: "Blocks the edition above `maxLength` instead of only flagging it.",
    },
  },
};

const stories = formItemStories(defaultArgs, "InputTextarea");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const InvisibleLabel = stories.InvisibleLabel;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const SingleRow: StoryObj<InputTextareaProps> = {
  args: { ...defaultArgs, rows: 1 },
};

export const WithMaxLength: StoryObj<InputTextareaProps> = {
  args: { ...defaultArgs, maxLength: 120 },
};

export const OverMaxLength: StoryObj<InputTextareaProps> = {
  args: { ...defaultArgs, maxLength: 20, defaultValue: "This text is longer than the limit" },
};

export const BlockOverMax: StoryObj<InputTextareaProps> = {
  args: { ...defaultArgs, maxLength: 20, blockOverMax: true },
};
