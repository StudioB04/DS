import type { StoryObj } from "@storybook/react-vite";
import type { InputCheckboxProps } from "./InputCheckbox.types";
import InputCheckbox from "./InputCheckbox";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const { iconStart: _iconStart, placeholder: _placeholder, ...formItemArgs } = formItemDefaultArgs;

const defaultArgs: InputCheckboxProps = {
  ...formItemArgs,
  label: "Centres d'intérêt",
  checkboxes: [
    { label: "Design", value: "design" },
    { label: "Développement", value: "development" },
    { label: "Rédaction", value: "writing" },
  ],
  defaultValue: undefined,
};

export default {
  title: "Components/form/InputCheckbox",
  component: InputCheckbox,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A group of checkboxes wrapped in a form item: label, help message, error and success messages (Markdown is supported in the labels and in the messages).\n\nThe form item is a `<div role="group">` (not a `<fieldset>`, so the group can be placed inside your own fieldsets): the label names it (`aria-labelledby`), and the help and error messages are attached to it (`aria-describedby`). When `invisibleLabel` is set, the label is not rendered but still names the group (`aria-label`). With `error`, every checkbox is flagged `aria-invalid` and the error message is announced.\n\nThe choices are the `checkboxes`: an array of `{ label, value }`, each with an optional `id` (generated from the base `id` and the `value` when omitted), an optional `tooltip` displayed next to its label, and two states: `disabled` (only this checkbox) and `indeterminate` (the "mixed" state, for instance a "select all" box when only some of its children are checked). The checkboxes share the same `name`, which is generated when omitted. Use `defaultValue` (an array of values) to check some checkboxes initially (uncontrolled), or `value` and `onChange` to control the group.\n\nThe browser clears the indeterminate state as soon as the user toggles the checkbox: update `indeterminate` in your `onChange` handler to keep it consistent with your data. `required` is not supported, since it would apply to every checkbox of the group.\n\n`className` and `style` apply to the form item (the container); all other attributes go to the `<input>` elements.',
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    placeholder: { table: { disable: true } },
    checkboxes: {
      control: "object",
      description:
        "The choices: an array of `{ label, value, id?, tooltip?, disabled?, indeterminate? }`. The label supports Markdown. `tooltip` adds an info icon with a tooltip next to the label; `id` sets the `id` of the checkbox; `disabled` disables this checkbox only; `indeterminate` displays the mixed state.",
    },
    name: { control: "text", description: "The name shared by the checkboxes. Generated when omitted." },
    defaultValue: {
      control: "object",
      description: "The values of the checkboxes checked initially (uncontrolled).",
    },
    value: { control: false, description: "The values of the checkboxes checked (controlled, with `onChange`)." },
  },
};

const stories = formItemStories(defaultArgs, "InputCheckbox");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithDefaultValue: StoryObj<InputCheckboxProps> = {
  args: { ...defaultArgs, defaultValue: ["design", "writing"] },
};

export const WithOptionTooltip: StoryObj<InputCheckboxProps> = {
  args: {
    ...defaultArgs,
    checkboxes: defaultArgs.checkboxes.map((checkbox) => ({ ...checkbox, tooltip: `Tooltip for ${checkbox.label}` })),
  },
};

export const States: StoryObj<InputCheckboxProps> = {
  args: {
    ...defaultArgs,
    label: "États",
    defaultValue: ["checked", "disabled-checked"],
    checkboxes: [
      { label: "Vide", value: "empty" },
      { label: "Cochée", value: "checked" },
      { label: "Indéterminée", value: "indeterminate", indeterminate: true },
      { label: "Désactivée", value: "disabled", disabled: true },
      { label: "Désactivée et cochée", value: "disabled-checked", disabled: true },
    ],
  },
};
