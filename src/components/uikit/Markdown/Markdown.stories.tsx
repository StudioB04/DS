import Markdown from "./Markdown";
import type { MarkdownProps } from "./Markdown.types";

const defaultArgs: MarkdownProps = {
  children: "I am a **markdown** _syntax_ with a [link](/)",
  allowHtml: false,
  allowTags: ["p", "a", "strong", "em", "h1", "h2", "h3", "h4", "ul", "ol", "li", "hr", "br", "code", "img"],
  inline: false,
};

const renderMarkdownStory = (args: MarkdownProps) => <Markdown {...args}>{args.children}</Markdown>;

export default {
  title: "Components/uikit/Markdown",
  component: Markdown,
  parameters: {
    docs: {
      description: {
        component:
          "Renders a markdown string (`children`) with styled elements, through `markdown-to-jsx`.\n\n`allowTags` restricts the rendered tags: the content of other tags is kept as plain text, and links are removed when `a` isn't allowed. Raw HTML is ignored unless `allowHtml` is set. Links use the `Link` component; prefix a URL with `!!` to open it in a new tab (`[Docs](!!https://example.com)`). A single line break becomes a `<br>`.",
      },
    },
  },
  argTypes: {
    inline: {
      control: "boolean",
      description:
        "Renders a `<span>` wrapper instead of a `<div>` and only the inline syntax (`**strong**`, `_em_`, `code`, links): block elements such as paragraphs, titles or lists are not generated. The text can then be placed inside a paragraph, a link or a button without producing invalid HTML.",
    },
    children: {
      control: "text",
      description:
        "Mardown syntax only, please refer to [this page](https://docs.github.com/fr/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) for help",
    },
  },
};

export const Default = {
  render: renderMarkdownStory,
  args: {
    ...defaultArgs,
    children: `I am a **mardown** _syntax_ with a [link](/)`,
    allowTags: ["a", "strong", "em"],
  },
};

export const ExternalLink = {
  render: renderMarkdownStory,
  args: {
    ...defaultArgs,
    children: "This [link](!!/) will open a new tab",
    allowTags: ["a", "strong", "em"],
  },
};

export const Complex = {
  render: renderMarkdownStory,
  args: {
    ...defaultArgs,
    children: `
Title
=====

\n\n
Here is a *complex* **Mardown syntax** with [links](/) and images

![image](https://placehold.co/100)

---

- first choice
- Second choice

---

1. coucou
2. Hello

  `,
  },
};

export const WithHTMLTags = {
  render: renderMarkdownStory,
  args: {
    ...defaultArgs,
    children: "<strong>lorem</strong> ispum",
    allowTags: ["a", "strong", "em"],
    allowHtml: true,
  },
};

export const Inline = {
  render: renderMarkdownStory,
  args: {
    ...defaultArgs,
    children: "I am a **markdown** _syntax_ rendered in a `<span>`",
    allowTags: ["strong", "em"],
    inline: true,
  },
};
