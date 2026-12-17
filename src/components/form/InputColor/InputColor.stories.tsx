import type { StoryObj } from "@storybook/react-vite";
import type { InputColorProps } from "./InputColor.types";
import InputColor from "./InputColor";
import { LucideIconMap } from "$uikit";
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
  label: "Accent color",
  helpMessage: "Pick a color, or type its value.",
  format: "hex",
  iconEnd: undefined,
  defaultValue: "#be123c",
} satisfies InputColorProps;

export default {
  title: "Components/form/InputColor",
  component: InputColor,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A color field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nIt shows a color swatch followed by the value as text. A native `<input type="color">` is stretched over the swatch, so a click, `Enter` or `Space` opens the color picker of the browser, which keeps full control of its look. The text can be edited too: `Enter` or a loss of focus validates it, `Escape` cancels, and an unreadable text restores the previous color. The swatch follows the typed text only once it is validated.\n\nThe `format` prop (`hex`, `rgb`, `hsl` or `oklch`) sets the text shown and typed, but also `value`, `defaultValue` and what `onChange` receives: `#be123c`, `rgb(190 18 60)`, `hsl(345 83% 41%)` or `oklch(0.514 0.198 17)`. A valid color typed in another one of these formats is accepted, then rewritten in the format of the field. With `hex`, 3, 4, 6 or 8 digits are accepted, with or without `#`.\n\nAdd an icon at the end of the field with `iconEnd`.\n\nThe color is always opaque: an alpha channel in a given or typed value (`#be123c80`, `rgb(190 18 60 / 0.5)`…) is ignored.\n\nUse `defaultValue` for an uncontrolled field, or `value` and `onChange` to control it. A missing or unreadable value shows black. The `id` is generated when omitted and goes to the text input, which also carries the `name` (so a form submits the value in the chosen format). The native color input is named by the `label` and `pickerLabel`. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the inputs are flagged `aria-invalid` and the error message is announced. `className` and `style` apply to the form item (the container); all other attributes go to the text input.',
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemTypes,
    format: {
      control: "inline-radio",
      options: ["hex", "rgb", "hsl", "oklch"],
      description: "The format of the text, of the `value` and of what `onChange` receives. `hex` when omitted.",
    },
    iconEnd: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon to display at the end of the field.",
    },
    pickerLabel: {
      control: "text",
      description: "The accessible name of the color picker, after the label. `Choose a color` when omitted.",
    },
    defaultValue: { control: "text", description: "The initial color (uncontrolled), in any supported format." },
    value: { control: false, description: "The color (controlled, with `onChange`), in any supported format." },
    onChange: { control: false, description: "Called with the new color, written in the `format` of the field." },
  },
};

const stories = formItemStories(defaultArgs, "InputColor");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithRgb: StoryObj<InputColorProps> = {
  args: { ...defaultArgs, format: "rgb", defaultValue: "rgb(190 18 60)" },
};

export const WithHsl: StoryObj<InputColorProps> = {
  args: { ...defaultArgs, format: "hsl", defaultValue: "hsl(345 83% 41%)" },
};

export const WithOklch: StoryObj<InputColorProps> = {
  args: { ...defaultArgs, format: "oklch", defaultValue: "oklch(0.514 0.198 17)" },
};

export const WithIconEnd: StoryObj<InputColorProps> = {
  args: { ...defaultArgs, iconEnd: "palette" },
};
