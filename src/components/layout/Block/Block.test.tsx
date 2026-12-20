import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import Block from "./Block";

describe("Block component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(
      <Block>
        <p>Content</p>
      </Block>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders its children in a div with default classes", () => {
    const { container } = render(
      <Block>
        <p>Content</p>
      </Block>,
    );
    const block = container.querySelector(".ds-block");

    expect(block?.tagName).toBe("DIV");
    expect(block).toHaveClass("ds-block", "ds-block--size-md", "ds-block--variant-neutral");
    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it.each([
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
  ] as const)("applies %s variant class", (variant) => {
    const { container } = render(<Block variant={variant} />);
    expect(container.querySelector(".ds-block")).toHaveClass(`ds-block--variant-${variant}`);
  });

  it.each(["sm", "md", "lg"] as const)("applies %s size class", (size) => {
    const { container } = render(<Block size={size} />);
    expect(container.querySelector(".ds-block")).toHaveClass(`ds-block--size-${size}`);
  });

  it.each(["div", "section", "article", "aside", "main", "ul", "ol"] as const)("renders a %s element", (tag) => {
    const { container } = render(<Block as={tag} />);
    expect(container.querySelector(".ds-block")?.tagName).toBe(tag.toUpperCase());
  });

  it("keeps the custom class name, style and attributes on the root", () => {
    const { container } = render(
      <Block className="custom" style={{ color: "red" }} id="block" aria-label="Summary" role="region" />,
    );
    const block = container.querySelector(".ds-block");

    expect(block).toHaveClass("ds-block", "custom");
    expect(block).toHaveStyle({ color: "rgb(255, 0, 0)" });
    expect(block).toHaveAttribute("id", "block");
    expect(screen.getByRole("region", { name: "Summary" })).toBe(block);
  });

  it("renders the children in a body and no header or footer by default", () => {
    const { container } = render(
      <Block>
        <p>Content</p>
      </Block>,
    );

    expect(screen.getByText("Content").closest(".ds-block__body")).toBeInTheDocument();
    expect(container.querySelector(".ds-block__header")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-block__footer")).not.toBeInTheDocument();
  });

  it("renders the title in a strong element by default", () => {
    const { container } = render(<Block title="Summary" />);
    const title = container.querySelector(".ds-block__header__title");

    expect(title?.tagName).toBe("STRONG");
    expect(title).toHaveTextContent("Summary");
  });

  it("renders the title with the given heading level", () => {
    render(<Block title="Summary" titleTag="h2" />);

    expect(screen.getByRole("heading", { level: 2, name: "Summary" })).toHaveClass("ds-block__header__title");
  });

  it("renders the description in the header", () => {
    const { container } = render(<Block title="Summary" description="Details" />);

    expect(container.querySelector(".ds-block__header .ds-block__header__description")).toHaveTextContent("Details");
  });

  it("renders the header slot, even without a title", () => {
    const { container } = render(<Block headerSlot={<button type="button">Action</button>} />);

    expect(container.querySelector(".ds-block__header__slot")).toContainElement(
      screen.getByRole("button", { name: "Action" }),
    );
    expect(container.querySelector(".ds-block__header__title")).not.toBeInTheDocument();
  });

  it("renders the footer after the body", () => {
    const { container } = render(
      <Block footer={<span>Footer</span>}>
        <p>Content</p>
      </Block>,
    );
    const block = container.querySelector(".ds-block");

    expect(block?.lastElementChild).toHaveClass("ds-block__footer");
    expect(block?.lastElementChild).toHaveTextContent("Footer");
  });

  it("renders the icon, even without a title", () => {
    const { container } = render(<Block icon="star" />);

    expect(container.querySelector(".ds-block__header__icon svg")).toHaveClass("ds-icon--star");
  });

  it.each([
    ["sm", "16"],
    ["md", "20"],
    ["lg", "24"],
  ] as const)("renders the icon of a %s block at %s px", (size, width) => {
    const { container } = render(<Block size={size} title="Summary" icon="star" />);

    expect(container.querySelector(".ds-block__header__icon svg")).toHaveAttribute("width", width);
  });

  it.each([
    ["error", "triangle-exclamation-point"],
    ["warning", "circle-exclamation-point"],
    ["info", "info"],
    ["success", "circle-check-big"],
  ] as const)("renders the default icon of the %s variant", (variant, icon) => {
    const { container } = render(<Block variant={variant} title="Summary" />);

    expect(container.querySelector(".ds-block__header__icon svg")).toHaveClass(`ds-icon--${icon}`);
  });

  it("lets the icon prop replace the default icon of the variant", () => {
    const { container } = render(<Block variant="error" title="Summary" icon="star" />);
    const icon = container.querySelector(".ds-block__header__icon svg");

    expect(icon).toHaveClass("ds-icon--star");
    expect(icon).not.toHaveClass("ds-icon--triangle-exclamation-point");
  });

  it.each(["neutral", "brand", "alt", "green", "red", "orange", "blue", "purple", "inverse"] as const)(
    "renders no icon for the %s variant when none is given",
    (variant) => {
      const { container } = render(<Block variant={variant} title="Summary" />);

      expect(container.querySelector(".ds-block__header__icon")).not.toBeInTheDocument();
    },
  );
});
