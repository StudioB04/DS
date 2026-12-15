import type { StoryObj } from "@storybook/react-vite";
import type { InputPasswordProps } from "./InputPassword.types";
import InputPassword from "./InputPassword";
import { LucideIconMap } from "$uikit";
import {
  formItemArgTypes,
  formItemDecorators,
  formItemDefaultArgs,
  formItemStories,
} from "$form/FormItem/FormItem.stories.utils";

const defaultArgs: InputPasswordProps = {
  ...formItemDefaultArgs,
  showPasswordAriaLabel: "Show password",
  hidePasswordAriaLabel: "Hide password",
};

export default {
  title: "Components/form/InputPassword",
  component: InputPassword,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A password field wrapped in a form item: label, help message, error and success messages (Markdown is supported in the messages).\n\nA button at the end of the field shows or hides the password. Its accessible name comes from `showPasswordAriaLabel` / `hidePasswordAriaLabel`, so translate them when the interface is not in English. There is no `iconEnd`: the end of the field belongs to the button.\n\nThe `id` is generated when omitted, and links the label and the message to the field. When `invisibleLabel` is set, the label is not rendered but still names the field (`aria-label`). With `error`, the field is flagged `aria-invalid` and the error message is announced.\n\nAdd an icon at the start of the field with `iconStart`.\n\n`className` and `style` apply to the form item (the container); all other attributes go to the `<input>`.",
      },
    },
  },
  decorators: formItemDecorators,
  argTypes: {
    ...formItemArgTypes,
    showPasswordAriaLabel: {
      control: "text",
      description: "The accessible name of the toggle button while the password is hidden.",
    },
    hidePasswordAriaLabel: {
      control: "text",
      description: "The accessible name of the toggle button while the password is visible.",
    },
    iconStart: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon to display at the start of the input.",
    },
  },
};

const stories = formItemStories(defaultArgs, "InputPassword");

export const Default = stories.Default;
export const Standalone = stories.Standalone;
export const WithError = stories.WithError;
export const WithSuccess = stories.WithSuccess;
export const Disabled = stories.Disabled;
export const InvisibleLabel = stories.InvisibleLabel;
export const WithLabelHelper = stories.WithLabelHelper;
export const WithTooltip = stories.WithTooltip;

export const WithIconStart: StoryObj<InputPasswordProps> = {
  args: { ...defaultArgs, iconStart: "fingerprint-pattern" },
};
