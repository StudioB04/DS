import type { StoryObj } from "@storybook/react-vite";
import type { CounterProps } from "./Counter.types";
import Counter from "./Counter";

const defaultArgs: CounterProps = {
  value: 1234567,
  prefix: "",
  suffix: "",
  variant: "neutral",
};

export default {
  title: "Components/uikit/Counter",
  component: Counter,
  parameters: {
    docs: {
      description: {
        component:
          "Displays a number, with an optional `prefix` and `suffix` (a currency, a unit, a sign…). The text takes the color of the `variant`.\n\nThe number is formatted with `Intl.NumberFormat`, using the language of the browser (`1,234,567` in English, `1 234 567` in French). The size of the text is inherited: set `font-size` on the Counter, or on one of its parents, to change it.",
      },
    },
  },
  argTypes: {
    value: {
      control: "number",
      description: "The number to display (required).",
    },
    prefix: {
      control: "text",
      description: "A text displayed before the number (`$`, `+`…).",
    },
    suffix: {
      control: "text",
      description: "A text displayed after the number (`%`, `k`, `€`…).",
    },
    variant: {
      control: "select",
      options: [
        "neutral",
        "brand",
        "alt",
        "green",
        "success",
        "red",
        "error",
        "orange",
        "warning",
        "blue",
        "info",
        "purple",
        "inverse",
      ],
      description: "The color variant of the text.",
    },
  },
};

export const Default: StoryObj<CounterProps> = {
  args: { ...defaultArgs },
};

export const Variant: StoryObj<CounterProps> = {
  args: { ...defaultArgs, variant: "brand" },
};

export const Prefix: StoryObj<CounterProps> = {
  args: { ...defaultArgs, value: 1250, prefix: "$" },
};

export const Suffix: StoryObj<CounterProps> = {
  args: { ...defaultArgs, value: 98, suffix: "%" },
};
