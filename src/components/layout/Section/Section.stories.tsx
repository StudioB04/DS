import type { StoryObj } from "@storybook/react-vite";
import type { SectionProps } from "./Section.types";
import Section from "./Section";
import { Badge } from "$uikit";

const defaultArgs: SectionProps = {
  as: "section",
  title: "Section title",
  subtitle: "Subtitle",
  description: undefined, //"A short description of the section.",
  variant: "brand",
  headerSlot: undefined,
  layout: "simple",
  children: (
    <p>
      Lorem ipsum, dolor sit amet consectetur adipisicing elit. Facilis voluptatem, laudantium autem illum molestias,
      natus cumque quam consequatur dignissimos quidem, perferendis dolorem nulla delectus cum. Vel sit delectus
      doloremque, placeat omnis qui perspiciatis veritatis, possimus earum assumenda fugit, optio atque cumque quis
      voluptate ipsa vitae! Similique molestiae facilis possimus praesentium vero nesciunt vel eum corrupti ut fuga
      placeat atque nam, consequuntur laudantium neque? Aliquid aperiam labore repellendus saepe voluptatibus vero! Est,
      expedita. Quibusdam beatae sed quis! Quis perspiciatis, officia aliquam laudantium facilis dolor aspernatur
      blanditiis. Voluptate doloribus aliquam consectetur explicabo perferendis enim distinctio corrupti magni ut?
      Explicabo commodi sequi facere nam cum tempore aut vero quos quisquam, iste quo et eveniet iusto harum dolorum
      illum, iure inventore quia voluptate! A odio tenetur nesciunt, modi excepturi quia ipsam culpa molestiae inventore
      mollitia maxime harum incidunt assumenda voluptate obcaecati neque voluptas labore.
    </p>
  ),
};

export default {
  title: "Components/layout/Section",
  component: Section,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "A page section made of a header and a body. The header holds a `subtitle`, a `title` (rendered as an `<h2>` by default, see `titleTag`), a `description` and a `headerSlot` for custom content. Only the parts that are given take up space. The content goes in `children`.\n\n`layout` sets how the parts are arranged: `simple` stacks them in a single column, `columns` puts the header next to the body when the Section is wider than 64rem. `variant` sets the accent color, and `as` sets the root element (`section` by default).",
      },
    },
  },
  argTypes: {
    as: {
      control: "select",
      options: ["section", "div", "article", "aside", "main"],
      description: "The root HTML tag (`section` by default).",
    },
    title: {
      control: "text",
      description: "The title of the header, rendered as an `<h2>`.",
    },
    titleTag: {
      control: "inline-radio",
      options: ["h1", "h2", "h3", "h4", "h5", "h6"],
      description: "The heading level of the title (`h2` by default).",
    },
    subtitle: {
      control: "text",
      description: "A short text displayed above the title.",
    },
    description: {
      control: "text",
      description: "A short text displayed below the title.",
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
      description: "The accent color of the Section.",
    },
    headerSlot: {
      control: "text",
      description: "Custom content (ReactNode) displayed in the header.",
    },
    layout: {
      control: "inline-radio",
      options: ["simple", "columns"],
      description: "`simple` stacks the parts, `columns` puts the header next to the body.",
    },
    children: {
      control: "text",
      description: "The content of the Section.",
    },
  },
};

export const Default: StoryObj<SectionProps> = {
  args: { ...defaultArgs },
};

export const WithHeaderSlot: StoryObj<SectionProps> = {
  args: {
    ...defaultArgs,
    headerSlot: <Badge label="Header Slot" size="sm" variant="alt" />,
  },
};

export const WithDescription: StoryObj<SectionProps> = {
  args: {
    ...defaultArgs,
    description: "A short description of the section.",
  },
};

export const Columns: StoryObj<SectionProps> = {
  args: {
    ...defaultArgs,
    description: "A short description of the section.",
    headerSlot: <Badge label="Header Slot" size="sm" variant="alt" />,
    layout: "columns",
  },
};
