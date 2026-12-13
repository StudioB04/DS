import type { StoryObj } from "@storybook/react-vite";
import type { BlockProps } from "./Block.types";
import Block from "./Block";
import { LucideIconMap } from "$uikit/types";
import { Badge, Link } from "$uikit";

const content =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus.";

const defaultArgs: BlockProps = {
  as: "div",
  variant: "neutral",
  size: "md",
  title: "Block title",
  description: "A short description of the content.",
  icon: undefined,
  headerSlot: undefined,
  children: content,
};

export default {
  title: "Components/layout/Block",
  component: Block,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A generic box that groups content: a padding, rounded corners, a border and a shadow that follow `size` (`sm`, `md` or `lg`), and colors that follow `variant`. The box fills the width available. `as` sets the root element (`div` by default, any HTML tag), for example `section` or `article` to give the content a meaning.\n\nThe optional header holds a `title` (rendered as an `<h3>`), an `icon`, a `description` and two slots, `headerSlotStart` and `headerSlotEnd`, for custom content such as a badge. It is displayed as soon as there is a `title`, an `icon` or a slot. The rest of the content goes in `children`.",
      },
    },
  },
  argTypes: {
    as: {
      control: "select",
      options: ["div", "section", "article", "aside", "main", "ul", "ol"],
      description: "The root HTML tag (`div` by default).",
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
      description: "The color variant of the Block.",
    },
    size: {
      control: "inline-radio",
      options: ["sm", "md", "lg"],
      description: "The padding, the corner radius and the shadow of the Block.",
    },
    title: {
      control: "text",
      description: "The title of the header, rendered as an `<h3>`.",
    },
    description: {
      control: "text",
      description: "A short text displayed in the header.",
    },
    icon: {
      control: "select",
      options: LucideIconMap,
      description: "The name of the icon displayed in the header.",
    },
    headerSlot: {
      control: "text",
      description: "Custom content (ReactNode) displayed at the start of the header.",
    },
    footer: {
      control: "text",
      description: "The content of the Block.",
    },
  },
};

export const Default: StoryObj<BlockProps> = {
  args: { ...defaultArgs },
};

export const WithIcon: StoryObj<BlockProps> = {
  args: { ...defaultArgs, icon: "check" },
};

export const WithVariant: StoryObj<BlockProps> = {
  args: { ...defaultArgs, icon: "check", variant: "brand" },
};

export const WithHeaderSlot: StoryObj<BlockProps> = {
  args: {
    ...defaultArgs,
    icon: "check",
    variant: "brand",
    headerSlot: <Badge label="Header Slot" size="sm" variant="alt" />,
  },
};

export const WithFooter: StoryObj<BlockProps> = {
  args: {
    ...defaultArgs,
    icon: "check",
    variant: "brand",
    headerSlot: <Badge label="Header Slot" size="sm" variant="alt" />,
    footer: <Link label="Footer Link" variant="brand" />,
  },
};
