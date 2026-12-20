import type { StoryObj } from "@storybook/react-vite";
import type { TimelineProps } from "./Timeline.types";
import Timeline from "./Timeline";

const defaultArgs: TimelineProps = {
  steps: [
    { title: "Lorem Ipsum", description: "Cras in nibh pharetra, laoreet nulla vitae, dictum felis." },
    { title: "Dolor Sit Amet", description: "Vivamus sagittis lacus vel augue laoreet rutrum faucibus." },
    { title: "Consectetur", description: "Donec ullamcorper nulla non metus auctor fringilla." },
    { title: "Adipiscing Elit", description: "Maecenas faucibus mollis interdum, sed posuere consectetur." },
    { title: "Sed Do Eiusmod", description: "Aenean lacinia bibendum nulla sed consectetur." },
  ],
  variant: "neutral",
  orientation: "auto",
};

export default {
  title: "Components/uikit/Timeline",
  component: Timeline,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          'A numbered list of steps linked by a line. With `orientation="auto"` the steps are laid out horizontally when the width of the container allows it, and vertically otherwise (container query, no JavaScript).\n\nEach step has a `title` and an optional `description` (Markdown is supported) and an optional `icon` that replaces the number.',
      },
    },
  },
  argTypes: {
    steps: {
      control: "object",
      description: "The steps: `title`, optional `description` (Markdown) and optional `icon` (replaces the number).",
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
      description: "The color of the markers.",
    },
    orientation: {
      control: "inline-radio",
      options: ["auto", "horizontal", "vertical"],
      description: "`auto` switches from horizontal to vertical when the container is too narrow.",
    },
  },
};

export const Default: StoryObj<TimelineProps> = {
  args: { ...defaultArgs },
};

export const WithIcons: StoryObj<TimelineProps> = {
  args: {
    ...defaultArgs,
    steps: defaultArgs.steps.map((step, index) => ({
      ...step,
      icon: ["message-circle", "pen-tool", "code", "circle-check", "rocket"][index],
    })),
  },
};
