import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";

import Masonry from "./Masonry";

describe("Masonry component", () => {
  it("should have no accessibility violations", async () => {
    const { container } = render(
      <Masonry>
        <p>One</p>
        <p>Two</p>
      </Masonry>,
    );
    expect(await axe(container, { rules: { "color-contrast": { enabled: false } } })).toHaveNoViolations();
  });

  it("renders its children in a section with default classes and column width", () => {
    const { container } = render(
      <Masonry>
        <p>One</p>
        <p>Two</p>
      </Masonry>,
    );
    const masonry = container.querySelector(".ds-masonry");

    expect(masonry?.tagName).toBe("SECTION");
    expect(masonry).toHaveClass("ds-masonry", "ds-masonry--gap-md");
    expect(masonry).toHaveStyle({ "--ds-masonry-column-width": "12rem" });
    expect(screen.getByText("One")).toBeInTheDocument();
    expect(screen.getByText("Two")).toBeInTheDocument();
  });

  it.each(["none", "sm", "md", "lg"] as const)("applies %s gap class", (gap) => {
    const { container } = render(<Masonry gap={gap} />);
    expect(container.querySelector(".ds-masonry")).toHaveClass(`ds-masonry--gap-${gap}`);
  });

  it.each(["div", "section", "article", "aside", "main", "ul", "ol"] as const)("renders a %s element", (tag) => {
    const { container } = render(<Masonry as={tag} />);
    expect(container.querySelector(".ds-masonry")?.tagName).toBe(tag.toUpperCase());
  });

  it("sets the column width as a custom property", () => {
    const { container } = render(<Masonry columnWidth="20rem" />);
    expect(container.querySelector(".ds-masonry")).toHaveStyle({ "--ds-masonry-column-width": "20rem" });
  });

  it("keeps the style, the class and the other attributes of the caller", () => {
    const { container } = render(
      <Masonry className="custom" style={{ color: "red" }} aria-label="Gallery" data-testid="masonry" />,
    );
    const masonry = container.querySelector(".ds-masonry");

    expect(masonry).toHaveClass("ds-masonry", "custom");
    expect(masonry).toHaveStyle({ color: "rgb(255, 0, 0)", "--ds-masonry-column-width": "12rem" });
    expect(masonry).toHaveAttribute("aria-label", "Gallery");
    expect(screen.getByTestId("masonry")).toBe(masonry);
  });

  it("lets the caller override the column width with its own style", () => {
    const { container } = render(
      <Masonry columnWidth="20rem" style={{ "--ds-masonry-column-width": "5rem" } as never} />,
    );
    expect(container.querySelector(".ds-masonry")).toHaveStyle({ "--ds-masonry-column-width": "5rem" });
  });
});
