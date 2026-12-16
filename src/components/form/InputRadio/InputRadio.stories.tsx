import type { StoryObj } from "@storybook/react-vite";
import type { InputRadioProps } from "./InputRadio.types";
import InputRadio from "./InputRadio";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const { iconStart: _iconStart, placeholder: _placeholder, ...formItemArgs } = formItemDefaultArgs;

const defaultArgs: InputRadioProps = {
  ...formItemArgs,
  label: "Formule",
  radios: [
    { label: "Essentiel", value: "essential" },
    { label: "Standard", value: "standard" },
    { label: "Sur mesure", value: "custom" },
  ],
  defaultValue: undefined,
};

export default {
  title: "Components/form/InputRadio",
  component: InputRadio,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A group of radio buttons wrapped in a form item: label, help message, error and success messages (Markdown is supported in the labels and in the messages).\n\nThe form item is a `<div role="radiogroup">` (not a `<fieldset>`, so the group can be placed inside your own fieldsets): the label names it (`aria-labelledby`), and the help and error messages are attached to it (`aria-describedby`). When `invisibleLabel` is set, the label is not rendered but still names the group (`aria-label`). With `error`, the group is flagged `aria-invalid` and the error message is announced.\n\nThe choices are the `radios`: an array of `{ label, value }`, each with an optional `id` (generated from the base `id` and the `value` when omitted) and an optional `tooltip` displayed next to its label. The radios share the same `name`, which is generated when omitted. Use `defaultValue` to check a radio initially (uncontrolled), or `value` and `onChange` to control the group. Native attributes such as `required` are applied to every radio.\n\n`className` and `style` apply to the form item (the container); all other attributes go to the `<input>` elements.',
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    placeholder: { table: { disable: true } },
    radios: {
      control: "object",
      description:
        "The choices: an array of `{ label, value, id?, tooltip? }`. The label supports Markdown. `tooltip` adds an info icon with a tooltip next to the label; `id` sets the `id` of the radio.",
    },
    name: { control: "text", description: "The name shared by the radios. Generated when omitted." },
    defaultValue: { control: "text", description: "The value of the radio checked initially (uncontrolled)." },
    value: { control: false, description: "The value of the radio checked (controlled, with `onChange`)." },
  },
};

const stories = formItemStories(defaultArgs, "InputRadio");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithDefaultValue: StoryObj<InputRadioProps> = { args: { ...defaultArgs, defaultValue: "standard" } };
export const WithOptionTooltip: StoryObj<InputRadioProps> = {
  args: {
    ...defaultArgs,
    radios: defaultArgs.radios.map((radio) => ({ ...radio, tooltip: `Tooltip for ${radio.label}` })),
  },
};
