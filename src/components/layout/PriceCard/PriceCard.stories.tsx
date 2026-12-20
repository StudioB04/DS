import type { FC } from "react";
import type { StoryObj } from "@storybook/react-vite";
import type { PriceCardProps } from "./PriceCard.types";
import { Badge, Button } from "$uikit";
import PriceCard from "./PriceCard";

const defaultArgs: PriceCardProps = {
  as: "article",
  title: "Lorem",
  titleTag: "h3",
  subtitle: "Lorem Ipsum",
  description: "Lorem ipsum dolor, sit amet consectetur.",
  price: 2.99,
  currency: "€",
  priceDetails: "Lorem ipsum",
  children:
    "Lorem ipsum dolor, sit amet consectetur adipisicing elit. Culpa blanditiis aliquam aspernatur non labore voluptatum quae commodi ipsa, maiores totam magnam tempora voluptatibus nemo qui doloremque illum nesciunt voluptate velit.",
  headerSlot: undefined,
  footer: undefined,
  variant: "brand",
  featured: false,
};

export default {
  title: "Components/layout/PriceCard",
  component: PriceCard,
  decorators: [
    (Story: FC) => (
      <div style={{ inlineSize: "100%", maxInlineSize: "20rem" }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A pricing card: a header, free content (usually the list of what the plan includes) and a colored footer at the bottom, which holds the price. The card fills the width available, so the page decides how the cards are laid out (a grid or a flex row, for example).\n\nThe header holds a `subtitle`, a `title` (rendered as a `<strong>` by default, see `titleTag`), a `description` and a `headerSlot` for custom content such as a `Badge`. `children` is displayed below the header and takes anything (a list, a paragraph…).\n\nThe footer shows `price` (a number) followed by `currency` (`€` by default), then `priceDetails` (free text such as `per month` or `per year`). The amount is formatted with the `lang` of the card (`fr-FR` by default): `2.99` becomes `2,99 €`, and a whole number has no decimals. `footer` is displayed under the price, in the colored footer, for the call to action: a `Button` with `block` and the `neutral` variant fits on every color.\n\n`variant` sets the color of the footer and of the subtitle, and `featured` gives the card more space, a bigger price and a stronger shadow to highlight it. The footer always sticks to the bottom, so cards of the same row stay aligned whatever the length of their content. `as` sets the root element (`article` by default), for example `li` in a list of plans.",
      },
    },
  },
  argTypes: {
    as: {
      control: "select",
      options: ["article", "div", "section", "aside", "li"],
      description: "The root HTML tag (`article` by default).",
    },
    title: { control: "text", description: "The name of the plan, rendered as a heading." },
    titleTag: {
      control: "select",
      options: ["h1", "h2", "h3", "h4", "h5", "h6"],
      description: "The tag of the title (`strong` by default, or a heading from `h1` to `h6`).",
    },
    subtitle: { control: "text", description: "A short text displayed above the title." },
    description: { control: "text", description: "A short text displayed under the title." },
    price: { control: "number", description: "The price, formatted with the `lang` of the card (`fr-FR` by default)." },
    currency: { control: "text", description: "The currency, displayed after the price (`€` by default)." },
    priceDetails: { control: "text", description: "A free text displayed under the price, such as `per month`." },
    children: { control: false, description: "Custom content (ReactNode) displayed under the header." },
    headerSlot: { control: false, description: "Custom content (ReactNode) displayed at the top of the header." },
    footer: {
      control: false,
      description: "Custom content (ReactNode) displayed under the price, in the colored footer.",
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
      description: "The color of the footer (and of the subtitle).",
    },
    featured: { control: "boolean", description: "Highlights the card: more space, bigger price, stronger shadow." },
  },
};

export const Default: StoryObj<PriceCardProps> = {
  args: { ...defaultArgs },
};

export const Featured: StoryObj<PriceCardProps> = {
  args: {
    ...defaultArgs,
    title: "Standard",
    subtitle: "Most chosen",
    description: "For small teams.",
    price: 5.99,
    footer: <Button label="Choose Standard" variant="neutral" block />,
    variant: "blue",
    featured: true,
  },
};

export const WithHeaderSlot: StoryObj<PriceCardProps> = {
  args: {
    ...defaultArgs,
    subtitle: undefined,
    headerSlot: <Badge label="Popular" size="sm" variant="brand" />,
  },
};

export const WithFooter: StoryObj<PriceCardProps> = {
  args: { ...defaultArgs, footer: <Button label="Choose Basic" variant="neutral" block /> },
};

export const CustomCurrency: StoryObj<PriceCardProps> = {
  args: { ...defaultArgs, price: 120, currency: "$", priceDetails: "per year", lang: "en-US", variant: "green" },
};
