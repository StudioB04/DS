import type { StoryObj } from "@storybook/react-vite";
import type { InputRangeProps } from "./InputRange.types";
import InputRange from "./InputRange";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const { iconStart: _iconStart, placeholder: _placeholder, ...formItemArgs } = formItemDefaultArgs;
const { placeholder: _placeholderType, ...formItemTypes } = formItemArgTypes;

const defaultArgs = {
  ...formItemArgs,
  label: "Volume",
  helpMessage: "Between 0 and 100.",
  dual: false as const,
  min: 0,
  max: 100,
  step: 1,
  defaultValue: 40,
  showInput: true,
  showBounds: false,
} satisfies InputRangeProps;

export default {
  title: "Components/form/InputRange",
  component: InputRange,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A range field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nIt is built on native `<input type="range">` elements, so the value can be set with the pointer (drag the thumb or click the track), with the keyboard (arrow keys, `PageUp`, `PageDown`, `Home` and `End`), or in a small text box next to the track. The text box validates on `Enter` or when it loses the focus, `Escape` cancels, and `ArrowUp` / `ArrowDown` change the value by one `step`. The typed value is rounded to the `step` and kept between `min` and `max`; an unreadable text restores the previous value. The box is as wide as three digits, and grows for longer values.\n\nWith `dual`, two thumbs on the same track pick a range: the value is a `[min, max]` pair, the two thumbs never cross, and `minGap` sets the smallest distance allowed between them. Each native input gets the `name`, so a form submits both values.\n\nThe text boxes are optional (`showInput`). Without them, the value of a thumb is shown in a tooltip when it is hovered, focused or dragged. `showBounds` displays `min` and `max` under the track.\n\nUse `defaultValue` for an uncontrolled field, or `value` and `onChange` to control it: a number, or a `[min, max]` pair with `dual`. The `id` is generated when omitted. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the thumbs are flagged `aria-invalid` and the error message is announced. `className` and `style` apply to the form item (the container); all other attributes go to the native inputs.',
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemTypes,
    dual: { control: "boolean", description: "Shows two thumbs to pick a `[min, max]` range." },
    min: { control: "number", description: "The lowest value allowed." },
    max: { control: "number", description: "The highest value allowed." },
    step: { control: "number", description: "The granularity of the values." },
    minGap: { control: "number", description: "The smallest distance allowed between the two thumbs (`dual` only)." },
    showInput: {
      control: "boolean",
      description: "Shows the text box(es) to type the value. Without them, a tooltip shows it.",
    },
    showBounds: { control: "boolean", description: "Shows `min` and `max` under the track." },
    minLabel: {
      control: "text",
      description: "The accessible name of the lower thumb (`dual` only). `Minimum` when omitted.",
    },
    maxLabel: {
      control: "text",
      description: "The accessible name of the upper thumb (`dual` only). `Maximum` when omitted.",
    },
    defaultValue: {
      control: false,
      description: "The initial value (uncontrolled): a number, or a `[min, max]` pair with `dual`.",
    },
    value: { control: false, description: "The value (controlled, with `onChange`)." },
    onChange: { control: false, description: "Called with the new value when the user changes it." },
  },
};

const stories = formItemStories(defaultArgs, "InputRange");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithBounds: StoryObj<InputRangeProps> = {
  args: { ...defaultArgs, showBounds: true },
};

export const WithoutInput: StoryObj<InputRangeProps> = {
  args: { ...defaultArgs, showInput: false, showBounds: true },
};

export const WithStep: StoryObj<InputRangeProps> = {
  args: { ...defaultArgs, step: 10, defaultValue: 50, helpMessage: "Multiples of 10 between 0 and 100." },
};

export const WithDecimals: StoryObj<InputRangeProps> = {
  args: {
    ...defaultArgs,
    label: "Opacity",
    max: 1,
    step: 0.05,
    defaultValue: 0.5,
    helpMessage: "Between 0 and 1.",
  },
};

export const Dual: StoryObj<InputRangeProps> = {
  args: {
    ...defaultArgs,
    label: "Price",
    helpMessage: "Between 0 and 500.",
    dual: true,
    max: 500,
    step: 10,
    defaultValue: [120, 380],
  },
};

export const DualWithBounds: StoryObj<InputRangeProps> = {
  args: {
    ...defaultArgs,
    label: "Price",
    helpMessage: "Between 0 and 500.",
    dual: true,
    max: 500,
    step: 10,
    defaultValue: [120, 380],
    showBounds: true,
  },
};

export const DualWithMinGap: StoryObj<InputRangeProps> = {
  args: {
    ...defaultArgs,
    label: "Price",
    helpMessage: "The two values stay at least 100 apart.",
    dual: true,
    max: 500,
    step: 10,
    defaultValue: [120, 380],
    minGap: 100,
  },
};

export const DualWithoutInput: StoryObj<InputRangeProps> = {
  args: {
    ...defaultArgs,
    label: "Price",
    helpMessage: "Between 0 and 500.",
    dual: true,
    max: 500,
    step: 10,
    defaultValue: [120, 380],
    showInput: false,
    showBounds: true,
  },
};
