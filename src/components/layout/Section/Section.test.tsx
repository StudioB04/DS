import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import Section from "./Section";

describe("Section component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(
      <Section title="Title" subtitle="Subtitle" description="Description" headerSlot={<a href="/more">More</a>}>
        <p>Content</p>
      </Section>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders its title and children in a section with default classes", () => {
    const { container } = render(
      <Section title="Title">
        <p>Content</p>
      </Section>,
    );
    const section = container.querySelector(".ds-section");

    expect(section?.tagName).toBe("SECTION");
    expect(section).toHaveClass("ds-section", "ds-section--layout-simple", "ds-section--variant-neutral");
    expect(screen.getByRole("heading", { level: 2, name: "Title" })).toHaveClass("ds-section__inner__header__title");
    expect(container.querySelector(".ds-section__inner__body")).toContainElement(screen.getByText("Content"));
  });

  it("renders the header before the body, both inside the inner wrapper", () => {
    const { container } = render(<Section title="Title">Content</Section>);
    const inner = container.querySelector(".ds-section > .ds-section__inner");

    expect(Array.from(inner?.children ?? []).map((child) => child.className)).toEqual([
      "ds-section__inner__header",
      "ds-section__inner__body",
    ]);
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
    const { container } = render(
      <Section title="Title" variant={variant}>
        Content
      </Section>,
    );

    expect(container.querySelector(".ds-section")).toHaveClass(`ds-section--variant-${variant}`);
  });

  it.each(["simple", "columns"] as const)("applies %s layout class", (layout) => {
    const { container } = render(
      <Section title="Title" layout={layout}>
        Content
      </Section>,
    );

    expect(container.querySelector(".ds-section")).toHaveClass(`ds-section--layout-${layout}`);
  });

  it.each(["div", "article", "aside", "main"] as const)("renders a %s root element when `as` is given", (as) => {
    const { container } = render(
      <Section title="Title" as={as}>
        Content
      </Section>,
    );

    expect(container.querySelector(".ds-section")?.tagName).toBe(as.toUpperCase());
  });

  it.each([1, 2, 3, 4, 5, 6] as const)("renders the title as an h%s when `titleTag` is given", (level) => {
    render(
      <Section title="Title" titleTag={`h${level}`}>
        Content
      </Section>,
    );

    expect(screen.getByRole("heading", { level, name: "Title" })).toHaveClass("ds-section__inner__header__title");
  });

  it("renders the title as an h2 by default", () => {
    render(<Section title="Title">Content</Section>);

    expect(screen.getByRole("heading", { level: 2, name: "Title" })).toBeInTheDocument();
  });

  it("renders the subtitle, the description and the header slot in the header", () => {
    const { container } = render(
      <Section title="Title" subtitle="Subtitle" description="Description" headerSlot={<button>Action</button>}>
        Content
      </Section>,
    );
    const header = container.querySelector(".ds-section__inner__header");

    expect(header).toContainElement(screen.getByText("Subtitle"));
    expect(screen.getByText("Subtitle")).toHaveClass("ds-section__inner__header__subtitle");
    expect(header).toContainElement(screen.getByText("Description"));
    expect(screen.getByText("Description")).toHaveClass("ds-section__inner__header__description");
    expect(container.querySelector(".ds-section__inner__header__slot")).toContainElement(
      screen.getByRole("button", { name: "Action" }),
    );
  });

  it("renders the subtitle above the title and the description below it", () => {
    const { container } = render(
      <Section title="Title" subtitle="Subtitle" description="Description" headerSlot={<span>Slot</span>}>
        Content
      </Section>,
    );
    const header = container.querySelector(".ds-section__inner__header");

    expect(Array.from(header?.children ?? []).map((child) => child.textContent)).toEqual([
      "Subtitle",
      "Title",
      "Description",
      "Slot",
    ]);
  });

  it("renders no subtitle, description or header slot when they are not given", () => {
    const { container } = render(<Section title="Title">Content</Section>);

    expect(container.querySelector(".ds-section__inner__header__subtitle")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-section__inner__header__description")).not.toBeInTheDocument();
    expect(container.querySelector(".ds-section__inner__header__slot")).not.toBeInTheDocument();
  });

  it("does not forward the title to the root element", () => {
    const { container } = render(<Section title="Title">Content</Section>);

    expect(container.querySelector(".ds-section")).not.toHaveAttribute("title");
  });

  it("keeps the custom class name and attributes on the root", () => {
    render(
      <Section title="Title" className="custom" data-testid="section" id="about">
        Content
      </Section>,
    );
    const section = screen.getByTestId("section");

    expect(section).toHaveClass("ds-section", "custom");
    expect(section).toHaveAttribute("id", "about");
  });
});
