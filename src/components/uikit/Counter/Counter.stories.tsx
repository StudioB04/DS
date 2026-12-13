import type { Decorator, StoryObj } from "@storybook/react-vite";
import type { CounterProps } from "./Counter.types";
import Counter from "./Counter";

const defaultArgs: CounterProps = {
  value: 100,
  prefix: "",
  suffix: "",
  variant: "neutral",
};

const FontSizeDecorator: Decorator = (Story) => (
  <div style={{ fontSize: "80px" }}>
    <Story />
  </div>
);

export default {
  title: "Components/uikit/Counter",
  component: Counter,
  decorators: [FontSizeDecorator],
  parameters: {
    docs: {
      description: {
        component:
          "Displays a number, with an optional `prefix` and `suffix` (a currency, a unit, a sign…). The text takes the color of the `variant`.\n\nThe number is formatted with `Intl.NumberFormat`, using the `locale` prop, otherwise the language of the page (the `lang` attribute of `<html>`), otherwise the language of the browser (`1,234,567` in English, `1 234 567` in French). The size of the text is inherited: set `font-size` on the Counter, or on one of its parents, to change it.",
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
    decimals: {
      control: "number",
      description:
        "The number of decimals to display, from 0 to 100: `98.2` with `2` decimals displays `98.20`. The value is rounded when it has more decimals. By default, the decimals of the value are displayed as they are (3 at most).",
    },
    locale: {
      control: "select",
      options: ["en-US", "fr-FR", "de-DE", "es-ES", "it-IT", "ja-JP", "zh-CN"],
      description:
        "The language used to format the number, as a BCP 47 tag (`en-US`, `fr-FR`, `de-DE`…). By default, the language of the page (the `lang` attribute of `<html>`), or the language of the browser when the page has none. With server rendering, set it explicitly: the server cannot know the language of the browser, so the text could differ once hydrated.",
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
  args: { ...defaultArgs, value: 74, suffix: "%" },
};

export const Decimals: StoryObj<CounterProps> = {
  args: { ...defaultArgs, value: 98.2, decimals: 2 },
};

export const Locale: StoryObj<CounterProps> = {
  args: { ...defaultArgs, value: 23_975.256, decimals: 2, locale: "de-DE" },
};
