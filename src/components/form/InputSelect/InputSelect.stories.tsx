import type { StoryObj } from "@storybook/react-vite";
import type { InputSelectProps } from "./InputSelect.types";
import InputSelect from "./InputSelect";
import { Icon, LucideIconMap } from "$uikit";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const defaultArgs: InputSelectProps = {
  ...formItemDefaultArgs,
  children: (
    <>
      <option value="1">Lorem, ipsum dolor.</option>
      <option value="2">Saepe, ab exercitationem.</option>
      <option value="3">Incidunt, harum? Nostrum.</option>
      <option value="4">Atque, aut ipsam.</option>
    </>
  ),
};

export default {
  title: "Components/form/InputSelect",
  component: InputSelect,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A drop-down field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nIt renders a native `<select>` styled with `appearance: base-select` (customizable select): the closed field and the list of options are styled by the design system, and the options can hold any content (icons, several lines, ...). Browsers without `base-select` support display the native select, which stays fully usable.\n\nThe options are the `children`: `<option>` elements, optionally grouped in `<optgroup>`. With `placeholder`, an empty disabled option is added and selected until the user chooses a value; use `defaultValue` (or `value` and `onChange` to control the field) to start with an option selected.\n\nThe `id` is generated when omitted, and links the label and the message to the field. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the field is flagged `aria-invalid` and the error message is announced.\n\nAdd an icon at the start of the field with `iconStart`; the chevron is always at the end. `className` and `style` apply to the form item (the container); all other attributes go to the `<select>`.",
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    placeholder: {
      control: "text",
      description: "The text displayed while no option is selected. Adds an empty disabled option.",
    },
    iconStart: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon to display at the start of the field.",
    },
    defaultValue: { control: "text", description: "The value of the option selected initially (uncontrolled)." },
    children: { control: false, description: "The `<option>` and `<optgroup>` elements." },
  },
};

const stories = formItemStories(defaultArgs, "InputSelect");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithIconStart: StoryObj<InputSelectProps> = {
  args: { ...defaultArgs, iconStart: "calendar" },
};

export const WithDefaultValue: StoryObj<InputSelectProps> = {
  args: { ...defaultArgs, defaultValue: "week" },
};

export const WithOptionGroups: StoryObj<InputSelectProps> = {
  args: {
    ...defaultArgs,
    children: (
      <>
        <optgroup label="Often">
          <option value="day">Each day</option>
          <option value="week">Each week</option>
        </optgroup>
        <optgroup label="Rarely">
          <option value="quarter">Each quarter</option>
          <option value="year">Once a year</option>
        </optgroup>
      </>
    ),
  },
};

export const WithRichOptions: StoryObj<InputSelectProps> = {
  args: {
    ...defaultArgs,
    placeholder: "Pick a platform",
    children: (
      <>
        <option value="smartphone">
          <Icon src="smartphone" /> Smartphone
        </option>
        <option value="tablet">
          <Icon src="tablet" /> Tablet
        </option>
        <option value="laptop">
          <Icon src="laptop" /> Laptop
        </option>
        <option value="other" disabled>
          <Icon src="circle-question-mark" /> Other <small>soon</small>
        </option>
      </>
    ),
  },
};
