import type { StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import type { MasonryProps } from "./Masonry.types";
import Masonry from "./Masonry";

const defaultArgs: MasonryProps = {
  as: "section",
  columnWidth: "12rem",
  gap: "md",
};

const items = [8, 12, 6, 10, 14, 7, 9, 13, 6, 11, 8, 15, 7, 10, 12, 6].map((height, index) => ({
  id: index + 1,
  height,
}));

function itemStyle(height: number): CSSProperties {
  return {
    blockSize: `${height}rem`,
    padding: "var(--ds-spacing-lg)",
    color: "var(--ds-text-primary)",
    backgroundColor: "var(--ds-bg-secondary)",
    border: "1px solid var(--ds-border-primary)",
    borderRadius: "var(--ds-radius-lg)",
  };
}

function renderItems(Item: "div" | "li") {
  return items.map(({ id, height }) => (
    <Item key={id} style={itemStyle(height)}>
      {id}
    </Item>
  ));
}

export default {
  title: "Components/layout/Masonry",
  component: Masonry,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Lays out its children in columns of equal width, each item going where it takes the least space, so items of different heights leave no empty rows.\n\n`columnWidth` is the minimum width of a column: the number of columns follows the available width. `gap` is the space between the items (`none`, `sm`, `md` or `lg`). `as` sets the root element (`section` by default, any HTML tag); use `ul` or `ol` with `li` children for a list.\n\nIt uses the native CSS `display: grid-lanes` where the browser supports it (the items then read from left to right). Elsewhere the [grid-lanes polyfill](https://github.com/ninjamar/grid-lanes-polyfill) is loaded on demand, once the page has loaded, and places the items with JavaScript. The polyfill follows the same rules as the native layout, but an item whose columns are almost equally tall can end up in a different column, and the columns cannot be narrower than `columnWidth`. Until it has loaded (and without JavaScript, for example during server rendering), the items are laid out in CSS columns, which pack them the same way but read from top to bottom, one column after the other.",
      },
    },
  },
  argTypes: {
    as: {
      control: "select",
      options: ["section", "div", "article", "aside", "main", "ul", "ol"],
      description: "The root HTML tag (`section` by default). Use `ul` or `ol` with `li` children for a list.",
    },
    columnWidth: {
      control: "text",
      description: "The minimum width of a column, as a CSS length (e.g. `12rem`).",
    },
    gap: {
      control: "select",
      options: ["none", "sm", "md", "lg"],
      description: "The space between the items.",
    },
  },
};

export const Default: StoryObj<MasonryProps> = {
  args: { ...defaultArgs },
  render: (args) => <Masonry {...args}>{renderItems("div")}</Masonry>,
};

export const ColumnWidth: StoryObj<MasonryProps> = {
  args: { ...defaultArgs, columnWidth: "20rem" },
  render: (args) => <Masonry {...args}>{renderItems("div")}</Masonry>,
};

export const Gap: StoryObj<MasonryProps> = {
  args: { ...defaultArgs, gap: "lg" },
  render: (args) => <Masonry {...args}>{renderItems("div")}</Masonry>,
};

export const AsList: StoryObj<MasonryProps> = {
  args: { ...defaultArgs, as: "ul" },
  render: (args) => <Masonry {...args}>{renderItems("li")}</Masonry>,
};
